/* SignTyper for FSL — rebuilt as a modern static app.
   Data: seed inventory extracted from the original project's db.sqlite3.
   SiGML generation ports the original Python (Handshape.sigmlfy / Sign.sigmlfy).
   All edits are stored in this browser (localStorage); nothing is uploaded. */
'use strict';

/* ---------- store ---------- */
const LS_KEY = 'signtyper.v1';
function deepCopy(o){ return JSON.parse(JSON.stringify(o)); }
function loadStore(){
  try{
    const raw = localStorage.getItem(LS_KEY);
    if(raw){ const d = JSON.parse(raw);
      if(Array.isArray(d.handshapes) && Array.isArray(d.signs)) return d; }
  }catch(e){ /* corrupted storage -> reseed */ }
  return { handshapes: deepCopy(SEED_DATA.handshapes), signs: deepCopy(SEED_DATA.signs) };
}
let store = loadStore();
function saveStore(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(store)); }catch(e){ toast('Could not save — browser storage is full or blocked.'); } }
function hsById(id){ return store.handshapes.find(h => String(h.id) === String(id)); }
function hsByName(n){ return store.handshapes.find(h => h.name.toLowerCase() === String(n).toLowerCase()); }
function signById(id){ return store.signs.find(s => String(s.id) === String(id)); }
function nextId(list){ return list.reduce((m,x)=>Math.max(m, Number(x.id)||0), 0) + 1; }

