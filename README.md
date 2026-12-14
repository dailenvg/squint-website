# squint-website

The public website at **squintreview.com**. The app lives at **squintreview.app**, in its own repo
(`dailenvg/QA-Board`). This repo holds no app code and needs no secrets.

```sh
pnpm install
pnpm dev        # http://localhost:3000
pnpm test       # the routing rules
pnpm lint && pnpm typecheck && pnpm build
```

## The domain was the app's

Until December 2026, squintreview.com served the app. Emails and link cards already sent still
point here, so `vercel.json` has three rules, which Vercel runs before this app sees a request:

| Rule               | What                                                                                        | Why                                                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 1. Redirect (308)  | Old app paths go to the same path and query on squintreview.app, from any host, in one hop. | Review links, invites, resets and sign-ins in old emails keep working.                                                               |
| 2. Redirect (308)  | `www.squintreview.com` goes to the apex, except the proxied paths.                          | One canonical host for the site.                                                                                                     |
| 3. Proxy (rewrite) | 11 paths are fetched from squintreview.app and served here.                                 | Mail providers POST to one-click unsubscribe and may not follow a redirect. The images are embedded in sent emails and cached cards. |

The 11 proxied paths:

- `/api/notify/unsubscribe` (GET and POST). **Unsubscribe tokens never expire, so this rule
  never goes.**
- `/api/notify/crops/<token>`
- `/api/c/<key>/brand/icon`, `/api/s/<token>/brand/icon`, `/api/p/<id>/brand/icon`
- `/s/opengraph-image`, `/s/twitter-image`, `/s/<token>/opengraph-image`,
  `/s/<token>/twitter-image`, `/p/<id>/opengraph-image`, `/p/<id>/twitter-image`

`/opengraph-image` and `/twitter-image` at the root were the app home's card. They're this
site's card now, so `app/opengraph-image.tsx` must always exist.

### Paths the site can't use

These were app paths on this domain, so they always redirect, and a page under one would never be
reached: `/account`, `/admin`, `/email-change`, `/f`, `/folders`, `/join`, `/login`, `/mascot`,
`/notifications`, `/p`, `/reset`, `/review-link`, `/s`, `/sandbox`, and under `/api/`: `account`,
`admin`, `auth`, `c`, `capture`, `cron`, `frame-check`, `notify`, `p`, `pinpoint`, `s`, `shares`,
`w`.

This list is history, so it never grows: new app routes only ever lived on squintreview.app.
`test/routing.test.ts` fails if a folder in `app/` or a file in `public/` lands under one of them.
It compiles `vercel.json` with Vercel's own `@vercel/routing-utils`, so it checks what Vercel
runs.

### Rules to keep

- **Never add a Vercel dashboard redirect** on squintreview.com or www. Dashboard redirects run
  before `vercel.json` and would skip the proxied paths.
- The website owns squintreview.com and every subdomain of it. The app, and its live proxy
  (`live.squintreview.app`, `t<ticket>.live.squintreview.app`), live on squintreview.app and
  set no cookies or DNS on squintreview.com.
- Email still comes from `@squintreview.com` (Resend). Keep its DNS records at Squarespace when
  changing anything else there.

## Where things run

| Vercel project (team `squint-v1`) | Domains                                                                     | Repo                |
| --------------------------------- | --------------------------------------------------------------------------- | ------------------- |
| `squint-website`                  | squintreview.com, www.squintreview.com                                      | this one            |
| `squint`                          | squintreview.app (later `live.squintreview.app`, `*.live.squintreview.app`) | `dailenvg/QA-Board` |

squintreview.com's DNS is at Squarespace and points at Vercel (apex A record, www CNAME), so a
domain moves between the two projects without DNS changes.

## Cutover (done 2026-12-14)

squintreview.com and www moved from `squint` to `squint-website` with Vercel's move call, which
switches a domain between projects in one step, so old links never broke:

```sh
echo '{"projectId":"<squint-website project id>"}' > mv.json
npx vercel@latest api /v1/projects/squint/domains/squintreview.com/move -X POST --input mv.json --scope squint-v1
npx vercel@latest api /v1/projects/squint/domains/www.squintreview.com/move -X POST --input mv.json --scope squint-v1
```

To undo, run the same calls from `squint-website` with the `squint` project id.

Checks to rerun after any change to `vercel.json` or the domains:

- `https://squintreview.com/` gives the home page.
- `https://www.squintreview.com/pricing` gives 308 to `https://squintreview.com/pricing`.
- `curl -si 'https://www.squintreview.com/s/abc?x=1' | head -5` gives 308 straight to
  `https://squintreview.app/s/abc?x=1` (one hop, query kept). Same on the apex.
- `curl -si 'https://squintreview.com/api/notify/unsubscribe?t=x' | head -5` gives 303 (not 308)
  with a Location of `/notifications/...`. Same on www.
- `curl -si -X POST -d 'List-Unsubscribe=One-Click' 'https://squintreview.com/api/notify/unsubscribe?t=x'`
  gives 404 `invalid` (not 308), so POST and the query reach the app. Same on www.
- `/s/opengraph-image` gives 200 with an image.

`*.vercel.app` URLs of this project are behind Vercel Authentication. `vercel curl` gets past it
by creating a protection bypass secret on the project without asking: revoke it after use
(Settings → Deployment Protection).

### Watch

- The app rate-limits unsubscribe per visitor address, and the proxy keeps that address. Checked
  2026-12-14 with GET requests from one IPv4 address, served in Vercel's iad1 region: requests
  through squintreview.com and requests sent straight to squintreview.app counted against the same
  limit, so Vercel passes the visitor's IP to the app in `x-forwarded-for` across the rewrite.
  Sending your own `X-Forwarded-For`, `X-Real-IP`, or `X-Vercel-Forwarded-For` didn't change which
  limit a request counted against, on either domain (Vercel's docs say it overwrites
  `X-Forwarded-For`). Each app instance keeps its own count in memory, so the limit slows abuse
  rather than setting an exact quota. The other rate-limited proxied paths (crop images and brand
  icons) read the address the same way but weren't tested. If many visitors start getting 429 from
  the proxied paths at the same time, check this again.
- Share tokens in old `/s/<token>` links appear in this project's request logs too, before the
  redirect. Same team, same access, but worth knowing.
