# EventEase – Event Management System

React + TypeScript + TanStack Start (Vite) + Supabase + Tailwind CSS.

## Run locally
```bash
npm ci
cp .env.example .env.local      # then fill in your Supabase URL and publishable key
npm run dev                     # http://localhost:8080
```
Checks: `npm test`, `npx tsc --noEmit`, `npm run build`.

## Supabase (one-time)
1. Run `drizzle/migrations/0000_*.sql` and then `drizzle/migrations/0001_images_storage_roles.sql` in the Supabase SQL Editor
   (skip a file if it was already applied to your project).
2. Make yourself admin (replace the email):
   ```sql
   INSERT INTO public.user_roles (user_id, role)
   SELECT id, 'admin'::public.app_role FROM auth.users WHERE lower(email) = lower('YOU@example.com')
   ON CONFLICT DO NOTHING;
   ```
3. Authentication -> URL Configuration: add your site URL to Site URL and Redirect URLs.

## Environment variables
`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` (see `.env.example`).
Never commit real keys and never use the service-role key in the browser.

## Deploy
- **Vercel:** import the repo (preset: TanStack Start), add the four env vars, deploy.
- **Render (Node):** build `npm ci && npm run build`, start `node .output/server/index.mjs`, extra env `NITRO_PRESET=node-server`.

## Images
Bundled images live in `public/images/` (replace the files with your own photos, same names). Organizer uploads go to the
Supabase Storage bucket `event-images`.