/* ---------- utils ---------- */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
function esc(s){ return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function escAttr(s){ return esc(s).replace(/'/g,'&#39;'); }
function toast(msg){
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  $('#toastWrap').appendChild(t); setTimeout(()=>t.remove(), 3200);
}
function download(name, text, type){
  const blob = new Blob([text], {type: type || 'text/plain'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
async function copyText(text, msg){
  try{ await navigator.clipboard.writeText(text); toast(msg || 'Copied.'); }
  catch(e){ download('sigml.txt', text); toast('Copy blocked — downloaded instead.'); }
}
function prettyXml(xml){
  try{
    let out = '', pad = 0;
    xml.replace(/>\s*</g, '><').split(/(?=<)/).forEach(chunk=>{
      if(!chunk.trim()) return;
      if(/^<\//.test(chunk)) pad = Math.max(0, pad-1);
      out += '  '.repeat(pad) + chunk.trim() + '\n';
      if(/^<[^\/!?][^>]*[^\/]>/.test(chunk) && !/<\/(.+)>/.test(chunk)) pad++;
    });
    return out.trim();
  }catch(e){ return xml; }
}

/* ---------- SiGML (port of the original Python) ---------- */
function pyFloat(v){
  const n = Number(v) || 0;
  return Number.isInteger(n) ? n + '.0' : String(n); // match Python str(float): -4.0, 2.25
}
function bendStr(vals){ return vals.map(v => pyFloat(v)).join(' '); }
function handconfigAttrs(hs, extfidir, palmor){
  const a = {};
  if(hs.handshape && hs.handshape !== 'None') a.handshape = hs.handshape;
  if(hs.thumbpos && hs.thumbpos !== 'None') a.thumbpos = hs.thumbpos;
  if(hs.specialfingers) a.specialfingers = hs.specialfingers;
  if(hs.mainbend && hs.mainbend !== 'None') a.mainbend = hs.mainbend;
  const b = hs.bends || {};
  const b1 = bendStr(b.bend1 || [0,0,0,0,0]);
  if(b1 !== '0.0 0.0 0.0 0.0 0.0') a.bend1 = b1;
  for(const k of ['bend2','bend3','bend4','bend5']){
    const s = bendStr(b[k] || [0,0,0,0]);
    if(s !== '0.0 0.0 0.0 0.0') a[k] = s;
  }
  if(extfidir) a.extfidir = extfidir;
  if(palmor) a.palmor = palmor;
  return a;
}
function attrsToXml(a){
  // Python's ElementTree serialises attributes alphabetically — match it so
  // regenerated SiGML is byte-identical to the original database values.
  return Object.entries(a).sort(([ka],[kb])=>ka < kb ? -1 : ka > kb ? 1 : 0)
    .map(([k,v])=>` ${k}="${escAttr(v)}"`).join('');
}
/* Port of Handshape.sigmlfy(): fixed extfidir "u", palmor "d". */
function handshapeSigml(hs){
  const a = handconfigAttrs(hs, 'u', 'd');
  return `<sigml><hamgestural_sign><sign_manual><handconfig${attrsToXml(a)} /></sign_manual></hamgestural_sign></sigml>`;
}
/* Port of Sign.sigmlfy() for the initial configuration + location (no motion). */
function signInitialSigml(s){
  const R = hsById(s.rightHandshape), L = hsById(s.leftHandshape);
  let inner = '';
  const rc = R ? `<handconfig${attrsToXml(handconfigAttrs(R, s.rightFingerDirection, s.rightPalmOrientation))}/>` : '';
  const lc = L ? `<handconfig${attrsToXml(handconfigAttrs(L, s.leftFingerDirection, s.leftPalmOrientation))}/>` : '';
  if(s.twoHanded){
    inner += `<split_handconfig>${rc}${lc}</split_handconfig>`;
    if(s.locationType === 'split'){
      inner += `<split_location>` +
        `<location_bodyarm location="${escAttr(s.rightLocation||' ')}" side="${escAttr(s.rightLocationSide||' ')}" contact="${escAttr(s.rightLocationContact||' ')}"/>` +
        `<location_bodyarm location="${escAttr(s.leftLocation||' ')}" side="${escAttr(s.leftLocationSide||' ')}" contact="${escAttr(s.leftLocationContact||' ')}"/>` +
        `</split_location>`;
    } else {
      const rSite = s.rightContactType === 'fingerpart'
        ? `<location_hand digits="${escAttr(s.rightContactFinger||'')}" location="${escAttr(s.rightContactPart||'')}" side="${escAttr(s.rightContactSide||' ')}"/>`
        : `<location_hand location="${escAttr(s.rightContactPart||'')}" side="${escAttr(s.rightContactSide||' ')}"/>`;
      const lSite = s.leftContactType === 'fingerpart'
        ? `<location_hand digits="${escAttr(s.leftContactFinger||'')}" location="${escAttr(s.leftContactPart||'')}" side="${escAttr(s.leftContactSide||' ')}"/>`
        : `<location_hand location="${escAttr(s.leftContactPart||'')}" side="${escAttr(s.leftContactSide||' ')}"/>`;
      inner += `<handconstellation contact="${escAttr(s.constellationContact||'')}">${rSite}${lSite}` +
        `<location_bodyarm location="${escAttr(s.constellationLocation||' ')}" side="${escAttr(s.constellationLocationSide||' ')}" contact="${escAttr(s.constellationLocationContact||' ')}"/></handconstellation>`;
    }
  } else {
    inner += rc;
    inner += `<location_bodyarm location="${escAttr(s.rightLocation||' ')}" side="${escAttr(s.rightLocationSide||' ')}" contact="${escAttr(s.rightLocationContact||' ')}"/>`;
  }
  // Match the stored SiGML style: outofphase is always explicit, symmetry as
  // e.g. lr_symm="true", nondominant only when set.
  const attrs = [];
  if(s.nondom) attrs.push('nondominant="true"');
  attrs.push(`outofphase="${s.outofphase ? 'true' : 'false'}"`);
  if(s.symmetry && s.symmetry !== 'none' && s.symmetry !== 'split') attrs.push(`${s.symmetry}="true"`);
  return `<sigml><hamgestural_sign><sign_manual${attrs.length ? ' ' + attrs.join(' ') : ''}>${inner}</sign_manual></hamgestural_sign></sigml>`;
}
function innerSigml(sigml){
  // Like the original translator: strip the outer <sigml>…</sigml> wrapper.
  return String(sigml || '').replace(/^<sigml>/, '').replace(/<\/sigml>$/, '');
}
function parseHandconfigs(sigml){
  const out = [];
  const re = /<handconfig([^>]*?)\/?>/g; let m;
  while((m = re.exec(String(sigml || '')))){
    const a = {};
    const ar = /(\w+)="([^"]*)"/g; let am;
    while((am = ar.exec(m[1]))){ a[am[1]] = am[2]; }
    out.push(a);
  }
  return out;
}
function parseBends(cfg){
  const get = k => (cfg[k] || '').split(/\s+/).filter(Boolean).map(Number);
  return { bend1: get('bend1'), bend2: get('bend2'), bend3: get('bend3'), bend4: get('bend4'), bend5: get('bend5') };
}
function configForHandshape(hs, extfidir, palmor){
  if(!hs) return { handshape:'fist', extfidir: extfidir || 'u', palmor: palmor || 'd', bends:{ bend1:[], bend2:[], bend3:[], bend4:[], bend5:[] } };
  return { handshape: hs.handshape, thumbpos: hs.thumbpos, specialfingers: hs.specialfingers, mainbend: hs.mainbend,
    extfidir: extfidir || 'u', palmor: palmor || 'd', bends: {
      bend1: (hs.bends?.bend1 || []).slice(), bend2: (hs.bends?.bend2 || []).slice(),
      bend3: (hs.bends?.bend3 || []).slice(), bend4: (hs.bends?.bend4 || []).slice(),
      bend5: (hs.bends?.bend5 || []).slice() } };
}
function configFromAttrs(a){
  return { handshape: a.handshape || 'fist', thumbpos: a.thumbpos, specialfingers: a.specialfingers,
    mainbend: a.mainbend, extfidir: a.extfidir || 'u', palmor: a.palmor || 'd', bends: parseBends(a) };
}

/* ---------- schematic hand renderer (canvas) ---------- */
const DIR_ANGLE = { u:0, ur:45, r:90, dr:135, d:180, dl:-135, l:-90, ul:-45,
  o:0, or:45, ir:-45, i:180, il:-135, ol:135, ui:-20, uo:20, do:160, di:-160,
  uol:-60, dol:150, dil:-150, uil:-60, uor:60, dor:150, dir:-150, uir:60, none:0 };
function curlOf(vals){
  if(!vals || !vals.length) return 0;
  const avg = vals.reduce((a,b)=>a+(Number(b)||0), 0) / vals.length;
  return Math.max(-0.25, Math.min(0.85, avg / 6));
}
/* Draw one hand. cfg: handconfig; t: 0..1 animation phase; bob: vertical offset. */
function drawHand(ctx, cfg, cx, cy, scale, mirror, t, bob){
  const bends = cfg.bends || {};
  const angle = (DIR_ANGLE[cfg.extfidir] ?? 0) * Math.PI / 180;
  const palmUp = (cfg.palmor === 'u' || cfg.palmor === 'ur' || cfg.palmor === 'ul');
  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.rotate(angle * (mirror ? -1 : 1));
  if(mirror) ctx.scale(-1, 1);
  ctx.scale(scale, scale);
  const skin = palmUp ? '#f2c89b' : '#e8b184';
  const skinDark = '#d99a63';
  // wrist + palm
  ctx.fillStyle = skin;
  ctx.strokeStyle = skinDark; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-26, 18, 52, 42, 12); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-34, 22); ctx.quadraticCurveTo(-40, -28, -18, -34);
  ctx.lineTo(18, -34); ctx.quadraticCurveTo(40, -28, 34, 22);
  ctx.quadraticCurveTo(0, 34, -34, 22); ctx.closePath();
  ctx.fill(); ctx.stroke();
  if(palmUp){ ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.ellipse(0, -4, 24, 26, 0, 0, Math.PI*2); ctx.fill(); }
  // fingers: thumb (bend1) + index..pinky (bend2..5)
  const fingers = [
    { x:-40, y:6, len:34, w:13, bend: curlOf(bends.bend1), spread:-0.85, thumb:true },
    { x:-22, y:-32, len:52, w:12, bend: curlOf(bends.bend2), spread:-0.28 },
    { x:-7, y:-36, len:58, w:12, bend: curlOf(bends.bend3), spread:-0.09 },
    { x:8, y:-35, len:54, w:12, bend: curlOf(bends.bend4), spread:0.1 },
    { x:23, y:-30, len:42, w:11, bend: curlOf(bends.bend5), spread:0.3 },
  ];
  const special = String(cfg.specialfingers || '');
  fingers.forEach((f, i)=>{
    const isSpecial = f.thumb ? false : special.includes(String(i+1));
    const wave = Math.sin(t * Math.PI * 2 + i * 0.7) * 0.05;
    const curl = Math.max(0, f.bend) + wave;
    const baseAng = f.spread + (f.thumb ? 0 : curl * 0.15);
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(baseAng);
    ctx.fillStyle = isSpecial ? '#c084fc' : skin;
    ctx.strokeStyle = skinDark; ctx.lineWidth = 1.6;
    // two segments: proximal + distal, distal curls with bend
    const seg1 = f.len * 0.55, seg2 = f.len * 0.45;
    ctx.beginPath(); ctx.roundRect(-f.w/2, -seg1, f.w, seg1 + 4, f.w/2); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(0, -seg1 + 2); ctx.rotate(curl * 1.5);
    ctx.beginPath(); ctx.roundRect(-f.w/2, -seg2, f.w, seg2 + 3, f.w/2); ctx.fill(); ctx.stroke();
    ctx.restore(); ctx.restore();
  });
  // mainbend hint
  if(cfg.mainbend && cfg.mainbend !== 'None'){
    ctx.fillStyle = '#4f46e5'; ctx.font = 'bold 11px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(cfg.mainbend, 0, 52);
  }
  ctx.restore();
}
let animHandle = null;
function stopAnim(){ if(animHandle){ cancelAnimationFrame(animHandle); animHandle = null; } }
/* Animate a sign on a canvas. steps: [{configs:[cfgL?,cfgR?], label}] */
function animateSign(canvas, steps, labelEl){
  if(!canvas) return;
  stopAnim();
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const STEP_MS = 1300;
  const total = Math.max(1, steps.length) * STEP_MS;
  const t0 = performance.now();
  function frame(now){
    const el = now - t0;
    if(el >= total){ drawSignFrame(ctx, W, H, steps[steps.length-1], 1, 0); if(labelEl) labelEl.textContent = steps[steps.length-1].label; return; }
    const idx = Math.floor(el / STEP_MS);
    const local = (el % STEP_MS) / STEP_MS;
    const cur = steps[idx], nxt = steps[Math.min(idx+1, steps.length-1)];
    const eased = local < .5 ? 2*local*local : 1 - Math.pow(-2*local+2, 2)/2;
    const mixed = mixStep(cur, nxt, eased);
    drawSignFrame(ctx, W, H, mixed, eased, Math.sin(el/280)*3);
    if(labelEl) labelEl.textContent = cur.label + (steps.length > 1 ? `  (${idx+1}/${steps.length})` : '');
    animHandle = requestAnimationFrame(frame);
  }
  animHandle = requestAnimationFrame(frame);
}
function mixStep(a, b, k){
  const mixCfg = (x, y)=>{
    if(!x) return y; if(!y) return x;
    const out = Object.assign({}, x, y);
    out.bends = {};
    for(const key of ['bend1','bend2','bend3','bend4','bend5']){
      const va = x.bends?.[key] || [], vb = y.bends?.[key] || [];
      const n = Math.max(va.length, vb.length);
      out.bends[key] = Array.from({length:n}, (_,i)=> (va[i]||0)*(1-k) + (vb[i]||0)*k);
    }
    return out;
  };
  return { configs: (a.configs || []).map((c,i)=>mixCfg(c, (b.configs||[])[i])), label: a.label };
}
function drawSignFrame(ctx, W, H, step, phase, bob){
  ctx.clearRect(0, 0, W, H);
  // soft backdrop
  ctx.fillStyle = '#eef1fb'; ctx.beginPath(); ctx.ellipse(W/2, H*0.52, W*0.36, H*0.4, 0, 0, Math.PI*2); ctx.fill();
  const cfgs = step.configs || [];
  const s = Math.min(W, H) / 430;
  if(cfgs.length >= 2){
    drawHand(ctx, cfgs[0], W*0.34, H*0.52, s, false, phase, bob);
    drawHand(ctx, cfgs[1], W*0.66, H*0.52, s, true, phase, -bob);
  } else if(cfgs.length === 1){
    drawHand(ctx, cfgs[0], W/2, H*0.52, s*1.15, false, phase, bob);
  } else {
    ctx.fillStyle = '#6b7490'; ctx.font = '16px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('No hand configuration in this SiGML.', W/2, H/2);
  }
}
function stepsForSign(sign){
  const initial = parseHandconfigs(sign.sigml);
  const steps = [];
  const seqs = (sign.rightMotionSequence && sign.rightMotionSequence.length ? sign.rightMotionSequence : []).concat(
               (sign.leftMotionSequence && sign.leftMotionSequence.length ? sign.leftMotionSequence : []));
  const tags = (sign.rightMotionTags || []).concat(sign.leftMotionTags || []);
  const locs = (sign.rightTargetLocs || []).concat(sign.leftTargetLocs || []);
  if(!seqs.length){
    steps.push({ configs: initial.map(configFromAttrs), label: (sign.name || 'Sign').toUpperCase() + ' — hold the initial configuration' });
    return steps;
  }
  steps.push({ configs: initial.map(configFromAttrs), label: (sign.name || 'Sign').toUpperCase() + ' — initial configuration' });
  seqs.forEach((seq, i)=>{
    const targets = parseHandconfigs(seq);
    const cfgs = targets.length ? targets.map(configFromAttrs) : initial.map(configFromAttrs);
    const tag = tags[i] || 'motion';
    const loc = locs[i] ? ` → ${locs[i]}` : '';
    steps.push({ configs: cfgs, label: `${tag}${loc}` });
  });
  return steps;
}
function stepsForHandshape(hs){
  return [{ configs: [configForHandshape(hs)], label: `${hs.name} — ${hs.handshape}${hs.mainbend && hs.mainbend !== 'None' ? ', ' + hs.mainbend : ''}` }];
}
function idleFrame(canvas, cfgs, label){
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  drawSignFrame(ctx, canvas.width, canvas.height, { configs: cfgs, label }, 0.4, 0);
}

/* ---------- modal ---------- */
function openModal(html){
  const ov = $('#modalOverlay'), box = $('#modalBox');
  box.innerHTML = html + '<button class="modal-close" type="button" aria-label="Close">✕</button>';
  ov.hidden = false; document.body.style.overflow = 'hidden';
  box.querySelector('.modal-close').onclick = closeModal;
  ov.onclick = e => { if(e.target === ov) closeModal(); };
}
function closeModal(){ $('#modalOverlay').hidden = true; document.body.style.overflow = ''; }
document.addEventListener('keydown', e => { if(e.key === 'Escape') closeModal(); });

/* ---------- routing ---------- */
const ROUTES = ['home','translator','handshapes','signs','studio','about'];
function currentRoute(){
  const h = (location.hash || '#/').replace(/^#\/?/, '').split('/')[0];
  return ROUTES.includes(h) ? h : 'home';
}
function renderRoute(){
  const r = currentRoute();
  $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + r));
  $$('#mainNav a').forEach(a => a.classList.toggle('active', a.dataset.nav === r));
  $('#mainNav').classList.remove('open');
  $('#navToggle').setAttribute('aria-expanded', 'false');
  window.scrollTo({ top: 0 });
  if(r === 'home') renderHome();
  if(r === 'handshapes') renderHandshapes();
  if(r === 'signs') renderSigns();
  if(r === 'studio') initStudio();
  if(r === 'translator') initTranslatorStage();
}
window.addEventListener('hashchange', renderRoute);
$('#navToggle').addEventListener('click', ()=>{
  const nav = $('#mainNav'); const open = nav.classList.toggle('open');
  $('#navToggle').setAttribute('aria-expanded', String(open));
});

/* ---------- home ---------- */
let heroIdx = 0;
function renderHome(){
  const stats = $('#homeStats');
  stats.innerHTML =
    `<div><dt>Handshapes</dt><dd>${store.handshapes.length}</dd></div>` +
    `<div><dt>Signs</dt><dd>${store.signs.length}</dd></div>` +
    `<div><dt>Letters documented</dt><dd>${store.handshapes.filter(h=>/^[A-Z]$/.test(h.name)).length} / 26</dd></div>` +
    `<div><dt>SiGML-ready</dt><dd>100%</dd></div>`;
  const alpha = $('#alphabetStrip');
  alpha.innerHTML = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(ch=>{
    const hs = hsByName(ch);
    return hs
      ? `<span class="alpha-chip doc" title="${esc(hs.handshape)} handshape — click to view"><b>${ch}</b><span>${esc(hs.handshape)}</span></span>`
      : `<span class="alpha-chip miss" title="No documented handshape yet"><b>${ch}</b><span>not documented</span></span>`;
  }).join('') + `<span class="alpha-chip doc"><b>OK</b><span>thumbs up</span></span>`;
  $('#homePreview').innerHTML =
    store.signs.slice(0,2).map(s => `
      <article class="card" data-sign="${s.id}" style="cursor:pointer">
        <span class="card-ic">📖</span><h3>${esc(s.name)}</h3>
        <p>${s.twoHanded ? 'Two-handed' : 'One-handed'} sign · ${esc(s.rightHandshapeName || '')}${s.twoHanded ? ' + ' + esc(s.leftHandshapeName || '') : ''} handshape${s.twoHanded ? 's' : ''} · ${esc(s.locationType || 'no location recorded')}</p>
      </article>`).join('') +
    store.handshapes.slice(0,2).map(h => `
      <article class="card" data-hs="${h.id}" style="cursor:pointer">
        <span class="card-ic">✋</span><h3>${esc(h.name)}</h3>
        <p>${esc(h.description)} · ${esc(h.handshape)} handshape${h.mainbend && h.mainbend !== 'None' ? ', ' + esc(h.mainbend) + ' bend' : ''}.</p>
      </article>`).join('');
  $$('#homePreview [data-sign]').forEach(c => c.onclick = ()=>{ location.hash = '#/signs'; setTimeout(()=>showSignDetail(Number(c.dataset.sign)), 60); });
  $$('#homePreview [data-hs]').forEach(c => c.onclick = ()=>{ location.hash = '#/handshapes'; setTimeout(()=>showHandshapeDetail(Number(c.dataset.hs)), 60); });
  drawHero();
}
function drawHero(){
  const sign = store.signs[heroIdx % Math.max(1, store.signs.length)];
  if(!sign) return;
  $('#heroStageLabel').textContent = `${sign.name.toUpperCase()} — ${sign.twoHanded ? 'two-handed' : 'one-handed'}${sign.symmetry === 'lr_symm' ? ', symmetric' : ''}`;
  idleFrame($('#heroCanvas'), stepsForSign(sign)[0].configs, sign.name);
}
$('#heroPlay').addEventListener('click', ()=>{
  const sign = store.signs[heroIdx % Math.max(1, store.signs.length)];
  if(sign) animateSign($('#heroCanvas'), stepsForSign(sign), $('#heroStageLabel'));
});
$('#heroNext').addEventListener('click', ()=>{ heroIdx++; drawHero(); });

/* ---------- translator ---------- */
const sentence = []; // {kind:'sign'|'letter', sign?, letter?, hs?}
let translatorInit = false;
function initTranslatorStage(){
  if(!translatorInit){
    translatorInit = true;
    const c = $('#stageCanvas');
    idleFrame(c, [configForHandshape(hsByName('A'))], 'A');
    $('#stageLabel').textContent = 'Ready — search for a sign to begin';
    renderTranslatorResults('');
  }
  renderSentence();
}
function renderTranslatorResults(q){
  const box = $('#translatorResults');
  const query = (q || '').trim();
  const spellBox = $('#spelloutBox');
  if(!query){
    box.innerHTML = store.signs.map(s => resultRow(s)).join('') || '<p class="muted">The lexicon is empty.</p>';
    spellBox.hidden = true; return;
  }
  const hits = store.signs.filter(s => s.name.toLowerCase().includes(query.toLowerCase()));
  if(hits.length){
    box.innerHTML = hits.map(s => resultRow(s)).join('');
    spellBox.hidden = true;
  } else {
    box.innerHTML = `<p class="muted">No sign named “${esc(query)}” in the lexicon.</p>`;
    const letters = query.replace(/[^A-Za-z0-9]/g, '').toUpperCase().split('');
    const documented = letters.filter(ch => hsByName(ch));
    const missing = letters.filter(ch => !hsByName(ch));
    spellBox.hidden = false;
    spellBox.innerHTML = `<p><strong>Spell it out?</strong> ${documented.length ? `Letters ${documented.join(', ')} have documented handshapes.` : ''}${missing.length ? ` ${missing.join(', ')} ${missing.length === 1 ? 'has' : 'have'} no documented handshape yet and will be shown as undocumented.` : ''}</p>
      <button class="btn btn-primary btn-sm" id="spelloutBtn" type="button">Spell out “${esc(query.toUpperCase())}”</button>`;
    $('#spelloutBtn').onclick = ()=>{
      letters.forEach(ch=>{
        const hs = hsByName(ch);
        sentence.push({ kind:'letter', letter: ch, hs: hs || null });
      });
      renderSentence(); playSentence();
      toast(missing.length ? `Spelled out — ${missing.join(', ')} undocumented.` : 'Spelled out from documented handshapes.');
    };
  }
  $$('#translatorResults [data-use]').forEach(b => b.onclick = ()=>{
    const s = signById(Number(b.dataset.use)); if(!s) return;
    sentence.push({ kind:'sign', sign: s });
    renderSentence(); playSentence();
  });
  $$('#translatorResults [data-preview]').forEach(b => b.onclick = ()=>{
    const s = signById(Number(b.dataset.preview)); if(!s) return;
    animateSign($('#stageCanvas'), stepsForSign(s), $('#stageLabel'));
  });
}
function resultRow(s){
  return `<div class="result"><div><b>${esc(s.name)}</b><small>${s.twoHanded ? 'Two-handed' : 'One-handed'} · ${esc(s.rightHandshapeName || '')}${s.twoHanded ? ' + ' + esc(s.leftHandshapeName || '') : ''} · ${esc(s.locationType || '')}</small></div>
    <span class="spacer"></span>
    <button class="btn btn-ghost btn-sm" data-preview="${s.id}" type="button">▶ Preview</button>
    <button class="btn btn-primary btn-sm" data-use="${s.id}" type="button">+ Use this sign</button></div>`;
}
function sentenceSigml(){
  if(!sentence.length) return '<sigml></sigml>';
  const inner = sentence.map(item=>{
    if(item.kind === 'sign') return innerSigml(item.sign.sigml);
    if(item.hs) return innerSigml(handshapeSigml(item.hs));
    return '';
  }).filter(Boolean).join('');
  return `<sigml>${inner}</sigml>`;
}
function renderSentence(){
  const chips = $('#sentenceChips');
  if(!sentence.length){ chips.innerHTML = '<span class="muted">No signs yet.</span>'; }
  else chips.innerHTML = sentence.map((it, i)=>{
    const label = it.kind === 'sign' ? it.sign.name : (it.hs ? `SPELLOUT: ${it.letter}` : `${it.letter} ?`);
    return `<span class="chip${it.kind === 'letter' ? ' spell' : ''}">${esc(label)}<button type="button" data-rm="${i}" aria-label="Remove">×</button></span>`;
  }).join('');
  $$('#sentenceChips [data-rm]').forEach(b => b.onclick = ()=>{ sentence.splice(Number(b.dataset.rm), 1); renderSentence(); updateSentenceSigml(); });
  updateSentenceSigml();
}
function updateSentenceSigml(){ $('#sentenceSigml').textContent = prettyXml(sentenceSigml()); }
function playSentence(){
  if(!sentence.length){ toast('Add a sign to the sentence first.'); return; }
  const steps = [];
  sentence.forEach(it=>{
    if(it.kind === 'sign') steps.push(...stepsForSign(it.sign));
    else if(it.hs) steps.push({ configs: [configForHandshape(it.hs)], label: `Fingerspell: ${it.letter}` });
    else steps.push({ configs: [], label: `${it.letter} — no documented handshape` });
  });
  animateSign($('#stageCanvas'), steps, $('#stageLabel'));
}
let trTimer = null;
$('#translatorSearch').addEventListener('input', e=>{
  clearTimeout(trTimer);
  trTimer = setTimeout(()=>renderTranslatorResults(e.target.value), 400);
});
$('#translatorSearch').addEventListener('keydown', e=>{ if(e.key === 'Enter') e.preventDefault(); });
$('#playSentenceBtn').addEventListener('click', playSentence);
$('#backspaceBtn').addEventListener('click', ()=>{ sentence.pop(); renderSentence(); });
$('#clearSentenceBtn').addEventListener('click', ()=>{ sentence.length = 0; renderSentence(); toast('Sentence cleared.'); });
$('#copySigmlBtn').addEventListener('click', ()=>copyText(sentenceSigml(), 'Sentence SiGML copied.'));
$('#downloadSigmlBtn').addEventListener('click', ()=>download('sentence.sigml', sentenceSigml(), 'application/xml'));

/* ---------- handshapes ---------- */
function renderHandshapes(){
  const q = ($('#hsSearch').value || '').toLowerCase();
  const f = $('#hsFilter').value;
  const list = store.handshapes.filter(h =>
    (!q || h.name.toLowerCase().includes(q) || (h.description||'').toLowerCase().includes(q) || h.handshape.includes(q)) &&
    (!f || h.handshape === f));
  const grid = $('#hsGrid');
  if(!list.length){ grid.innerHTML = '<div class="empty">No handshapes match. Try a different search, or add a new handshape.</div>'; return; }
  grid.innerHTML = list.map(h => `
    <article class="item-card">
      <h3><span class="letter">${esc(h.name)}</span> ${esc(h.description)}</h3>
      <div class="tag-row">
        <span class="tag">${esc(h.handshape)}</span>
        ${h.thumbpos && h.thumbpos !== 'None' ? `<span class="tag teal">thumb: ${esc(h.thumbpos)}</span>` : ''}
        ${h.specialfingers ? `<span class="tag amber">fingers ${esc(h.specialfingers)}</span>` : ''}
        ${h.mainbend && h.mainbend !== 'None' ? `<span class="tag">bend: ${esc(h.mainbend)}</span>` : ''}
        ${h.seed ? '<span class="tag grey">original</span>' : '<span class="tag teal">yours</span>'}
      </div>
      <p class="mini-hand">SiGML handconfig ready · ${esc(h.handshape)}${h.specialfingers ? ' · special fingers ' + esc(h.specialfingers) : ''}</p>
      <div class="card-actions">
        <button class="btn btn-primary btn-sm" data-play="${h.id}" type="button">▶ Play</button>
        <button class="btn btn-ghost btn-sm" data-view="${h.id}" type="button">Details</button>
        <button class="btn btn-ghost btn-sm" data-edit="${h.id}" type="button">Edit</button>
        <button class="btn btn-danger btn-sm" data-del="${h.id}" type="button">Delete</button>
      </div>
    </article>`).join('');
  $$('#hsGrid [data-view]').forEach(b => b.onclick = ()=>showHandshapeDetail(Number(b.dataset.view)));
  $$('#hsGrid [data-edit]').forEach(b => b.onclick = ()=>showHandshapeEditor(Number(b.dataset.edit)));
  $$('#hsGrid [data-del]').forEach(b => b.onclick = ()=>confirmDelete('handshape', Number(b.dataset.del)));
  $$('#hsGrid [data-play]').forEach(b => b.onclick = ()=>{
    const h = hsById(Number(b.dataset.play)); if(!h) return;
    openModal(`<h2>${esc(h.name)} — ${esc(h.description)}</h2>
      <p class="muted">Schematic preview of this handshape.</p>
      <canvas id="modalCanvas" width="640" height="360" style="width:100%;border-radius:12px;background:linear-gradient(180deg,#f8f9ff,#eef1fb)"></canvas>
      <div class="modal-actions"><button class="btn btn-primary" id="modalPlay" type="button">▶ Play again</button>
      <button class="btn btn-ghost" id="modalSigml" type="button">Copy SiGML</button></div>`);
    const play = ()=>animateSign($('#modalCanvas'), stepsForHandshape(h), null);
    play(); $('#modalPlay').onclick = play;
    $('#modalSigml').onclick = ()=>copyText(handshapeSigml(h), 'Handshape SiGML copied.');
  });
}
function showHandshapeDetail(id){
  const h = hsById(id); if(!h) return;
  const bends = h.bends || {};
  const bendRows = Object.entries(bends).map(([k,v])=>`<dt>${k}</dt><dd>[${v.map(n=>Number(n).toFixed(1)).join(', ')}]</dd>`).join('');
  openModal(`<h2>${esc(h.name)} — ${esc(h.description)}</h2>
    <canvas id="modalCanvas" width="640" height="360" style="width:100%;border-radius:12px;background:linear-gradient(180deg,#f8f9ff,#eef1fb)"></canvas>
    <dl class="kv" style="margin-top:1rem">
      <dt>Base handshape</dt><dd>${esc(h.handshape)}</dd>
      <dt>Thumb position</dt><dd>${esc(h.thumbpos || 'None')}</dd>
      <dt>Special fingers</dt><dd>${h.specialfingers ? esc(h.specialfingers) : 'None'}</dd>
      <dt>Main bend</dt><dd>${esc(h.mainbend || 'None')}</dd>
      ${bendRows}
    </dl>
    <div class="sigml-box" style="padding:1rem 0 0;border-top:none"><div class="sigml-head"><strong>SiGML</strong></div>
    <pre class="sigml-pre">${esc(prettyXml(h.sigml || handshapeSigml(h)))}</pre></div>
    <div class="modal-actions">
      <button class="btn btn-primary" id="mdPlay" type="button">▶ Play</button>
      <button class="btn btn-ghost" id="mdCopy" type="button">Copy SiGML</button>
      <button class="btn btn-ghost" id="mdEdit" type="button">Edit</button>
    </div>`);
  const play = ()=>animateSign($('#modalCanvas'), stepsForHandshape(h), null);
  play();
  $('#mdPlay').onclick = play;
  $('#mdCopy').onclick = ()=>copyText(h.sigml || handshapeSigml(h), 'Handshape SiGML copied.');
  $('#mdEdit').onclick = ()=>{ closeModal(); showHandshapeEditor(h.id); };
}
const BASE_SHAPES = ['fist','pinch12open','cee12open','finger2345'];
const THUMB_POS = ['None','across','opposed','out'];
const MAIN_BENDS = ['None','bent','hooked','round'];
function showHandshapeEditor(id){
  const h = id ? hsById(id) : null;
  const v = h || { name:'', description:'', handshape:'fist', thumbpos:'None', specialfingers:'', mainbend:'None',
    bends:{ bend1:[0,0,0,0,0], bend2:[0,0,0,0], bend3:[0,0,0,0], bend4:[0,0,0,0], bend5:[0,0,0,0] } };
  const bendInputs = (key, n) => Array.from({length:n}, (_,i)=>
    `<label>${key}_${i+1}<input type="number" step="0.1" name="${key}_${i+1}" value="${Number(v.bends?.[key]?.[i] || 0)}"></label>`).join('');
  openModal(`<h2>${h ? 'Edit handshape ' + esc(h.name) : 'Add a new handshape'}</h2>
    <form id="hsForm">
      <label class="field-label" for="hsName">Name</label>
      <input id="hsName" class="input" value="${escAttr(v.name)}" required placeholder="e.g. L">
      <label class="field-label" for="hsDesc">Description</label>
      <input id="hsDesc" class="input" value="${escAttr(v.description)}" placeholder="e.g. 'L' handshape">
      <div class="two-col">
        <div><label class="field-label" for="hsBase">Base handshape</label>
          <select id="hsBase" class="input">${BASE_SHAPES.map(b=>`<option ${b===v.handshape?'selected':''}>${b}</option>`).join('')}</select></div>
        <div><label class="field-label" for="hsThumb">Thumb position</label>
          <select id="hsThumb" class="input">${THUMB_POS.map(b=>`<option ${b===v.thumbpos?'selected':''}>${b}</option>`).join('')}</select></div>
      </div>
      <div class="two-col">
        <div><label class="field-label" for="hsMain">Main bend</label>
          <select id="hsMain" class="input">${MAIN_BENDS.map(b=>`<option ${b===v.mainbend?'selected':''}>${b}</option>`).join('')}</select></div>
        <div><label class="field-label">Special fingers</label>
          <div class="checks">${[2,3,4,5].map(n=>`<label class="check"><input type="checkbox" name="sf${n}" ${String(v.specialfingers||'').includes(String(n))?'checked':''}> finger ${n}</label>`).join('')}</div></div>
      </div>
      <label class="field-label">Individual bends (thumb has 5 values, other fingers 4)</label>
      <div class="bend-grid">${bendInputs('bend1',5)}${bendInputs('bend2',4)}${bendInputs('bend3',4)}${bendInputs('bend4',4)}${bendInputs('bend5',4)}</div>
      <div class="sigml-box" style="padding:1rem 0 0;border-top:none"><div class="sigml-head"><strong>Live SiGML</strong></div>
      <pre class="sigml-pre" id="hsLiveSigml"></pre></div>
      <div class="modal-actions"><button class="btn btn-primary" type="submit">${h ? 'Save changes' : 'Add handshape'}</button>
      <button class="btn btn-ghost" type="button" id="hsCancel">Cancel</button></div>
    </form>`);
  const form = $('#hsForm');
  const readForm = ()=>{
    const fd = new FormData(form);
    const bends = {};
    for(const k of ['bend1','bend2','bend3','bend4','bend5']){
      const n = k === 'bend1' ? 5 : 4;
      bends[k] = Array.from({length:n}, (_,i)=> parseFloat(fd.get(`${k}_${i+1}`)) || 0);
    }
    return { id: h ? h.id : nextId(store.handshapes), name: $('#hsName').value.trim(),
      description: $('#hsDesc').value.trim(), handshape: $('#hsBase').value, thumbpos: $('#hsThumb').value,
      mainbend: $('#hsMain').value,
      specialfingers: [2,3,4,5].filter(n=>fd.get('sf'+n)).join(''),
      bends, seed: h ? !!h.seed : false };
  };
  const refresh = ()=>{ const d = readForm(); $('#hsLiveSigml').textContent = prettyXml(handshapeSigml(d)); };
  form.addEventListener('input', refresh); refresh();
  $('#hsCancel').onclick = closeModal;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const d = readForm();
    if(!d.name){ toast('Give the handshape a name.'); return; }
    d.sigml = handshapeSigml(d);
    if(h){ Object.assign(h, d); toast(`Handshape ${d.name} updated.`); }
    else { store.handshapes.push(d); toast(`Handshape ${d.name} added.`); }
    saveStore(); closeModal(); renderHandshapes();
  });
}

