# VRPAIData AI — cleaned project package

This cleanup keeps the existing site pages and their current routes while removing an unconnected duplicate workspace prototype from the deployment root.

## Main files kept

- `index.html` — existing main landing page and 14 specialist agents. Its AI hook calls the Supabase Edge Function `vrpaidata-ai` and requires a valid signed-in Supabase session.
- `discover.html` — existing 9-mode chat workspace. It calls the Supabase Edge Function `vrpaidata-chat` using the publishable key. Whether guest requests are accepted depends on that function's deployed JWT/auth configuration; do not assume anonymous access is secure or enabled.
- `chat.html` and `login.html` — existing compatibility routes that redirect to `discover.html`.
- `worker.js` and `wrangler.jsonc` — optional Cloudflare Worker backend. The Worker requires a valid Supabase user access token and expects database objects described below.
- `welcome.mp3`, `CNAME`, and `LICENSE` — retained.

## What was cleaned

- Moved the unconnected `ai-workspace.html`, `ai-workspace.css`, and `ai-workspace.js` prototype into `_archive/ai-workspace-prototype/`. They are retained for recovery but are no longer presented as an active page.
- Moved the three conflicting setup notes into the same archive folder.
- Replaced them with this single project README.
- Corrected the Supabase project URL and publishable key in `wrangler.jsonc` to match the canonical project already used by `index.html` and `discover.html` (`kuqjjkpeqpwfoczhjaui`).
- Kept the existing 14 agents, 9 discover modes, welcome audio, user-facing pages, and route behavior.

## Important integration differences (not silently changed)

There are currently two AI paths:

1. `index.html` → `vrpaidata-ai` Edge Function → requires `sb.auth.getSession()` to return a valid session.
2. `discover.html` → `vrpaidata-chat` Edge Function → sends the publishable key as both `apikey` and bearer token. This is only safe/functional if the deployed function is intentionally configured for that access model and has server-side abuse controls.

The Cloudflare Worker is a third, optional backend path. It uses Cloudflare Workers AI, verifies a signed-in user through Supabase Auth, and expects these database resources to exist:

- `public.chat_messages`
- `public.usage_daily`
- `public.user_memory`
- RPC function `public.add_usage(p_tokens)`

The supplied ZIP does not include the SQL migration that creates those Worker resources. Therefore, do not deploy the Worker as production-ready until the existing database schema, RLS policies, and RPC are inspected and verified. The project URL/key correction does not create those tables or prove the Worker can run.

## Deployment safety

- Do not overwrite the existing Supabase tables, Auth users, RLS policies, Edge Functions, or secrets as part of this static-file cleanup.
- Never put a Supabase service-role key, OpenAI API key, or other server secret in HTML/JavaScript.
- Keep Worker secrets in Cloudflare secret storage, not in `wrangler.jsonc`.
- The `discover.html` guest/auth behavior must be verified against the deployed `vrpaidata-chat` function before public launch. Do not disable JWT verification on a private function as a shortcut.
- `index.html` still contains the placeholder `your@email.com` for its contact form. Replace it with the real support address before relying on that form.

## Recommended test order

1. Open the root site and confirm the landing page and welcome audio work.
2. Open `discover.html` and test the deployed `vrpaidata-chat` function with the intended access policy.
3. Sign in through the existing VRPAIData login flow, then open the 14-agent page and test `vrpaidata-ai`.
4. Only after the database resources above are verified, test the Cloudflare Worker endpoints `/api/chat` and `/api/history`.
5. Test mobile layout, attachments, voice input/output, usage limits, and sign-out/session expiry.

This package is a source cleanup only. It does not deploy files, modify the live site, migrate data, or change any Supabase database records.
