# VRPAIData — Deploy செய்வதற்கு முன் சரிபார்ப்பு

1. முதலில் தற்போதைய GitHub repository-க்கு backup எடுக்கவும்.
2. இந்த ZIP-ல் உள்ள கோப்புகளை நேரடியாக live repository-ல் upload செய்வதற்கு முன் கீழே உள்ள route-களைச் சரிபார்க்கவும்:
   - `/` → `index.html`
   - `/discover.html` → Discover chat
   - `/chat.html` மற்றும் `/login.html` → தற்போது `discover.html`-க்கு redirect.
3. `index.html`-ன் 14 Agents `vrpaidata-ai` Edge Function-ஐ அழைக்கின்றன; செல்லுபடியான Supabase login session அவசியம்.
4. `discover.html` `vrpaidata-chat` Edge Function-ஐ publishable key bearer ஆக அனுப்புகிறது. Supabase Function JWT settings மற்றும் server-side rate limit-ஐ உறுதிப்படுத்தாமல் public launch செய்ய வேண்டாம்.
5. `wrangler.jsonc` இப்போது canonical Supabase project `kuqjjkpeqpwfoczhjaui`-ஐக் குறிக்கிறது. இது Worker database schema-ஐ உருவாக்காது.
6. Cloudflare Worker-க்கு `chat_messages`, `usage_daily`, `user_memory`, `add_usage` ஆகியவை database-ல் உள்ளனவா, அவற்றின் RLS சரியா என்பதை read-only ஆய்வு செய்த பிறகே deploy செய்யவும்.
7. Service-role key / AI provider key-ஐ HTML அல்லது JavaScript-ல் சேர்க்க வேண்டாம்.
8. `_archive/ai-workspace-prototype/`-ல் உள்ள பழைய workspace files தற்போது active deployment அல்ல; அவற்றை root-க்கு மீண்டும் மாற்ற வேண்டாம்.

இந்த cleanup source files-ஐ மட்டும் மாற்றுகிறது. Live website அல்லது Supabase data-வை மாற்றவில்லை.
