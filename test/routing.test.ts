import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { getTransformedRoutes } from "@vercel/routing-utils";
import { describe, expect, it } from "vitest";

/**
 * squintreview.com was the app's address until it moved to squintreview.app (Squint PR #119).
 * Emails and link cards already sent still point here, so `vercel.json` keeps them working:
 *
 * 1. App paths go to squintreview.app with a 308, from any host (one hop, even from www).
 * 2. www goes to the apex with a 308, except the proxied paths below.
 * 3. The site's own pages and files.
 * 4. 11 paths are proxied to squintreview.app, not redirected: one-click unsubscribe must not
 *    redirect (mail providers POST to it and may not follow), and the images are embedded in
 *    sent emails and cached cards. Unsubscribe tokens never expire, so this rule never goes.
 *
 * These tests compile the real file with Vercel's own `@vercel/routing-utils` and walk the routes
 * in order, so they check what Vercel will run, not a copy of the patterns.
 */

const APP = "https://squintreview.app";
const SITE = "https://squintreview.com";
const ROOT = join(import.meta.dirname, "..");

type Route = {
  src?: string;
  dest?: string;
  status?: number;
  headers?: Record<string, string>;
  has?: Array<{ type: string; value: string }>;
  handle?: string;
};

type Outcome =
  | { kind: "redirect"; status: number; location: string }
  | { kind: "proxy"; destination: string }
  | { kind: "site" };

const config = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8")) as {
  redirects: unknown[];
  rewrites: unknown[];
};
const compiled = getTransformedRoutes(config as Parameters<typeof getTransformedRoutes>[0]);
const routes = (compiled.routes ?? []) as Route[];

function fill(template: string, match: RegExpExecArray): string {
  return template.replace(/\$(\d+)/g, (_, n: string) => match[Number(n)] ?? "");
}

function hostMatches(route: Route, host: string): boolean {
  return (route.has ?? []).every((c) => c.type !== "host" || new RegExp(c.value).test(host));
}

/** What a request for `path` (no query) on `host` gets, ignoring the site's own files. */
function resolve(host: string, path: string): Outcome {
  let pastFilesystem = false;
  for (const route of routes) {
    if (route.handle === "filesystem") {
      pastFilesystem = true;
      continue;
    }
    if (!route.src || !hostMatches(route, host)) continue;
    const match = new RegExp(route.src).exec(path);
    if (!match) continue;
    const location = route.headers?.Location;
    if (!pastFilesystem && location && route.status) {
      return { kind: "redirect", status: route.status, location: fill(location, match) };
    }
    if (pastFilesystem && route.dest)
      return { kind: "proxy", destination: fill(route.dest, match) };
  }
  return { kind: "site" };
}

/** The 11 paths sent emails and cards use, proxied to the app on both hosts. */
const PROXIED = [
  "/api/notify/unsubscribe",
  "/api/notify/crops/p4yl0ad.s1g",
  "/api/c/k3y/brand/icon",
  "/api/s/t0k3n/brand/icon",
  "/api/p/123/brand/icon",
  "/s/opengraph-image",
  "/s/twitter-image",
  "/s/t0k3n/opengraph-image",
  "/s/t0k3n/twitter-image",
  "/p/123/opengraph-image",
  "/p/123/twitter-image",
];

/** Old app links, and near-misses of the proxied paths, which must redirect to the app. */
const TO_APP = [
  "/s",
  "/s/t0k3n",
  "/s/t0k3n/",
  "/p/123",
  "/join/t0k3n",
  "/reset/t0k3n",
  "/email-change/t0k3n",
  "/login",
  "/notifications",
  "/notifications/unsubscribe",
  "/admin",
  "/admin/workspaces/w1",
  "/account",
  "/f/abc",
  "/folders",
  "/review-link",
  "/sandbox",
  "/mascot",
  "/mascot/assets/app.js",
  "/api/auth/sign-in/email",
  "/api/pinpoint/comments",
  "/api/cron/notify",
  "/api/w/x",
  "/api/notify/unsubscribe/x",
  "/api/notify/unsubscribe2",
  "/api/notify/crops",
  "/api/notify/crops/a/b",
  "/api/s/t0k3n/brand/logo",
  "/api/s/t0k3n/brand/icon/x",
  "/p/123/opengraph-image-evil",
  "/p/123/opengraph-image/",
  "/p/1/2/opengraph-image",
  "/s/1/2/twitter-image",
];

/** The website's own: everything that was never an app path on this domain. */
const ON_SITE = [
  "/",
  "/pricing",
  "/features",
  "/blog/s/opengraph-image",
  "/opengraph-image",
  "/twitter-image",
  "/sx",
  "/signup",
  "/foldersx",
  "/api/subscribe",
  "/api/x/k3y/brand/icon",
  "/x/opengraph-image",
];

describe("vercel.json", () => {
  it("compiles with Vercel's own router", () => {
    expect(compiled.error).toBeNull();
  });

  it("sends old app links to squintreview.app for good, in one hop, from either host", () => {
    for (const host of ["squintreview.com", "www.squintreview.com"]) {
      for (const path of TO_APP) {
        expect(resolve(host, path), `${host}${path}`).toEqual({
          kind: "redirect",
          status: 308,
          location: `${APP}${path}`,
        });
      }
    }
  });

  it("proxies unsubscribe and the sent images to the app, never redirecting them", () => {
    for (const host of ["squintreview.com", "www.squintreview.com"]) {
      for (const path of PROXIED) {
        expect(resolve(host, path), `${host}${path}`).toEqual({
          kind: "proxy",
          destination: `${APP}${path}`,
        });
      }
    }
  });

  it("serves its own pages on the apex and sends www to the apex", () => {
    for (const path of ON_SITE) {
      expect(resolve("squintreview.com", path), path).toEqual({ kind: "site" });
      expect(resolve("www.squintreview.com", path), `www${path}`).toEqual({
        kind: "redirect",
        status: 308,
        location: `${SITE}${path}`,
      });
    }
  });

  it("leaves preview hosts alone apart from the app paths and proxies", () => {
    const preview = "squint-website-abc123.vercel.app";
    expect(resolve(preview, "/")).toEqual({ kind: "site" });
    expect(resolve(preview, "/s/t0k3n")).toMatchObject({ location: `${APP}/s/t0k3n` });
    expect(resolve(preview, "/api/notify/unsubscribe")).toMatchObject({ kind: "proxy" });
  });
});

/** Every URL path the site's app/ and public/ folders could serve, as folders and files. */
function sitePaths(): string[] {
  const paths: string[] = [];
  const walk = (dir: string, base: string, isApp: boolean) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      const segments = relative(base, full).split(sep);
      const url = segments
        // Route groups `(name)` and private folders `_name` add nothing to the URL.
        .filter((s) => !(isApp && (/^\(.*\)$/.test(s) || s.startsWith("_"))))
        .join("/");
      if (entry.isDirectory()) {
        paths.push(`/${url}`);
        walk(full, base, isApp);
      } else if (!isApp) {
        paths.push(`/${url}`);
      }
    }
  };
  walk(join(ROOT, "app"), join(ROOT, "app"), true);
  try {
    walk(join(ROOT, "public"), join(ROOT, "public"), false);
  } catch {
    // No public/ folder.
  }
  return paths;
}

describe("the site's own routes", () => {
  it("never sit under an old app path or a proxied path, where no visitor could reach them", () => {
    for (const path of sitePaths()) {
      expect(resolve("squintreview.com", path), path).toEqual({ kind: "site" });
    }
  });
});
