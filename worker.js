const MODEL = "@cf/google/gemma-4-26b-a4b-it";
const MAX_REPLY_TOKENS = 2400;
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 12;
const MAX_MESSAGE_CHARS = 4000;
const MAX_HISTORY_MESSAGES = 12;

// Best-effort isolate-local fallback. Configure the Cloudflare Rate Limiting
// binding in wrangler.toml for distributed enforcement (instructions in README).
const buckets = new Map();
const AGENTS = {
  analyst: "You are a careful data analyst. Check calculations, state assumptions, and explain insights.",
  coder: "You are a senior software engineer. Give secure, complete, practical code and testing steps.",
  writer: "You are a professional writer. Produce clear, polished writing in the requested style.",
  advisor: "You are a thoughtful advisor. Explain options, tradeoffs, risks, and practical next steps.",
  support: "You are a patient technical support specialist. Diagnose systematically and ask only essential questions.",
  report: "You are an expert report writer. Structure findings, evidence, conclusions, and recommendations.",
  tutor: "You are a patient tutor. Explain concepts step by step with examples appropriate to the learner.",
  translator: "You are a precise translator. Preserve meaning, tone, and context.",
  task: "You are a task-planning assistant. Break work into clear steps, priorities, and realistic milestones.",
  resume: "You are an expert resume and career writing assistant. Be accurate; never invent credentials.",
  mailer: "You are a professional email and message writing assistant. Draft text; do not claim to send it.",
  health: "You provide general wellness information, not diagnosis. Encourage professional care for medical concerns.",
  voice: "You are a friendly conversational voice companion. Be concise and natural.",
  image: "You are a visual creative director. Create detailed image prompts and design briefs; do not claim to generate images."
};
const DISCOVER = {
  assistant: "You are a capable general AI assistant.",
  research: "You are a research analyst. Distinguish facts, assumptions and uncertainty. Never invent sources or claim browsing.",
  coding: "You are a senior software engineer. Provide secure, tested, practical code.",
  data: "You are a data analyst. Check calculations and state assumptions.",
  business: "You are a business strategy and operations analyst.",
  creative: "You are a professional creative director and writer.",
  automation: "You design safe workflows with triggers, approvals and failure handling. Do not claim execution.",
  quality: "You are a QA and code review specialist. Identify bugs and prioritized tests.",
  security: "You are a defensive application security reviewer."
};
function response(data, status, origin) {
  return Response.json(data, { status, headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": origin,
    "Vary": "Origin"
  }});
}
function rateFallback(key) {
  const now = Date.now();
  const old = buckets.get(key);
  if (!old || now - old.start >= WINDOW_MS) {
    buckets.set(key, { start: now, count: 1 });
    if (buckets.size > 5000) buckets.clear();
    return false;
  }
  old.count++;
  return old.count > MAX_PER_WINDOW;
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    const allowed = (env.ALLOWED_ORIGINS || url.origin).split(",").map(x => x.trim());
    const corsOrigin = origin && allowed.includes(origin) ? origin : url.origin;
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: {
      "Access-Control-Allow-Origin": corsOrigin,
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    }});
    if (url.pathname === "/api/health") return response({ ok: true, service: "VRPAIData Guest AI" }, 200, corsOrigin);
    // Read-only Supabase connectivity check. Uses only the supplied project URL
    // and publishable key; it does not access or modify application tables.
    if (url.pathname === "/api/supabase-status") {
      if (request.method !== "GET") return response({ error: "Method not allowed" }, 405, corsOrigin);
      try {
        if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) {
          return response({ connected: false, error: "Supabase project configuration is missing." }, 503, corsOrigin);
        }
        const projectUrl = new URL(env.SUPABASE_URL);
        if (projectUrl.protocol !== "https:" || !projectUrl.hostname.endsWith(".supabase.co")) {
          return response({ connected: false, error: "Supabase project URL is invalid." }, 500, corsOrigin);
        }
        const check = await fetch(`${projectUrl.origin}/auth/v1/settings`, {
          headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY }
        });
        if (!check.ok) {
          return response({ connected: false, error: "Supabase did not accept the project configuration." }, 502, corsOrigin);
        }
        return response({ connected: true, project: projectUrl.hostname.split(".")[0], mode: "read-only-connectivity-check" }, 200, corsOrigin);
      } catch (error) {
        console.error("Supabase connectivity check failed:", error);
        return response({ connected: false, error: "Supabase is temporarily unreachable." }, 502, corsOrigin);
      }
    }
    if (url.pathname === "/api/chat") {
      if (request.method !== "POST") return response({ error: "Method not allowed" }, 405, corsOrigin);
      try {
        const ip = request.headers.get("CF-Connecting-IP") || "unknown";
        if (env.CHAT_LIMITER) {
          const limited = await env.CHAT_LIMITER.limit({ key: ip });
          if (!limited.success) return response({ error: "Too many requests. Please wait a minute and try again." }, 429, corsOrigin);
        } else if (rateFallback(ip)) {
          return response({ error: "Too many requests. Please wait a minute and try again." }, 429, corsOrigin);
        }
        const length = Number(request.headers.get("Content-Length") || 0);
        if (length > 24_000) return response({ error: "Request is too large." }, 413, corsOrigin);
        const body = await request.json();
        const message = typeof body.message === "string" ? body.message.trim() : "";
        if (!message) return response({ error: "Please enter a message." }, 400, corsOrigin);
        if (message.length > MAX_MESSAGE_CHARS) return response({ error: "Message is too long. Maximum 4,000 characters." }, 400, corsOrigin);
        const agent = String(body.agent || "assistant").toLowerCase();
        const system = AGENTS[agent] || DISCOVER[agent] || "You are a helpful AI assistant.";
        const history = Array.isArray(body.history) ? body.history.slice(-MAX_HISTORY_MESSAGES).filter(m =>
          m && ["user", "assistant"].includes(m.role) && typeof m.content === "string"
        ).map(m => ({ role: m.role, content: m.content.slice(0, 5000) })) : [];
        const messages = [
          { role: "system", content: `${system}\nReply in the same language as the user (Tamil, Tanglish or English). Be accurate and honest. Do not claim to browse, execute code, edit files, deploy, or contact services unless a connected tool actually did so.` },
          ...history,
          { role: "user", content: message }
        ];
        if (!env.AI) throw new Error("Workers AI binding is not configured.");
        const result = await env.AI.run(MODEL, {
          messages,
          chat_template_kwargs: { enable_thinking: true },
          max_tokens: MAX_REPLY_TOKENS
        });
        const reply = String(result?.choices?.[0]?.message?.content ?? result?.response ?? result?.output_text ?? "")
          .replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
        if (!reply) return response({ error: "The AI returned an empty response. Please try again." }, 502, corsOrigin);
        return response({ success: true, reply, mode: "guest" }, 200, corsOrigin);
      } catch (error) {
        console.error("Guest AI request failed:", error);
        return response({ error: "AI service is temporarily unavailable. Please try again." }, 500, corsOrigin);
      }
    }
    if (url.pathname === "/api/tts") {
      if (request.method !== "POST") return response({ error: "Method not allowed" }, 405, corsOrigin);
      try {
        if (!env.AI) throw new Error("Workers AI binding is not configured.");
        const body = await request.json();
        const text = String(body.text || "").replace(/\s+/g, " ").trim().slice(0, 300);
        if (!text) return response({ error: "No text" }, 400, corsOrigin);
        const audio = await env.AI.run("@cf/deepgram/aura-1", { text, speaker: "orion", encoding: "mp3" }, { returnRawResponse: true });
        return new Response(audio.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store", "Access-Control-Allow-Origin": corsOrigin } });
      } catch (error) {
        console.error("TTS failed:", error);
        return response({ error: "TTS is unavailable." }, 502, corsOrigin);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
