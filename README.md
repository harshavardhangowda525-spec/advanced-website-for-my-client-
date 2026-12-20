# Endo Dental Clinic — website

An immersive, cinematic website for Endo Dental Clinic (Thanisandra, Bengaluru), built by **Infinity Web & Apps**.

Built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, three.js / React Three Fiber, GSAP ScrollTrigger and Lenis. It uses open-source packages only, with no proprietary page-builder or platform lock-in. It deploys to any Node host (Vercel, Render, a VPS).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run build && npm start
```

## The experience (homepage chapters)

| # | Section | Notes |
|---|---|---|
| 1 | WebGL tunnel hero | 6 rings × 9 photo panels; the camera travels through on scroll |
| 2 | Particle brand reveal | Particles form a tooth, then the wordmark; they react to the pointer |
| 3 | Two Worlds, One Vision | Dental / fitness split screen with parallax |
| 4 | Treatment carousel | 3D wheel, pinned on desktop; swipe cards on mobile; detail modal plus `/treatments/[slug]` pages |
| 5 | Inside a tooth | Interactive 3D tooth: rotate, zoom, X-ray, separate layers, 4 hotspots |
| 6 | Doctor | Dr. Aparajita Dutta |
| 7 | Fitness & wellness | Kinetic type, category filter, reel viewer |
| 8 | Patient journey | Horizontal pinned scroll, 5 stages |
| 9 | Reviews | Google rating block plus slider |
| 10 | Appointment stage | 3D ceramic tooth on a lit platform, Call / WhatsApp / Directions, 4-step request form |

### Fallbacks and performance

- Each WebGL scene is lazy-loaded, so three.js is not in the first load (~242 kB first-load JS). Scenes pause when off-screen and render with adaptive pixel density.
- A device-quality tier (high / medium / low / none) controls particle counts, shadows and DPR.
- **Reduced motion** or **no WebGL**: no canvases are created. Instead you get photo grids and SVG versions of each scene, and the content stays the same.
- Keyboard: skip link, visible focus, arrow keys work in the carousel, and dialogs trap focus. The mouse wheel never gets hijacked by the 3D tooth.

## Appointment requests

The form POSTs to `/api/appointment` (`src/app/api/appointment/route.ts`). There, zod validates the request, a honeypot field and a rate limit (5 per 10 minutes per IP) block spam, and the date must fall between today and 180 days ahead (IST).

The request is delivered to the **first configured** channel:

1. `APPOINTMENT_WEBHOOK_URL`: JSON POST (Zapier, Make, Google Apps Script, a CRM…)
2. `RESEND_API_KEY` + `APPOINTMENT_EMAIL_TO` + `APPOINTMENT_EMAIL_FROM`: email via Resend
3. Local file `data/appointment-requests.ndjson`. This is on by default in development; in production set `ALLOW_FILE_STORE=true`, and only on a host with a persistent disk.

The user is told "Request received — not yet confirmed" **only** when a channel accepted the request. If none did, they see an error with Call and WhatsApp fallbacks. The form collects no medical history. **Configure channel 1 or 2 before going live.**

Copy `.env.example` to `.env.local` and fill it in.

## Content and facts

All clinic facts are in `src/content/site.ts`. Anything the client hasn't supplied is `null`, and the UI shows it as *"awaiting details from the clinic"*. Nothing is invented.

| File | What |
|---|---|
| `src/content/site.ts` | Phone, address, Google rating (`verified: false`), timings, social links, credentials |
| `src/content/treatments.ts` | 9 treatments. Only Root Canal, Extraction and Fillings are `confirmed: true` (they're named in reviews). The rest are labelled "Subject to clinic confirmation", can't be booked, and are `noindex` |
| `src/content/reviews.ts` | Empty until the clinic supplies genuine reviews it has permission to use |
| `src/content/fitness.ts` | Reel slots: add `video` / `instagramUrl` |
| `src/content/media.ts` | Image registry |

## Before launch — checklist

- [ ] Verify phone, address, Google rating (5.0) and review count (147), then set `google.verified = true`. This also turns on `aggregateRating` in the structured data.
- [ ] Replace the **representative Unsplash photos** with real clinic, doctor and fitness photography. Same file names in `public/images/` and the 720px WebP copies in `public/textures/`. The doctor stand-in is labelled on screen; remove the label once a real portrait is in.
- [ ] Clinic timings, qualifications, registration number, experience, philosophy, Instagram/YouTube links, eka.care profile URL.
- [ ] Confirm the treatment list, flip `confirmed`, and have Dr. Dutta review all treatment copy.
- [ ] Genuine review excerpts, with permission.
- [ ] Logo (the wordmark is set in type for now).
- [ ] Optional: a licensed tooth GLB to replace the procedural model in `src/components/three/ToothModel.tsx`.
- [ ] Set `NEXT_PUBLIC_SITE_URL` and an appointment delivery channel.

## Credits

Photography: see [CREDITS.md](CREDITS.md). Website by Infinity Web & Apps.