/* ---------- signs ---------- */
function renderSigns(){
  const q = ($('#signSearch').value || '').toLowerCase();
  const f = $('#signFilter').value;
  const list = store.signs.filter(s =>
    (!q || s.name.toLowerCase().includes(q) || (s.description||'').toLowerCase().includes(q)) &&
    (!f || (f === 'two' ? s.twoHanded : !s.twoHanded)));
  const grid = $('#signGrid');
  if(!list.length){ grid.innerHTML = '<div class="empty">No signs match. Try a different search, or add a new sign in SyntheSign Studio.</div>'; return; }
  grid.innerHTML = list.map(s => `
    <article class="item-card">
      <h3>${esc(s.name)}</h3>
      <div class="tag-row">
        <span class="tag">${s.twoHanded ? 'Two-handed' : 'One-handed'}</span>
        <span class="tag teal">${esc(s.rightHandshapeName || '?')}${s.twoHanded ? ' + ' + esc(s.leftHandshapeName || '?') : ''}</span>
        <span class="tag amber">${esc(s.locationType || 'no location')}</span>
        ${s.seed ? '<span class="tag grey">original</span>' : '<span class="tag teal">yours</span>'}
      </div>
      <p>${esc(s.description || 'No description recorded yet.')}</p>
      <p class="mini-hand">Motion: ${esc(((s.rightMotionTags||[]).concat(s.leftMotionTags||[])).join(' · ') || 'not recorded')}</p>
      <div class="card-actions">
        <button class="btn btn-primary btn-sm" data-play="${s.id}" type="button">▶ Play</button>
        <button class="btn btn-ghost btn-sm" data-view="${s.id}" type="button">Details</button>
        <button class="btn btn-ghost btn-sm" data-edit="${s.id}" type="button">Edit</button>
        <button class="btn btn-danger btn-sm" data-del="${s.id}" type="button">Delete</button>
      </div>
    </article>`).join('');
  $$('#signGrid [data-view]').forEach(b => b.onclick = ()=>showSignDetail(Number(b.dataset.view)));
  $$('#signGrid [data-edit]').forEach(b => b.onclick = ()=>{ closeModal(); loadSignIntoStudio(signById(Number(b.dataset.edit))); location.hash = '#/studio'; });
  $$('#signGrid [data-del]').forEach(b => b.onclick = ()=>confirmDelete('sign', Number(b.dataset.del)));
  $$('#signGrid [data-play]').forEach(b => b.onclick = ()=>{
    const s = signById(Number(b.dataset.play)); if(!s) return;
    showSignDetail(s.id);
    setTimeout(()=>{ const c = $('#modalCanvas'); if(c) animateSign(c, stepsForSign(s), null); }, 50);
  });
}
function showSignDetail(id){
  const s = signById(id); if(!s) return;
  const motionRows = (s.rightMotionTags||[]).map((t,i)=>`<dt>Right · step ${i+1}</dt><dd>${esc(t)}${s.rightTargetConfigs?.[i] ? ' — target ' + esc(s.rightTargetConfigs[i]) : ''}${s.rightTargetLocs?.[i] ? ' @ ' + esc(s.rightTargetLocs[i]) : ''}</dd>`).join('')
    + (s.leftMotionTags||[]).map((t,i)=>`<dt>Left · step ${i+1}</dt><dd>${esc(t)}${s.leftTargetConfigs?.[i] ? ' — target ' + esc(s.leftTargetConfigs[i]) : ''}${s.leftTargetLocs?.[i] ? ' @ ' + esc(s.leftTargetLocs[i]) : ''}</dd>`).join('');
  openModal(`<h2>${esc(s.name)}</h2>
    <p class="muted">${esc(s.description || 'No description recorded yet.')}</p>
    <canvas id="modalCanvas" width="640" height="360" style="width:100%;border-radius:12px;background:linear-gradient(180deg,#f8f9ff,#eef1fb)"></canvas>
    <dl class="kv" style="margin-top:1rem">
      <dt>Hands</dt><dd>${s.twoHanded ? 'Two-handed' : 'One-handed'}${s.nondom ? ' · non-dominant hand active' : ''}</dd>
      <dt>Right hand</dt><dd>${esc(s.rightHandshapeName || '?')} · finger ${esc(s.rightFingerDirection || '—')} · palm ${esc(s.rightPalmOrientation || '—')}</dd>
      ${s.twoHanded ? `<dt>Left hand</dt><dd>${esc(s.leftHandshapeName || '?')} · finger ${esc(s.leftFingerDirection || '—')} · palm ${esc(s.leftPalmOrientation || '—')}</dd>` : ''}
      <dt>Location</dt><dd>${esc(s.locationType || '—')}${s.rightLocation && s.rightLocation.trim() ? ' · ' + esc(s.rightLocation.trim()) : ''}${s.rightLocationSide ? ' (' + esc(s.rightLocationSide) + ')' : ''}${s.rightLocationContact ? ' · ' + esc(s.rightLocationContact) : ''}</dd>
      ${s.locationType === 'relative' ? `<dt>Constellation</dt><dd>contact ${esc(s.constellationContact || '—')} · ${esc(s.rightContactPart || '')}${s.rightContactFinger ? ' (digits ' + esc(s.rightContactFinger) + ')' : ''} · ${esc(s.rightContactSide || '')}</dd>` : ''}
      <dt>Motion type</dt><dd>${esc(s.motionType || 'split')}${s.symmetry && s.symmetry !== 'none' ? ' · ' + esc(s.symmetry) : ''}${s.outofphase ? ' · out of phase' : ''}</dd>
      ${motionRows}
    </dl>
    <div class="sigml-box" style="padding:1rem 0 0;border-top:none"><div class="sigml-head"><strong>SiGML</strong></div>
    <pre class="sigml-pre">${esc(prettyXml(s.sigml))}</pre></div>
    <div class="modal-actions">
      <button class="btn btn-primary" id="mdPlay" type="button">▶ Play</button>
      <button class="btn btn-ghost" id="mdCopy" type="button">Copy SiGML</button>
      <button class="btn btn-ghost" id="mdUse" type="button">Use in translator</button>
      <button class="btn btn-ghost" id="mdEdit" type="button">Edit</button>
    </div>`);
  const play = ()=>animateSign($('#modalCanvas'), stepsForSign(s), null);
  play();
  $('#mdPlay').onclick = play;
  $('#mdCopy').onclick = ()=>copyText(s.sigml, 'Sign SiGML copied.');
  $('#mdUse').onclick = ()=>{ sentence.push({ kind:'sign', sign: s }); closeModal(); location.hash = '#/translator'; setTimeout(()=>{ renderSentence(); playSentence(); }, 80); };
  $('#mdEdit').onclick = ()=>{ closeModal(); loadSignIntoStudio(s); location.hash = '#/studio'; };
}
function confirmDelete(kind, id){
  const item = kind === 'handshape' ? hsById(id) : signById(id);
  if(!item) return;
  if(kind === 'handshape' && store.signs.some(s => Number(s.rightHandshape) === id || Number(s.leftHandshape) === id)){
    toast('That handshape is used by a sign — remove it from the sign first.'); return;
  }
  openModal(`<h2>Delete ${esc(item.name)}?</h2>
    <p>This removes the ${kind} from this browser's inventory. The original seed data can be restored with “Reset to original”.</p>
    <div class="modal-actions"><button class="btn btn-danger" id="cfDel" type="button">Delete</button>
    <button class="btn btn-ghost" id="cfCancel" type="button">Cancel</button></div>`);
  $('#cfCancel').onclick = closeModal;
  $('#cfDel').onclick = ()=>{
    if(kind === 'handshape') store.handshapes = store.handshapes.filter(h => h.id !== id);
    else store.signs = store.signs.filter(s => s.id !== id);
    saveStore(); closeModal();
    kind === 'handshape' ? renderHandshapes() : renderSigns();
    toast(`${item.name} deleted.`);
  };
}

