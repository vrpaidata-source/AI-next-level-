VRPAIData AI Workspace — Upload Package
========================================

FILES
- ai-workspace.html  New clean AI workspace page (no visible Login/Signup UI)
- ai-workspace.css   Responsive navy/blue/cyan interface
- ai-workspace.js    Animated dot-matrix face, tabs, chat UI and safe connection placeholders

SAFE INSTALL
1. Download and extract this ZIP.
2. Upload all three files to the ROOT of the existing GitHub repository:
   vrpaidata-source/AI-next-level-
3. Do NOT overwrite index.html, login.html, chat.html, worker.js, wrangler.jsonc,
   Supabase SQL, or any existing database files in this first UI test.
4. Open:
   https://vrpaidata-source.github.io/AI-next-level-/ai-workspace.html

IMPORTANT CONNECTION NOTES
- This is an additive UI preview. It does not delete or migrate existing users or data.
- The new page has no visible Login/Signup screen. Existing Supabase sessions are read
  silently if present; the browser UI does not sign users out.
- The current Worker still requires a valid Supabase access token. Guest access is NOT
  enabled by this package. Do not remove authentication from the Worker without adding
  rate limits, abuse protection, quotas and a safe guest identity strategy.
- Set workerBaseUrl in ai-workspace.js to the real Worker URL only after the Worker is
  aligned to the confirmed canonical Supabase project.
- Current repository files contain a project mismatch: index.html uses
  kuqjjkpeqpwfoczhjaui, while chat.html/login.html/wrangler.jsonc use fjsijzxotlrdwyiucego.
  The user has confirmed kuqjjkpeqpwfoczhjaui as canonical. Do not change Worker settings
  until the read-only SQL inspection of auth.users and public tables is reviewed.
- Agent tiles are role definitions / UI only. They are NOT represented as live agents.
  Real agent execution, monitoring, approval queues, audit logs and tool connections
  require backend runtime and database integration in later phases.

TEST CHECKLIST
- Page opens on mobile and desktop.
- Dot-matrix face animates continuously.
- Capability buttons open their respective workspace panels.
- AI Workforce panel shows all eight planned agent roles as NOT CONNECTED.
- Chat UI displays a clear setup message until Worker URL and secure auth/guest mode are configured.
