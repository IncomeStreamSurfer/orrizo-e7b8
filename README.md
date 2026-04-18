# Orrizo

Modern Italian restaurant in Shoreditch. Built with Astro + Tailwind v4 + Supabase + Resend, deployed on Vercel.

## Stack
- **Astro 6** (SSR via @astrojs/vercel)
- **Tailwind v4** (via @tailwindcss/vite)
- **Supabase** — menu items, reservations, content
- **Resend** — dual confirmation emails (guest + restaurant)

## Pages
- `/` — editorial hero, featured dishes from Supabase, reservation CTA
- `/menu` — full menu grouped by starters / mains / desserts, dietary tags
- `/reservations` — form with date, time, party size, notes → `/api/reservations`
- `/about` — long-form story and team
- `/contact` — address, hours, embedded map

## Database

Namespaced under `orrizo_` to avoid collisions with other tenants:

- `orrizo_menu_items` — dishes (category ∈ starters/mains/desserts, price_pence, dietary_tags[])
- `orrizo_reservations` — guest_name, guest_email, guest_phone, reservation_date, reservation_time, party_size, special_requests, status
- `orrizo_content` — title, slug, body, seo_description, published_at (Harbor-ready blog surface)

## Env
See `.env.example`. Required:
- `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`
- `RESEND_API_KEY`
- `RESTAURANT_EMAIL` — where new-reservation notifications go
- `PUBLIC_SITE_URL`

## Local dev
```bash
npm install
npm run dev
```

## Deploy
Connected to Vercel via GitHub. Pushes to `main` auto-deploy.

## Next steps
- Verify a custom domain at Resend so guest confirmations come from `reservations@orrizo.co.uk` instead of `onboarding@resend.dev`.
- Attach a custom domain in Vercel (`orrizo.co.uk`).
- Add photography you own — current images are placeholders from Unsplash.
- Swap the map iframe for a lat/lng-pinned embed once the final address is confirmed.
