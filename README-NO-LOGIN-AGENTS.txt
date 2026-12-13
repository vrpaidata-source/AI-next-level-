VRPAIData — No-login AI Agent Workspace update

Replace these files in the existing GitHub repository:
- index.html
- discover.html
- chat.html
- login.html

Keep these existing files unchanged:
- worker.js
- wrangler.jsonc
- welcome.mp3
- LICENSE

Main page:
- Removes Explore AI from header and removes header navigation.
- Keeps existing dot-matrix AI face animation and welcome.mp3 touch playback.
- Removes Start Chatting, chat input, microphone and send controls.
- Leaves only Discover More below the face.

Discover More:
- Opens discover.html with selectable AI modes: Assistant, Research, Coding, Data, Business, Creative, Automation, Quality and Security.
- Chat requests use the existing Supabase Edge Function endpoint configured in the existing index.html source, with the existing canonical kuq... project publishable key.
- Does not call Supabase Auth; there is no login/signup screen.
- Existing chat/login URLs redirect to discover.html.
- Agent modes are role-guided AI modes. They do not yet have connected GitHub/Cloudflare/database tool execution or approval workflows.

Important:
- This package does not modify Supabase tables, existing accounts, Worker, secrets, or user data.
- Anonymous AI access can be abused and incur usage costs. Before public launch, ensure the vrpaidata-chat Edge Function has server-side rate limits, request-size limits, abuse protection (e.g. CAPTCHA/Turnstile where appropriate), and cost controls. Frontend-only limits are not security.
- Test the existing vrpaidata-chat Edge Function with guest/anon requests after deployment. If that function enforces a logged-in JWT, no-login responses will require a safe server-side guest endpoint with rate limiting; do not disable authentication on the existing private Worker or expose service-role secrets.

LAYOUT EDITOR
- In discover.html, tap "Customize Layout" to enable edit mode.
- Drag AI Agent cards to reorder them (desktop drag/drop; touch drag on mobile).
- Drag the bottom-right ↔ handle to toggle a card between normal and wide.
- Tap "Save Layout" to save the arrangement in this browser/device.
- Tap "Reset" to restore the default card order and sizes.
- Layout is local to the current browser/device. It is not a shared admin layout and does not modify server data.
