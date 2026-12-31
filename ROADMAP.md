# Project Roadmap: ColorMeWorld.net (Cloudflare Workers + GitHub CI/CD)

## Business & Contact Identity
- **Company Name:** Color Me World
- **Owner:** Antonio Rodriguez
- **Phone (Call/SMS):** (949) 350-1552 (`tel:+19493501552` / `sms:+19493501552`)
- **Email:** quotes@colormeworld.net
- **Instagram:** @color_me_world (`https://instagram.com/color_me_world`)
- **Domain:** https://colormeworld.net
- **Brand Aesthetic:** "Approachable Craftsmanship" — Warm White (`#FAFAF8`), Light Sand cards (`#F3F1EC`), Sage Green (`#4A6B5D`), Terracotta CTA (`#D97736`), Plus Jakarta Sans / DM Sans typography.

---

## Phase 1: Project Initialization & Stitch UI Integration
1. Scaffold a lightweight, fast static-first web app (Astro or Vite + React + Tailwind CSS) configured to output static files to `./dist`.
2. Integrate the Stitch HTML/CSS/Tailwind components into clean, modular page sections:
   - Sticky Header (`ColorMeWorld` logo, links, `Get a Free Quote` CTA)
   - Welcoming Hero (`Fresh, Clean Interior Painting You Can Trust` + `Request a Free Estimate` & `Save Contact` buttons)
   - "Meet Antonio" Personal Trust Section
   - 3-Card Services Grid (Interior Walls & Ceilings, Trim/Doors/Baseboards, Kitchen Cabinet Refresh)
   - 3-Step "No-Stress Painting Process"
   - Interactive Livable Home Paint Swatch Strip
   - Mobile-First Digital Business Card & Free Estimate Form Footer
3. Ensure strict mobile responsiveness for visitors scanning Antonio's physical business card.

## Phase 2: Digital Business Card (.vcf) & Lead Form Worker API
1. **One-Tap Contact Download (`/contact.vcf`):**
   - Generate a static or Worker-served vCard 3.0 file so iOS and Android users can save Antonio's contact card in one tap:
     ```text
     BEGIN:VCARD
     VERSION:3.0
     N:Rodriguez;Antonio;;;
     FN:Antonio Rodriguez - Color Me World
     ORG:Color Me World
     TITLE:Interior Painting Specialist
     TEL;TYPE=CELL,VOICE:+19493501552
     EMAIL;TYPE=PREF,INTERNET:quotes@colormeworld.net
     URL:[https://colormeworld.net](https://colormeworld.net)
     X-SOCIALPROFILE;type=instagram:[https://instagram.com/color_me_world](https://instagram.com/color_me_world)
     END:VCARD
     ```
2. **Mobile Quick-Action Bar:**
   - Include sticky or prominent mobile buttons for **Call (949) 350-1552**, **Text for a Quote**, **Save Contact (.vcf)**, and **Instagram (@color_me_world)**.
3. **Serverless Estimate Form Handler (`/api/quote`):**
   - Implement a Cloudflare Worker `fetch` handler (`src/index.ts`) that serves static assets via `env.ASSETS` and handles `POST /api/quote` submissions.
   - Validate inputs (`name`, `phone`, `email`, `projectType`, `zipCode`, `notes`) and forward lead notifications to `quotes@colormeworld.net` (via Resend, MailChannels, or Cloudflare Email Workers) with instant confirmation feedback in the UI.

## Phase 3: Cloudflare Workers Static Assets Configuration
1. Install Wrangler (`npm install -D wrangler`) and create `wrangler.jsonc` in the root directory:
   ```jsonc
   {
     "$schema": "./node_modules/wrangler/config-schema.json",
     "name": "colormeworld",
     "main": "src/index.ts",
     "compatibility_date": "2026-11-30",
     "assets": {
       "directory": "./dist",
       "binding": "ASSETS",
       "not_found_handling": "404-page"
     },
     "observability": {
       "enabled": true
     }
   }
   ```
2. Add npm scripts in `package.json`:
   - `"dev": "wrangler dev"`
   - `"build": "<framework build command outputting to ./dist>"`
   - `"deploy": "npm run build && wrangler deploy"`

## Phase 4: GitHub & Cloudflare Workers Continuous Deployment
1. Initialize Git, commit all files, and push to a new GitHub repository (`colormeworld`).
2. In **Cloudflare Dashboard → Workers & Pages → Create → Import a repository**, connect the `colormeworld` GitHub repo:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
   - **Environment Variables:** Add any email API keys (e.g., `RESEND_API_KEY`) as encrypted Worker secrets.
3. Under **Worker Settings → Domains & Routes**, bind `colormeworld.net` and `www.colormeworld.net` (Cloudflare automatically configures the DNS routes).
4. Run end-to-end verification on mobile: test `tel:` link, `sms:` link, `.vcf` contact import on iOS/Android, Instagram link, and test quote form delivery to `quotes@colormeworld.net`.

## Phase 5: Local SEO, Technical Cleanup & Lead Generation
- [x] Enable Cloudflare **Always Use HTTPS** and fix `http://www.colormeworld.net` `522` timeout with a 1-hop `301` redirect to `https://colormeworld.net/`.
- [ ] Set up and verify **Google Business Profile** (Service Area Business covering 12 Orange County cities, primary category: Painter, weekly before/after project photos) and launch a 1-click **Google Review** text flywheel with past clients (target: 15+ five-star reviews).
- [ ] Claim and align **Nextdoor**, **Yelp**, and **Apple Business Connect** profiles with identical NAP (`Color Me World`, `(949) 350-1552`, `https://colormeworld.net/`).
- [ ] Build dedicated **Service landing pages** (Kitchen Cabinet Refinishing, Interior House Painting, Trim & Doors Enamel Finishing) and top **Orange County City landing pages** (Irvine, Newport Beach, Costa Mesa, Huntington Beach, Tustin, Mission Viejo) with pre-rendered HTML and an expanded `sitemap.xml`.
- [ ] Upload real before/after project photos with city and service captions via `/admin` and feature real Google Reviews on the homepage.
- [ ] Elevate **"Text Photos for a Fast Ballpark Quote"** into a primary mobile hero CTA.
- [ ] Run a 28-day **Google Search Console** follow-up check (target: January 21, 2027) to track non-brand Orange County impressions and clicks.