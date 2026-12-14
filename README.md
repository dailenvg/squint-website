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
- **Never claim `*.squintreview.com`.** `live.squintreview.com` and `*.live.squintreview.com`
  belong to the app's Vercel project (Squint M5, the live proxy).
- Email still comes from `@squintreview.com` (Resend). Moving the website changes nothing about
  mail DNS.

## Cutover: moving squintreview.com from the app to this site

Today squintreview.com and www are on the app's Vercel project (squint-v1), whose own `vercel.json`
redirects them to squintreview.app with the same exemptions. To hand them over:

1. **Create the Vercel project** from this repo in the same team. Production branch `main`.
   Framework Next.js. No environment variables.
2. **Deploy and check on the project's `*.vercel.app` URL** (rule 2 doesn't apply there; rules 1
   and 3 do):
   - `/` gives 200 with the home page.
   - `curl -si 'https://<preview>/s/abc?x=1' | head -5` gives 308 to
     `https://squintreview.app/s/abc?x=1`.
   - `curl -si 'https://<preview>/api/notify/unsubscribe?t=x' | head -5` gives 303 (not 308),
     with a Location of `/notifications/...`.
   - `curl -si -X POST -d 'List-Unsubscribe=One-Click' 'https://<preview>/api/notify/unsubscribe?t=x'`
     gives 404 `invalid` (not 308), proving POST and the query reach the app.
   - `/s/opengraph-image` gives 200 with an image.
3. **Move the domains:** remove `squintreview.com` and `www.squintreview.com` from squint-v1 and
   add them to this project, with **no redirect** set on either. Leave `squintreview.app`,
   `live.squintreview.com` and `*.live.squintreview.com` on squint-v1. Old links break for the
   few seconds between removing and adding, so do both back to back.
4. **Check on the real hosts:**
   - `https://squintreview.com/` gives the home page.
   - `https://www.squintreview.com/pricing` gives 308 to `https://squintreview.com/pricing`.
   - `https://www.squintreview.com/s/abc` gives 308 straight to `https://squintreview.app/s/abc`
     (one hop).
   - Both unsubscribe curls from step 2, on `www.squintreview.com` and the apex.
   - Open an old notification email and click its unsubscribe link and an image.
5. **Then, in the app repo:** squint-v1's squintreview.com redirect rule no longer matches any
   host it serves. Remove it in a small PR, and its test with it.

### Watch after cutover

- The app rate-limits unsubscribe per address. If Vercel's proxy doesn't forward the visitor's
  IP to the app, every proxied unsubscribe shares one limit. Check the app's logs for the
  `x-forwarded-for` it sees on a proxied request.
- Share tokens in old `/s/<token>` links now appear in this project's request logs too, before
  the redirect. Same team, same access, but worth knowing.