/* ---------- SyntheSign Studio ---------- */
const EXTFIDIR = [['u','Up'],['ur','Up-right'],['r','Right'],['dr','Down-right'],['d','Down'],['dl','Down-left'],['l','Left'],['ul','Up-left'],['o','Out'],['or','Out-right'],['ir','In-right'],['i','In'],['il','In-left'],['ol','Out-left'],['ui','Up-in'],['uo','Up-out'],['do','Down-out'],['di','Down-in'],['uol','Up-out-left'],['dol','Down-out-left'],['dil','Down-in-left'],['uil','Up-in-left'],['uor','Up-out-right'],['dor','Down-out-right'],['dir','Down-in-right'],['uir','Up-in-right']];
const PALMOR = [['d','(A) Down'],['u','(B) Up'],['l','(C) Left'],['r','(D) Right'],['dl','(E) Down-left'],['dr','(F) Down-right'],['ul','(G) Up-left'],['ur','(H) Up-right']];
const BODYPARTS = [[' ','Neutral space'],['head','Head'],['headtop','Top of the head'],['forehead','Forehead'],['eyebrows','Eyebrows'],['uppereyelid','Eyes'],['nose','Nose'],['ear','Ears'],['cheek','Cheek'],['lips','Lips'],['chin','Chin'],['neck','Neck'],['shoulders','Shoulders'],['chest','Chest'],['stomach','Stomach'],['belowstomach','Crotch']];
const SIDES = [['','—'],['left_at','Left'],['right_at','Right'],['left_beside','Left beside'],['right_beside','Right beside']];
const CONTACTS = [['','—'],['touch','Touch'],['close','Close'],['far','Far']];
const CONST_PARTS = [['thumbside','Thumb side'],['pinkyside','Pinky side'],['midjoint','Mid-joint'],['palm','Palm'],['handback','Back of hand'],['pad','Finger pad'],['tip','Fingertip'],['nail','Nail'],['wristback','Back of wrist']];
let studioInit = false, studioEditingId = null, studioTwoHanded = false, studioLocType = 'split';
function fillSelect(el, opts, val){
  el.innerHTML = opts.map(([v,l])=>`<option value="${escAttr(v)}" ${v===val?'selected':''}>${esc(l)}</option>`).join('');
}
function initStudio(){
  if(!studioInit){
    studioInit = true;
    const hsOpts = ()=> store.handshapes.map(h=>[String(h.id), `${h.name} — ${h.handshape}`]);
    fillSelect($('#stRightHs'), hsOpts(), String(hsByName('F')?.id || store.handshapes[0]?.id));
    fillSelect($('#stLeftHs'), hsOpts(), String(hsByName('F')?.id || store.handshapes[0]?.id));
    fillSelect($('#stExtfidir'), EXTFIDIR, 'u'); fillSelect($('#stPalmor'), PALMOR, 'd');
    fillSelect($('#stLExtfidir'), EXTFIDIR, 'u'); fillSelect($('#stLPalmor'), PALMOR, 'd');
    fillSelect($('#stBodyPart'), BODYPARTS, ' '); fillSelect($('#stSide'), SIDES, '');
    fillSelect($('#stContact'), CONTACTS, ''); fillSelect($('#stConstContact'), CONTACTS, 'touch');
    fillSelect($('#stConstPart'), CONST_PARTS, 'thumbside');
    $('#studioForm').addEventListener('input', refreshStudio);
    $('#studioForm').addEventListener('change', refreshStudio);
    $$('#stTwoHanded .seg-btn').forEach(b => b.onclick = ()=>{
      studioTwoHanded = b.dataset.v === 'true';
      $$('#stTwoHanded .seg-btn').forEach(x=>x.classList.toggle('active', x===b));
      $('#stLeftWrap').hidden = !studioTwoHanded; $('#stLeftOriWrap').hidden = !studioTwoHanded;
      refreshStudio();
    });
    $$('#stLocType .seg-btn').forEach(b => b.onclick = ()=>{
      studioLocType = b.dataset.v;
      $$('#stLocType .seg-btn').forEach(x=>x.classList.toggle('active', x===b));
      $('#stSplitLoc').hidden = studioLocType !== 'split'; $('#stConstLoc').hidden = studioLocType !== 'relative';
      refreshStudio();
    });
    $('#studioPlay').addEventListener('click', ()=>{
      const s = readStudioSign(); animateSign($('#studioCanvas'), stepsForSign(s), $('#studioStageLabel'));
    });
    $('#studioCopySigml').addEventListener('click', ()=>copyText(readStudioSign().sigml, 'SiGML copied.'));
    $('#studioReset').addEventListener('click', ()=>{ studioEditingId = null; $('#studioForm').reset(); refreshStudio(); toast('Form cleared.'); });
    $('#studioForm').addEventListener('submit', e=>{
      e.preventDefault();
      const s = readStudioSign();
      if(!s.name){ toast('Give the sign a name first.'); $('#stName').focus(); return; }
      if(studioEditingId){
        const old = signById(studioEditingId);
        if(old){ Object.assign(old, s, { id: studioEditingId }); toast(`Sign ${s.name} updated.`); }
        studioEditingId = null;
      } else {
        const existing = store.signs.find(x => x.name.toLowerCase() === s.name.toLowerCase());
        if(existing){ Object.assign(existing, s, { id: existing.id }); toast(`Sign ${s.name} updated.`); }
        else { s.id = nextId(store.signs); store.signs.push(s); toast(`Sign ${s.name} saved to the inventory.`); }
      }
      saveStore(); $('#studioForm').reset(); refreshStudio();
      location.hash = '#/signs';
    });
  }
  refreshStudio();
}
function readStudioSign(){
  const two = studioTwoHanded;
  const s = {
    name: $('#stName').value.trim(), description: $('#stDesc').value.trim(),
    twoHanded: two,
    rightHandshape: Number($('#stRightHs').value), rightHandshapeName: hsById($('#stRightHs').value)?.name,
    leftHandshape: Number($('#stLeftHs').value), leftHandshapeName: hsById($('#stLeftHs').value)?.name,
    rightFingerDirection: $('#stExtfidir').value, rightPalmOrientation: $('#stPalmor').value,
    leftFingerDirection: $('#stLExtfidir').value, leftPalmOrientation: $('#stLPalmor').value,
    locationType: studioLocType,
    rightLocation: $('#stBodyPart').value, rightLocationSide: $('#stSide').value, rightLocationContact: $('#stContact').value,
    leftLocation: '', leftLocationSide: '', leftLocationContact: '',
    constellationContact: $('#stConstContact').value, constellationLocation: $('#stBodyPart').value,
    constellationLocationSide: $('#stSide').value, constellationLocationContact: $('#stContact').value,
    rightContactType: 'handpart', rightContactFinger: '', rightContactPart: $('#stConstPart').value, rightContactSide: 'palmar',
    leftContactType: 'handpart', leftContactFinger: '', leftContactPart: $('#stConstPart').value, leftContactSide: 'palmar',
    rightMotionSequence: [], rightMotionTags: [], rightTargetConfigs: [], rightTargetLocs: [],
    leftMotionSequence: [], leftMotionTags: [], leftTargetConfigs: [], leftTargetLocs: [],
    nondom: false, motionType: two ? 'symmetric' : 'split', symmetry: two ? 'lr_symm' : 'none', outofphase: false,
    seed: false,
  };
  const motion = $('#stMotion').value;
  if(motion){
    const note = $('#stMotionNote').value.trim() || 'motion';
    s.rightMotionTags = [note];
    s.rightTargetConfigs = [s.rightHandshapeName || ''];
    s.rightTargetLocs = [s.rightLocation && s.rightLocation.trim() ? s.rightLocation : 'Neutral space'];
    const rpt = motion === 'tofroto' ? 'tofroto' : 'None';
    const inner = motion === 'circular'
      ? `<circularmotion axis="u" circular_size=" " start="none"/>`
      : `<directedmotion direction="none" curve="r" curve_size="small" zigzag_style="none" ellipse_direction="none" zigzag_size="none"/>`;
    s.rightMotionSequence = [`<rpt_motion repetition="${rpt}" manner="normal"><par_motion><tgt_motion><changeposture/></tgt_motion>${inner}</par_motion></rpt_motion>`];
  }
  s.sigml = signInitialSigml(s);
  if(s.rightMotionSequence.length){
    s.sigml = s.sigml.replace('</sign_manual>', `<seq_motion>${s.rightMotionSequence.join('')}</seq_motion></sign_manual>`);
  }
  return s;
}
function refreshStudio(){
  const s = readStudioSign();
  $('#studioSigml').textContent = prettyXml(s.sigml);
  $('#studioStageLabel').textContent = s.name ? `${s.name.toUpperCase()} — live preview` : 'Live preview';
  const cfgs = [];
  const R = hsById(s.rightHandshape); if(R) cfgs.push(configForHandshape(R, s.rightFingerDirection, s.rightPalmOrientation));
  if(s.twoHanded){ const L = hsById(s.leftHandshape); if(L) cfgs.push(configForHandshape(L, s.leftFingerDirection, s.leftPalmOrientation)); }
  idleFrame($('#studioCanvas'), cfgs, s.name || 'sign');
}
function loadSignIntoStudio(s){
  if(!s) return;
  initStudio();
  studioEditingId = s.id;
  studioTwoHanded = !!s.twoHanded; studioLocType = s.locationType || 'split';
  $$('#stTwoHanded .seg-btn').forEach(x=>x.classList.toggle('active', (x.dataset.v === 'true') === studioTwoHanded));
  $$('#stLocType .seg-btn').forEach(x=>x.classList.toggle('active', x.dataset.v === studioLocType));
  $('#stLeftWrap').hidden = !studioTwoHanded; $('#stLeftOriWrap').hidden = !studioTwoHanded;
  $('#stSplitLoc').hidden = studioLocType !== 'split'; $('#stConstLoc').hidden = studioLocType !== 'relative';
  $('#stName').value = s.name; $('#stDesc').value = s.description || '';
  $('#stRightHs').value = String(s.rightHandshape); $('#stLeftHs').value = String(s.leftHandshape);
  $('#stExtfidir').value = s.rightFingerDirection || 'u'; $('#stPalmor').value = s.rightPalmOrientation || 'd';
  $('#stLExtfidir').value = s.leftFingerDirection || 'u'; $('#stLPalmor').value = s.leftPalmOrientation || 'd';
  $('#stBodyPart').value = s.rightLocation || ' '; $('#stSide').value = s.rightLocationSide || '';
  $('#stContact').value = s.rightLocationContact || '';
  $('#stConstContact').value = s.constellationContact || 'touch'; $('#stConstPart').value = s.rightContactPart || 'thumbside';
  const tag = (s.rightMotionTags && s.rightMotionTags[0]) || '';
  $('#stMotionNote').value = tag;
  $('#stMotion').value = /circular/i.test(tag) ? 'circular' : /tofroto|to-and-fro/i.test(tag) ? 'tofroto' : (s.rightMotionSequence.length ? 'straight' : '');
  refreshStudio();
  toast(`Editing ${s.name} — save to update it.`);
}

