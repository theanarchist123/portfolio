# Nikhil Kadam · Portfolio (Volume 01)

A portfolio styled as a printed book: numbered chapters, paper-and-ink colours, big condensed type and Devanagari chapter marks.
Layout inspired by [Divyanshu Kubde's portfolio](https://divyanshu-kubde.vercel.app/); all code and text are original.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (checks types too)
```

## Change the content

Almost everything is in **`data/content.ts`**:

| What | Where in `content.ts` |
|---|---|
| Name, email, links, "Now / Stack / Status" | `person` |
| The four main projects and their case-study pages | `projects` |
| "Also on the shelf" tiles | `shelf` |
| Chapter 03 stack rows | `layers` |
| Experience timeline | `experience` |
| Hackathon receipts | `receipts` |
| "For hire" cards | `offers` |

The story blocks (Chapter 04) and the hero tagline are written directly in `app/page.tsx`.

## Features

- 8 chapters plus a full-screen **Contents** menu (Menu button, Esc to close)
- 4 colour themes (sindoor, haldi, neel, pine): click the dot in the top bar
- **Motion on/off** toggle; respects the visitor's "reduce motion" setting
- Both choices are remembered in the browser
- A case-study page for each project at `/work/<slug>`
- Works on phones (tested at 390 px wide) and is fully static, so it's fast and free to host

## Deploy (free) on Vercel

1. Push this folder to a new GitHub repo.
2. On vercel.com → **Add New → Project** → import the repo → **Deploy** (no settings needed).
3. Put the URL on your resume and LinkedIn.

## Ideas for later

- Add a photo of yourself and real project screenshots (put them in `public/` and use `<img>` in the covers).
- Add Open Graph images so links look good on LinkedIn and WhatsApp.
