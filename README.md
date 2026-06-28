# For Alex Beck — pitch one-pager (Graphite)

A fast, mobile-first, centered single-page site pitching our growth agency to **Alex Beck (Learn Sales)**. One job: get him to **book a discovery call**.

Built in the locked **Graphite** system — pure-ink monochrome (no chromatic accent), quiet-luxury, depth through tone (ink → carbon → graphite → steel → ash → bone), on an 8px grid with one radius. Signature device: every deliverable is a catalogued "specimen" — hairline-framed card, mono index mark (`AD·01`), registration-tick corners.

## Files
- `index.html` — the whole pitch site (inline CSS + JS, no build step)
- `favicon.svg` — registration-tick mark
- `og.png` — 1200×630 link-preview image · `og.html` — its source
- `server.js` + `package.json` — zero-dependency dev server (serves `/webinar/*` directory routes with a trailing-slash redirect)
- `webinar/` — the **live webinar funnel** (a real deliverable, see below)

## The webinar funnel (`/webinar/*`) — second design system
The "Landing Pages" deliverable is a real, working funnel, not screenshots. Four routes:
- `/webinar/register` — opt-in (hero, countdown, 3 pillars, registration form, host, stats)
- `/webinar/thank-you` — confirmation (tick, countdown, add-to-calendar, 3 steps, recap)
- `/webinar/replay` — limited-time replay (expiry countdown, video placeholder, apply CTA, recap)
- `/webinar/apply` — application terminus (the replay's next step)

These run in the **Spotlight** system (`webinar/spotlight.css`) — cool-ink base + a bold steel-blue
radial stage-wash, steel-blue CTA. `webinar/spotlight.js` (shared by all four pages) adds buttery
eased wheel-scrolling plus a scroll-reactive gradient: the blue crest parallax-drifts as you scroll
and blooms brighter the faster you flick, settling when idle (driven into `--stage-glow`/`--stage-shift`
CSS vars on a `.stage::before` layer). Both are disabled under `prefers-reduced-motion`; smooth-scroll
is desktop-only (touch keeps native momentum) while the gradient reacts on touch too. It's completely separate from the Graphite pitch site and only
loaded by these routes (and shown isolated inside an iframe in the lightbox), so the two systems
never bleed. The register form redirects to `/webinar/thank-you`; the replay routes to `/webinar/apply`.

The pitch-site lightbox runs in **two modes**: *media* (Ad Creatives / Slideshow — cloned specimen
art) and *live page* (Landing Pages — the real route in an iframe + an "Open full page ↗" button).

## Run locally
```
npm start          # → http://localhost:3000   (PORT=8080 npm start to change port)
```

## Before you send — 1 swap left (`{{LOOM_EMBED}}` in `index.html`)

1. **Loom video** — search `{{LOOM_EMBED}}` in the hero. Replace the inner `.loom` placeholder content with your Loom iframe, keeping the 16:9 container:
   ```html
   <iframe src="https://www.loom.com/embed/XXXX" frameborder="0" allowfullscreen
           style="position:absolute;inset:0;width:100%;height:100%"></iframe>
   ```
   It sits between the headline and the CTA, exactly as briefed.

**Booking is wired up.** Every "Schedule a discovery call" button opens a Calendly popup for
`calendly.com/michael-carbon-consulting/discovery-call-1`. The widget is lazy-loaded on first
interaction, and the buttons are real links to the Calendly page as a no-JS fallback. To change the
link, edit the `URL` constant in the Calendly `<script>` and the two `data-calendly` button `href`s.

Sender identity is "Carbon Consulting" (footer + credibility line + OG image) — find/replace if needed.

## Deliverable thumbnails
The specimen artwork is CSS-drawn monochrome placeholder (Static, Direct-to-Camera, Carousel, Selfie · Registration, Thank You, Replay · The deck · Pre/Post-Webinar, Pre-Call). To show real work, replace the `.art` inner `.mock` markup with `<img>` — the swipe lightbox clones each card's `.art`, so real images flow through automatically.

## Re-rendering the OG image (after copy changes)
```
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless --disable-gpu --hide-scrollbars --window-size=1200,630 \
  --screenshot="$PWD/og.png" "file://$PWD/og.html"
```

## Deploy
Static — drop the folder on Vercel/Netlify/Cloudflare Pages/Railway. Buy a clean name domain; OG title/description already sell the unfurl.

## Quality floor (verified)
- Mobile-first, designed at ~380px; no horizontal overflow; single centered column on phone, still on the 8px grid.
- Swipe lightbox: prev/next arrows, swipe, Esc/×/backdrop to close, arrow keys, crossfade, focus management.
- Content visible without JS (reveal is progressive enhancement, gated behind `.js`).
- `prefers-reduced-motion` disables grain, hero spotlight, and staggered reveals. Visible keyboard focus. Large tap targets.
- SVG favicon, OG + Twitter cards.

## Positioning guardrails (don't drift)
- He's world-class at **closing** — never pitch him on sales. Our wedge is the **front-end machine** (one-to-many webinar funnel + creative + sequences) that fills his closers' calendars.
- One CTA everywhere: **"Schedule a discovery call."** No competing links.
- No chromatic accent, ever. Contrast comes from tone + the single bone CTA.