/* ---------- export / import / reset ---------- */
function exportData(){
  download('signtyper-data.json', JSON.stringify({ app:'signtyper-fsl', exportedAt: new Date().toISOString(),
    handshapes: store.handshapes, signs: store.signs }, null, 2), 'application/json');
  toast('Data exported as JSON.');
}
function handleImportFile(file){
  if(!file) return;
  const reader = new FileReader();
  reader.onload = ()=>{
    try{
      const d = JSON.parse(reader.result);
      const hs = Array.isArray(d.handshapes) ? d.handshapes : (Array.isArray(d) ? d.filter(x=>x.bends) : []);
      const sg = Array.isArray(d.signs) ? d.signs : (Array.isArray(d) ? d.filter(x=>x.sigml && !x.bends) : []);
      let added = 0, updated = 0;
      hs.forEach(h=>{
        if(!h.name) return;
        const ex = store.handshapes.find(x => String(x.id) === String(h.id) || x.name.toLowerCase() === String(h.name).toLowerCase());
        if(ex){ Object.assign(ex, h, { id: ex.id }); updated++; } else { h.id = nextId(store.handshapes); store.handshapes.push(h); added++; }
      });
      sg.forEach(s=>{
        if(!s.name || !s.sigml) return;
        const ex = store.signs.find(x => String(x.id) === String(s.id) || x.name.toLowerCase() === String(s.name).toLowerCase());
        if(ex){ Object.assign(ex, s, { id: ex.id }); updated++; } else { s.id = nextId(store.signs); store.signs.push(s); added++; }
      });
      saveStore(); renderRoute();
      toast(`Import done — ${added} added, ${updated} updated.`);
    }catch(e){ toast('That file is not valid SignTyper JSON.'); }
  };
  reader.readAsText(file);
}
function resetData(){
  openModal(`<h2>Reset to the original inventory?</h2>
    <p>This discards every handshape and sign you added or edited in this browser, and restores the 11 handshapes and 2 signs from the original project.</p>
    <div class="modal-actions"><button class="btn btn-danger" id="cfReset" type="button">Reset everything</button>
    <button class="btn btn-ghost" id="cfCancel" type="button">Cancel</button></div>`);
  $('#cfCancel').onclick = closeModal;
  $('#cfReset').onclick = ()=>{
    localStorage.removeItem(LS_KEY);
    store = loadStore(); closeModal(); renderRoute();
    toast('Restored the original inventory.');
  };
}
['exportBtnTop','exportBtnHs','exportBtnSigns','exportBtnFoot'].forEach(id=>{
  const el = document.getElementById(id); if(el) el.addEventListener('click', exportData);
});
$('#importBtnHs').addEventListener('click', ()=>$('#importFileHs').click());
$('#importBtnSigns').addEventListener('click', ()=>$('#importFileSigns').click());
$('#importFileHs').addEventListener('change', e=>{ handleImportFile(e.target.files[0]); e.target.value=''; });
$('#importFileSigns').addEventListener('change', e=>{ handleImportFile(e.target.files[0]); e.target.value=''; });
$('#resetBtnHs').addEventListener('click', resetData);
$('#resetBtnSigns').addEventListener('click', resetData);
$('#addHandshapeBtn').addEventListener('click', ()=>showHandshapeEditor(null));
$('#addSignBtn').addEventListener('click', ()=>{ studioEditingId = null; location.hash = '#/studio'; setTimeout(()=>{ $('#studioForm').reset(); refreshStudio(); $('#stName').focus(); }, 80); });
$('#ctaAddSign').addEventListener('click', ()=>{ studioEditingId = null; location.hash = '#/studio'; });
$('#hsSearch').addEventListener('input', renderHandshapes);
$('#hsFilter').addEventListener('change', renderHandshapes);
$('#signSearch').addEventListener('input', renderSigns);
$('#signFilter').addEventListener('change', renderSigns);

/* ---------- boot ---------- */
renderRoute();
