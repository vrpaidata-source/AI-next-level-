# VRPAIData Guest AI — deployment package

This package changes the AI experience to **no-login / no-signup guest access**.

## Kept
- `index.html`: original VRPAIData interface and its 14 agents.
- `discover.html`: 9 specialist modes.
- `worker.js`: Cloudflare Worker API, using Workers AI.
- `welcome.mp3`, `CNAME`, `LICENSE`, `chat.html`, `login.html`.

The old separate `ai-workspace` preview is retained under `_archive/unused-workspace-preview/` and is not part of the active navigation.

## Important architecture
- The browser calls same-origin `/api/chat`.
- The Worker calls Cloudflare Workers AI for chat and TTS.
- The Worker also uses the exact Supabase project URL and publishable key supplied by you for a read-only connectivity check at `/api/supabase-status`. It calls the Supabase Auth settings endpoint only; it does not sign users in, create users, read/write application tables, or change policies.
- Conversation history is held in the current browser tab (in memory); it is not cross-device or permanent.
- The Supabase publishable key is included as a public client credential; it is not a service-role secret. Never add a service-role key to this package. Keep Row Level Security enabled on any table used in a future feature.
- No Supabase database tables are used or modified in this build. The Supabase connection check confirms that the supplied project URL and key are accepted; it is not persistent chat storage.

## Deploy with Cloudflare Workers

1. Create/open a Cloudflare account and ensure Workers AI is enabled for the account.
2. Install Node.js (LTS) on a computer.
3. Extract this ZIP. In the extracted `AI-next-level--main` folder run:

   ```bash
   npx wrangler login
   npx wrangler deploy
   ```

4. In Cloudflare dashboard, confirm the Worker has the `AI` Workers AI binding (declared in `wrangler.jsonc`).
5. Attach `vrpaidata.in` (and `www` if used) to this Worker as a Custom Domain. DNS must be managed/verified in Cloudflare. Do not point the same hostname to GitHub Pages at the same time.
6. Test:
   - `https://vrpaidata.in/api/health` should return `{"ok":true,"service":"VRPAIData Guest AI"}`.
   - `https://vrpaidata.in/api/supabase-status` should return `connected: true` and project `zwelutfwgrixdafvavpr`.
   - Open `https://vrpaidata.in/`, ask a question in an agent, then test `discover.html`.

## Guest abuse / cost protection
- `wrangler.jsonc` declares a Cloudflare Rate Limiting binding: 12 requests per IP per 60 seconds. Confirm it appears in the deployed Worker bindings.
- Worker also has a best-effort isolate-local fallback if the binding is unavailable. That fallback is not a substitute for the Cloudflare binding.
- Set Cloudflare account-level AI usage alerts/budgets where available. Consider Turnstile if public abuse occurs.
- TTS is also public; monitor usage. Remove `/api/tts` if you do not want public speech generation.
- Public guest access can incur usage charges. Do not deploy until you have reviewed your Cloudflare AI billing/limits.

## Limits / not included yet
- PDF and image understanding are not enabled; only TXT/CSV text attachments up to 200 KB are passed as text.
- Server-side persistent history and cross-device memory are not enabled.
- Research mode does not have live web browsing; it must not claim it browsed.
- Automation mode plans workflows; it does not execute external actions.
- Image Studio's existing local poster preview is not a real image-generation service unless a separate image API is connected.
- Agent usage is limited per IP/minute, not per person. Shared IPs share the same limit.

## Validation
The JavaScript syntax and Wrangler JSON configuration should be checked before deployment. No live Cloudflare or Supabase deployment has been performed by preparing this ZIP.
