/* VRPAIData AI Workspace — additive frontend. No database schema changes. */
(() => {
  'use strict';
  // Configure only after the canonical Supabase project and Worker environment are verified.
  const CONFIG = {
    supabaseUrl: 'https://kuqjjkpeqpwfoczhjaui.supabase.co',
    supabasePublishableKey: 'sb_publishable_vbF6X0SozXJtBqXhzg4Idw_gmPauNRu',
    workerBaseUrl: 'https://YOUR-CLOUDFLARE-WORKER.workers.dev',
    guestModeEnabled: false
  };
  const $ = (id) => document.getElementById(id);
  const canvas = $('aiFace');
  const ctx = canvas.getContext('2d');
  let width = 0, height = 0, dots = [], pointer = { x: 0, y: 0 }, frame = 0;

  function resizeFace() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width); height = Math.max(1, rect.height);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = [];
    const cols = Math.max(28, Math.floor(width / 5.2));
    const rows = Math.max(30, Math.floor(height / 5.2));
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const nx = (x / (cols - 1) - .5) / .43;
      const ny = (y / (rows - 1) - .5) / .48;
      const head = nx * nx + ny * ny < 1;
      const eyeL = ((nx + .29) / .16) ** 2 + ((ny + .12) / .055) ** 2 < 1;
      const eyeR = ((nx - .29) / .16) ** 2 + ((ny + .12) / .055) ** 2 < 1;
      const nose = Math.abs(nx) < .045 && ny > -.02 && ny < .28;
      const mouthCurve = ny - (.35 + .10 * (nx * nx));
      const mouth = Math.abs(mouthCurve) < .025 && Math.abs(nx) < .24;
      const browL = Math.abs(ny + .22 - .12 * (nx + .29)) < .025 && nx < -.12 && nx > -.47;
      const browR = Math.abs(ny + .22 + .12 * (nx - .29)) < .025 && nx > .12 && nx < .47;
      if (head && !(eyeL || eyeR || nose || mouth || browL || browR)) dots.push({ x: (x + .5) / cols * width, y: (y + .5) / rows * height, phase: Math.random() * 6.28, strength: .3 + Math.random() * .7 });
      if (eyeL || eyeR || browL || browR || nose || mouth) dots.push({ x: (x + .5) / cols * width, y: (y + .5) / rows * height, phase: Math.random() * 6.28, strength: .75 + Math.random() * .25 });
    }
  }
  function animate() {
    frame += .012;
    ctx.clearRect(0, 0, width, height);
    const cx = width / 2, cy = height / 2;
    const halo = ctx.createRadialGradient(cx, cy, 5, cx, cy, width * .43);
    halo.addColorStop(0, 'rgba(22,137,230,.12)'); halo.addColorStop(1, 'rgba(4,18,36,0)');
    ctx.fillStyle = halo; ctx.fillRect(0, 0, width, height);
    for (const p of dots) {
      const dx = p.x - pointer.x, dy = p.y - pointer.y, dist = Math.hypot(dx, dy);
      const influence = Math.max(0, 1 - dist / 75);
      const pulse = .72 + .2 * Math.sin(frame * 2 + p.phase);
      const radius = (1.05 + p.strength * .8 + influence * 1.5) * pulse;
      ctx.beginPath(); ctx.arc(p.x + dx * influence * .035, p.y + dy * influence * .035, radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${90 + Math.round(40 * p.strength)},${180 + Math.round(45 * p.strength)},255,${.28 + p.strength * .55 + influence * .15})`;
      ctx.fill();
    }
    requestAnimationFrame(animate);
  }
  canvas.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; });
  canvas.addEventListener('pointerleave', () => { pointer.x = width / 2; pointer.y = height / 2; });
  window.addEventListener('resize', resizeFace); resizeFace(); pointer = { x: width / 2, y: height / 2 }; requestAnimationFrame(animate);

  const capabilityInfo = {
    chat: ['AI CHAT', 'AI Chat', 'Ask questions and get direct answers.', 'Start with a question in the chat box above.'],
    research: ['RESEARCH WORKSPACE', 'Research', 'Explore information, compare sources and prepare clear findings.', 'Research tools will be connected in the next integration phase.'],
    developer: ['DEVELOPER WORKSPACE', 'Developer', 'Build, review, debug and test software projects.', 'Repository access and code execution require approved tool connections.'],
    data: ['DATA WORKSPACE', 'Data Intelligence', 'Analyze datasets and turn information into useful reports.', 'Upload and analysis workflows will be connected in a later phase.'],
    business: ['BUSINESS WORKSPACE', 'Business AI', 'Plan projects, evaluate options and prepare business reports.', 'Business workflows will be added after the core agent runtime is connected.'],
    creative: ['CREATIVE WORKSPACE', 'Creative Studio', 'Prepare creative briefs, content and design directions.', 'Creative generation tools will be connected separately.'],
    automation: ['AUTOMATION WORKSPACE', 'Automation', 'Design repeatable workflows with clear approval steps.', 'Automation runs will require explicit approval before external actions.'],
    agents: ['CENTRAL CONTROL', 'AI Workforce', 'A single control plane for all specialist agents.', 'Agent cards below are planned roles, not live connected agents yet.']
  };
  const agents = [
    ['◎', 'Main Orchestrator', 'Routes tasks and supervises agent work'],
    ['⌕', 'Research Agent', 'Research, sources and fact checks'],
    ['⌘', 'Coding Agent', 'Code generation, review and tests'],
    ['▥', 'Data Agent', 'Data analysis and reporting'],
    ['◇', 'Business Agent', 'Planning and business intelligence'],
    ['✧', 'Creative Agent', 'Creative briefs and content'],
    ['⟳', 'Automation Agent', 'Approved workflow execution'],
    ['✓', 'Quality Agent', 'Checks outputs before delivery']
  ];
  function openTab(tab) {
    const info = capabilityInfo[tab] || capabilityInfo.chat;
    document.querySelectorAll('.capability').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    if (tab === 'chat') { $('workspaceView').hidden = true; $('chatPanel').hidden = false; $('capabilities').hidden = false; $('agentMonitor').hidden = false; return; }
    $('chatPanel').hidden = true; $('capabilities').hidden = true; $('agentMonitor').hidden = true; $('workspaceView').hidden = false;
    $('workspaceEyebrow').textContent = info[0]; $('workspaceTitle').textContent = info[1]; $('workspaceDescription').textContent = info[2];
    const content = $('workspaceContent'); content.replaceChildren();
    const p = document.createElement('p'); p.className = 'workspace-empty'; p.textContent = info[3]; content.appendChild(p);
    if (tab === 'agents') {
      const list = document.createElement('div'); list.className = 'agent-list';
      agents.forEach(a => { const row = document.createElement('div'); row.className = 'agent-row'; const symbol = document.createElement('span'); symbol.className = 'agent-symbol'; symbol.textContent = a[0]; const copy = document.createElement('div'); const name = document.createElement('div'); name.className = 'agent-name'; name.textContent = a[1]; const desc = document.createElement('div'); desc.className = 'agent-desc'; desc.textContent = a[2]; copy.append(name, desc); const state = document.createElement('span'); state.className = 'agent-state'; state.textContent = 'NOT CONNECTED'; row.append(symbol, copy, state); list.appendChild(row); }); content.appendChild(list);
    }
  }
  document.querySelectorAll('[data-tab]').forEach(btn => btn.addEventListener('click', () => openTab(btn.dataset.tab)));
  $('backToChat').addEventListener('click', () => openTab('chat'));

  const client = window.supabase?.createClient ? window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabasePublishableKey) : null;
  const conversation = $('conversation'), input = $('promptInput'), send = $('sendBtn');
  function appendMessage(text, role) { const welcome = $('welcomeNote'); if (welcome) welcome.remove(); const el = document.createElement('div'); el.className = `chat-message ${role}`; el.textContent = text; conversation.appendChild(el); conversation.scrollTop = conversation.scrollHeight; return el; }
  function toast(message) { const el = $('toast'); el.textContent = message; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 3200); }
  async function sendMessage(message) {
    if (!message || send.disabled) return;
    appendMessage(message, 'user'); input.value = ''; input.style.height = 'auto';
    const pending = appendMessage('Thinking…', 'assistant'); send.disabled = true; $('faceStatus').textContent = 'THINKING';
    try {
      if (!client) throw new Error('AI connection is not configured.');
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      const token = data.session?.access_token;
      if (!token && !CONFIG.guestModeEnabled) throw new Error('Guest access is not enabled on the secure AI service yet. No login screen is shown in this interface.');
      if (CONFIG.workerBaseUrl.includes('YOUR-CLOUDFLARE-WORKER')) throw new Error('Worker URL needs to be configured before live AI responses can be enabled.');
      const response = await fetch(`${CONFIG.workerBaseUrl}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({ message }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || `AI request failed (${response.status}).`);
      pending.textContent = result.reply || 'The AI returned an empty response.';
    } catch (err) { pending.textContent = err.message || 'AI service is temporarily unavailable.'; pending.classList.add('system'); }
    finally { send.disabled = false; $('faceStatus').textContent = 'READY'; input.focus(); }
  }
  $('chatForm').addEventListener('submit', e => { e.preventDefault(); sendMessage(input.value.trim()); });
  input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = `${Math.min(input.scrollHeight, 140)}px`; });
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('chatForm').requestSubmit(); } });
  $('historyBtn').addEventListener('click', () => toast('Conversation history will be connected after the canonical database check.'));
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  $('voiceBtn').addEventListener('click', () => {
    if (!SpeechRecognition) { toast('Voice input is not supported in this browser.'); return; }
    const recognition = new SpeechRecognition(); recognition.lang = 'ta-IN'; recognition.interimResults = false;
    recognition.onresult = e => { input.value = `${input.value} ${e.results[0][0].transcript}`.trim(); input.dispatchEvent(new Event('input')); input.focus(); };
    recognition.onerror = () => toast('Voice input could not start. Please try again.'); recognition.start();
  });
})();
