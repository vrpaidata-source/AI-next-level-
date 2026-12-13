VRPAIData — New Chat Workspace package
=======================================

UPLOAD
- Upload the contents of this ZIP to the ROOT of the existing GitHub repository.
- Replace files when GitHub asks:
  index.html
  chat.html
  login.html
- Keep the existing files:
  discover.html
  worker.js
  wrangler.jsonc
  welcome.mp3
  LICENSE
  (These are included unchanged except the two old page routes above.)

NEW EXPERIENCE
- The existing animated dot-matrix AI face is preserved on the main page.
- The existing welcome.mp3 is preserved and plays from the existing face-touch interaction.
- The old hero chat input is removed from the face area.
- A new "Your Chats" list and "New Chat" button appear below the face.
- Send a message in the composer at the bottom of the chat list.
- Recent chat threads are held in page memory for the current open session. They are not saved to a database yet.
- Old chat.html and login.html URLs redirect to index.html, so no old sign-in/sign-up page is shown.
- The main page keeps the existing Supabase Edge Function endpoint and public key from the supplied source.
- The mobile-first narrow layout is kept the same on desktop.

IMPORTANT MEDIA NOTE
- The supplied repository contains welcome.mp3 and the animated canvas dot-matrix face.
- It does NOT contain an MP4/WebM welcome video. No video file was fabricated or substituted.
- If you later provide a welcome MP4/WebM, it can be embedded while keeping the dot-matrix fallback.

SAFETY / DATA
- No Supabase schema, users, database rows, Worker settings, or secrets were changed.
- Chat list history is currently in-memory only; persistent multi-device history needs a confirmed database schema and backend implementation.
