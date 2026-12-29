import { openTour, closeTour } from './tour.js?6';
import { init, gl, FULL, HEAD, NOISE, program, use, quad, target, free, begin, end, clamp, lerp, ease, damp } from './gl.js';
import { Bloom, Plate, Ribbon } from './scenes-film.js';
import { Factory, Line } from './scenes-rooms.js';
import { Tufts } from './tufts.js';
import { CONFIG, BRANDS, ROOMS, STEPS, CAPS, T } from './content.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], canvas = $('#gl'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const IDS = ['open', 'home', 'film', 'factory', 'brands', 'contact'];
let lang = localStorage.getItem('lang') || 'en', L = T[lang], cur = 0, nxt = -1, tr = 0, dir = 1, mode = 0;
const app = {
  loaded: false, brand: -1,
  setHold(p) { $('#ring').style.strokeDashoffset = 1 - p; document.body.classList.toggle('holding', scenes?.[0].hold); },
  burst() { tufts.burst(small ? 90 : 190); setTimeout(() => go(1, 1), 380); },
  setStep(i, p) { $('#ticks').style.setProperty('--p', (100 / STEPS.length * (.5 + p * (STEPS.length - 1))).toFixed(2) + '%'); if (i === this.step) return; this.step = i; step(); },
  openFilm(at) { openFilm(at); },
  roomChanged(i) { room(i); }, brandChanged(k) { brand(app.brand === k ? -1 : k); },
};
let scenes, tufts, comp; const small = Math.min(innerWidth, innerHeight) < 600;

// ---------- words ----------
const tba = v => v == null || v === '' ? `<dd class="tba">${L.tba}</dd>` : `<dd>${v}</dd>`, z = lang => lang === 'zh';
function words() {
  L = T[lang]; document.documentElement.lang = lang === 'zh' ? 'zh' : 'en'; document.title = L.title; localStorage.setItem('lang', lang);
  $$('[data-t]').forEach(e => e.textContent = L[e.dataset.t]); const b = $('#lang'); b.textContent = L.lang; b.setAttribute('aria-label', L.langLabel);
  $('#nav').innerHTML = L.nav.map((n, i) => `<a href="#${IDS[i + 1]}" data-go="${i + 1}">${n}</a>`).join('');
  $('#ticks').innerHTML = STEPS.map((s, i) => `<button data-step="${i}" aria-label="${z(lang) ? s[3] : s[2]}"></button>`).join('');
  $('#rooms').innerHTML = ROOMS.map((r, i) => `<li><button data-room="${i}" aria-pressed="false">${r[lang]}</button></li>`).join('');
  $('#pins').innerHTML = ROOMS.map((r, i) => `<button data-room="${i}" tabindex="-1" aria-hidden="true">${r[lang]}</button>`).join('');
  $('#soon').innerHTML = CONFIG.tourUrl ? `<div class="acts"><button class="btn" data-tour="Y01">${L.fgo}</button><button class="btn line" data-tour="gate31">${L.fguide}</button></div><p class="note">${L.fsize}</p>` : `<p class="note">${L.fsoon}</p>`;
  const chips = (a, n, t) => a.map((w, i) => `<label><input type="${t}" name="${n}" value="${i}"><span>${w}</span></label>`).join(''); $('#whats').innerHTML = chips(L.whats, 'what', 'checkbox'); $('#wheres').innerHTML = chips(L.wheres, 'where', 'checkbox');
  $('#when').placeholder = L.whenph; $('#more').placeholder = L.moreph; $('#copy').textContent = L.copy; $('#mailnote').textContent = CONFIG.email ? L.mailok : L.mailnote; $('#facts').innerHTML = L.facts.map(f => `<div><dt>${f[0]}</dt>${tba(CONFIG[f[1]])}</div>`).join('');
  holdText(); step(true); room(scenes?.[3].sel ?? -1); brand(-1); mark();
}
const holdText = () => $('#holdt').textContent = app.loaded ? L.hold : `${L.loading} ${Math.round((app.prog || 0) * 100)}%`;
function step() { const s = STEPS[app.step || 0], n = $('#stepn'), w = z(lang) ? s[3] : s[2]; n.setAttribute('aria-label', w); n.innerHTML = [...w].map(c => `<span aria-hidden="true">${c === ' ' ? '&nbsp;' : c}</span>`).join(''); if (!calm) $$('span', n).forEach((e, i) => e.animate([{ transform: 'translateY(105%) rotate(7deg)' }, { transform: 'none' }], { duration: 620, delay: i * 24, easing: 'cubic-bezier(.2,.8,.1,1)', fill: 'backwards' })); $('#stepd').textContent = z(lang) ? s[5] : s[4]; $$('#ticks button').forEach((b, i) => i === (app.step || 0) ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); }
function room(i) { document.body.classList.toggle('zoomed', i >= 0); $$('#rooms button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); const e = $('#room'); e.hidden = i < 0; if (i < 0) return; const r = ROOMS[i]; e.innerHTML = `<h2>${r[lang]}</h2><h3>${L.count}</h3><dl>${r.machines.map(m => `<div><dt>${z(lang) ? m[1] : m[0]}</dt>${tba(m[2])}</div>`).join('')}</dl><div class="acts">${CONFIG.tourUrl ? `<button class="btn" data-tour="${r.view}">${L.fin}</button>` : ''}<button class="btn line" data-room="-1">${L.back}</button></div>`; }
function brand(k) { app.brand = k; const e = $('#brand'); e.hidden = k < 0; if (k < 0) return; const b = BRANDS[k]; e.style.setProperty('--c', b.base); e.style.animation = 'none'; e.offsetWidth; e.style.animation = ''; e.innerHTML = `<h3>${b.name}</h3><button class="text" data-brand="-1">${L.close}</button><dl>${[['made', b.made], ['market', b.market], ['since', b.since]].map(([q, v]) => `<div><dt>${L[q]}</dt>${tba(v)}</div>`).join('')}</dl>`; }
function mark() { const c = nxt >= 0 ? nxt : cur; document.body.dataset.scene = c; $$('main>section').forEach((s, i) => { s.classList.toggle('on', i === c); s.inert = i !== c; }); $$('#nav a').forEach((a, i) => i + 1 === c ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); $('#next span').textContent = L.nav[c] || ''; $('#next').inert = c === 0 || c === 5; }

// ---------- moving between scenes ----------
function go(i, m = 0) {
  i = clamp(i, 1, IDS.length - 1); if (nxt >= 0 || i === cur || !scenes) return; dir = i > cur ? 1 : -1; nxt = i; tr = 0; mode = m; if (!m && !calm) tufts.gust(dir, small ? 34 : 84);
  scenes[i].enter?.(dir > 0 ? 'fwd' : 'back'); mark(); $('#nav').classList.remove('show'); $('.menu').setAttribute('aria-expanded', 'false'); document.body.classList.remove('menuopen'); history.replaceState(null, '', '#' + IDS[i]);
}
const AMB = [0, .8, 0, 0, .16, .22], SUN = [[1.1, .85, .74], [1.16, .88, .80], [1.05, 1.0, .95], [1, .74, .5], [1.14, .84, .74], [1.14, .86, .78]], SKY = [[.55, .42, .48], [.66, .60, .86], [.78, .82, .86], [.16, .22, .46], [.60, .54, .80], [.62, .55, .80]];

// ---------- pointer, wheel, keys ----------
const ptr = { x: 0, y: 0, vx: 0, vy: 0, rx: 0, ry: 0, seen: false, touch: false }; let swipe = null;
const at = e => ({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2, touch: e.pointerType === 'touch' });
addEventListener('pointermove', e => { const p = at(e); ptr.rx = p.x; ptr.ry = p.y; ptr.seen = true; ptr.touch = p.touch; if (nxt < 0) scenes?.[cur].move?.(p); });
canvas.addEventListener('pointerdown', e => { const p = at(e); ptr.touch = p.touch; ptr.seen = true; if (p.touch) { ptr.x = ptr.rx = p.x; ptr.y = ptr.ry = p.y; } canvas.setPointerCapture(e.pointerId); if (nxt >= 0) return; scenes?.[cur].down?.(p); swipe = { x: e.clientX, y: e.clientY, t: performance.now(), touch: p.touch }; if (cur === 1 || cur === 5) tufts.puff(p.x, p.y); });
const lift = e => { const s = swipe; swipe = null; if (nxt < 0) scenes?.[cur].up?.(at(e)); if (!s || !s.touch || nxt >= 0) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; if (Math.abs(dy) > 70 && Math.abs(dy) > Math.abs(dx) * 1.5 && performance.now() - s.t < 520 && !scenes[4].g && cur) go(cur + (dy < 0 ? 1 : -1)); };
canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
const H = $('#hold'); H.addEventListener('pointerdown', e => { H.setPointerCapture(e.pointerId); scenes?.[0].down(); }); for (const k of ['pointerup', 'pointercancel']) H.addEventListener(k, () => scenes?.[0].up()); H.addEventListener('contextmenu', e => e.preventDefault()); H.addEventListener('click', e => { if (e.detail === 0 && calm) scenes[0].down(); });
let acc = 0, wt = 0, lock = 0;
addEventListener('wheel', e => { if ($('dialog[open]') || !scenes) return; const now = performance.now(), d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 32 : 1); if (cur === 5 && $('#contact').scrollHeight > innerHeight + 4 && (d > 0 || $('#contact').scrollTop > 2)) return; if (nxt >= 0 || now < lock || cur === 0) { acc = 0; return; } if (cur === 2 && scenes[2].wheel(d)) { acc = 0; lock2 = now + 350; return; } if (cur === 2 && now < lock2) return; if (now - wt > 220) acc = 0; wt = now; acc += d; if (Math.abs(acc) > 70) { const g = Math.sign(acc); acc = 0; lock = now + 1500; go(cur + g); } }, { passive: true }); let lock2 = 0;
addEventListener('keydown', e => {
  if ($('dialog[open]') || /INPUT|TEXTAREA/.test(document.activeElement.tagName) || !scenes) return; if (cur === 0) { if (e.key === ' ' || e.key === 'Enter' && document.activeElement !== $('#skip')) { e.preventDefault(); scenes[0].down(); } return; }
  if (e.key === 'Escape' && app.brand >= 0) return brand(-1); if (scenes[cur].key?.(e.key)) return; if (cur === 2 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { scenes[2].step(e.key === 'ArrowRight' ? 1 : -1); return; } if (e.key === 'ArrowDown' || e.key === 'PageDown') go(cur + 1); if (e.key === 'ArrowUp' || e.key === 'PageUp') go(cur - 1);
});
addEventListener('keyup', e => { if (cur === 0 && (e.key === ' ' || e.key === 'Enter') && !calm) scenes?.[0].up(); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go],[data-film],[data-step],[data-room],[data-brand]'); if (!b) return; const d = b.dataset;
  if (d.go) { e.preventDefault(); if (cur === 0) tufts?.burst(80); go(+d.go); } else if (d.film) openFilm(d.film === 'here' ? STEPS[app.step || 0][1] : 0); else if (d.step) scenes[2].to = +d.step; else if (d.room) scenes[3].select(+d.room === scenes[3].sel ? -1 : +d.room); else if (d.brand) brand(+d.brand);
});
document.addEventListener('pointerover', e => { const r = e.target.closest?.('[data-room]'); scenes?.[3].hover(r && +r.dataset.room >= 0 ? +r.dataset.room : -1); });
$('#next').onclick = () => go(cur + 1); $('#lang').onclick = () => { lang = lang === 'en' ? 'zh' : 'en'; words(); };
$('.menu').onclick = e => { const o = $('#nav').classList.toggle('show'); e.currentTarget.setAttribute('aria-expanded', o); document.body.classList.toggle('menuopen', o); };

// ---------- film ----------
const dlg = $('#player'), mv = $('#movie'); if (small) mv.src = 'media/film_m.mp4'; // phones get the 16 MB copy
function openFilm(t) { dlg.showModal(); mv.currentTime = t; mv.play().catch(() => { }); }
$('#shut').onclick = () => dlg.close(); dlg.addEventListener('close', () => mv.pause()); mv.addEventListener('ended', () => dlg.close());
function caption() { if (!dlg.open) return; const t = mv.currentTime, c = $('#cap'), q = CAPS.find(c => t > c[0] && t < c[1]); let s = q ? STEPS[q[2]][z(lang) ? 3 : 2] : '', big = false; if (t > 1.7 && t < 6.2) { s = z(lang) ? '一朵棉花' : 'One\ncotton\nboll'; big = true; } if (t > 80.8 && t < 86.6) { s = z(lang) ? '和钰服装\n专做小孩衣服' : 'Heyu\nChildren’s clothes'; big = true; } if (s) { c.textContent = s; c.classList.toggle('big', big); } c.classList.toggle('on', !!s); }
$('#leave').onclick = () => $('#tour').close(); $('#tour').addEventListener('close', () => $('#tour').open || closeTour($('#tour'))); document.addEventListener('click', e => { const b = e.target.closest('[data-tour]'); if (b) openTour($('#tour'), CONFIG.tourUrl, b.dataset.tour, lang); });

// ---------- brief ----------
function brief() { const f = new FormData($('#form')), l = (n, a) => f.getAll(n).map(i => a[+i]).join(', '); return [[L.what, l('what', L.whats)], [L.qty, f.get('qty')], [L.when, f.get('when')], [L.where, l('where', L.wheres)], [L.more, f.get('more')]].filter(r => r[1]).map(r => `${r[0]}: ${r[1]}`).join('\n'); }
$('#form').addEventListener('submit', e => { e.preventDefault(); location.href = `mailto:${CONFIG.email || ''}?subject=${encodeURIComponent(L.ch)}&body=${encodeURIComponent(brief())}`; });
$('#copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(brief()); b.textContent = L.copied; setTimeout(() => b.textContent = L.copy, 1800); } catch { } };

// ---------- picture ----------
let A, B, dpr = Math.min(devicePixelRatio || 1, 2), q = 1, slow = 0;
function size() { const w = Math.round(innerWidth * dpr * q), h = Math.round(innerHeight * dpr * q); if (canvas.width === w && canvas.height === h && A) return; canvas.width = w; canvas.height = h; free(A); free(B); A = target(w, h, 4); B = target(w, h, 4); }
function shot(F, i, t) { begin(F); gl.disable(gl.BLEND); scenes[i].draw(F, t, ptr); end(F); }
let last = 0;
function frame(ms) {
  requestAnimationFrame(frame); const t = ms / 1000, dt = Math.min(.05, t - last || .016), raw = t - last; last = t; size();
  if (raw > .030 && raw < .2 && document.visibilityState === 'visible') { if (++slow > 50 && q > .55) { q *= .8; slow = 0; } } else slow = Math.max(0, slow - .5);
  const ox = ptr.x, oy = ptr.y; ptr.x = damp(ptr.x, ptr.rx, 13, dt); ptr.y = damp(ptr.y, ptr.ry, 13, dt); ptr.vx = damp(ptr.vx, (ptr.x - ox) / dt, 16, dt); ptr.vy = damp(ptr.vy, (ptr.y - oy) / dt, 16, dt);
  if ($('dialog[open]')) { caption(); return; }
  scenes[cur].update?.(dt, t, ptr); if (nxt >= 0) { scenes[nxt].update?.(dt, t, ptr); tr += dt / (mode ? 1.7 : calm ? .4 : 1.45); if (tr >= 1) { scenes[cur].leave?.(); cur = nxt; nxt = -1; tr = 0; } }
  const asp = innerWidth / innerHeight, c = nxt >= 0 ? nxt : cur; tufts.want = AMB[c] * (small ? 46 : 105); tufts.near = c === 1 ? 1 : 2.3; tufts.update(dt, t, ptr, asp);
  shot(A, cur, t); if (nxt >= 0) shot(B, nxt, t); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
  use(comp, { A: A.tex, B: nxt >= 0 ? B.tex : A.tex, m: nxt >= 0 ? tr : 0, dir, mode, asp, t, res: [canvas.width, canvas.height] }); quad();
  const k = nxt >= 0 ? ease(tr) : 0, mix = (a, b) => a.map((v, i) => lerp(v, b[i], k)); tufts.draw(asp, mix(SUN[cur], SUN[c]), mix(SKY[cur], SKY[c]));
  if (cur === 4) canvas.style.cursor = scenes[4].g ? 'grabbing' : scenes[4].over ? 'grab' : ''; else if (cur === 2) canvas.style.cursor = scenes[2].drag ? 'grabbing' : 'grab'; else canvas.style.cursor = '';
  if (c === 3) $$('#pins button').forEach((b, i) => { const p = scenes[3].screen(i); b.style.transform = `translate(${p[0] * innerWidth}px,${(1 - p[1]) * innerHeight}px)`; b.style.opacity = clamp((scenes[3].on - 1 - i * .26) * 3); });
}

if (!init(canvas)) { document.body.insertAdjacentHTML('beforeend', `<p style="position:fixed;inset:auto 0 2rem;text-align:center">${L.nogl}</p>`); words(); go(1); }
else {
  comp = program(FULL, HEAD + NOISE + `
in vec2 uv; out vec4 o; uniform sampler2D A,B; uniform float m,dir,asp,t; uniform int mode; uniform vec2 res;
void main(){ vec3 a=texture(A,uv).rgb; vec3 c=a; if(m>0.){ vec2 p=(uv-.5)*vec2(asp,1.); 
 // torn cotton: long fibres across a soft edge
 float n=fbm(p*vec2(2.2,3.4)+3.)*.62+fbm(vec2(p.x*7.+fbm(p*9.)*2.,p.y*26.))*.24+fbm(p*60.)*.10; float base=mode==1?length(p)*.75:(dir>0.?1.-uv.x:uv.x)*.8+.18*(uv.y-.5);
 float e=m*2.05-.05-base-n*.62; float s=smoothstep(.0,.13,e); vec3 b=texture(B,uv+vec2(dir*.06*(1.-s),0.)).rgb; float edge=exp(-abs(e-.06)*13.); c=mix(texture(A,uv-vec2(dir*.05*exp(-abs(e)*4.),0.)).rgb,b,s);
 vec3 fl=mix(vec3(.86,.80,.90),vec3(1.,.95,.91),fbm(p*30.)); c=mix(c,fl,clamp(edge*(.75+.5*fbm(p*vec2(18.,60.))),0.,1.)*smoothstep(0.,.08,m)*smoothstep(1.,.9,m)); }
 vec2 q=uv-.5; c*=1.-.20*dot(q,q); c+=(h21(gl_FragCoord.xy+fract(t)*61.)-.5)*.020; o=vec4(c,1.); }`);
  scenes = [new Bloom(app), new Plate(app, 'media/dusk.mp4', { shade: .34, eager: true }), new Ribbon(app, STEPS.map(s => ({ id: s[0], at: s[1] }))), new Factory(app, ROOMS), new Line(app, BRANDS), new Plate(app, 'media/wide.mp4', { shade: .80, side: 1, ps: .74, px: -.18, lx: -.5 })];
  tufts = new Tufts(small); words(); scenes[0].preload(p => { app.prog = p; if (p >= 1) app.loaded = true; holdText(); });
  document.fonts.load('560 40px "Zalando Sans Expanded"').catch(() => 0).then(() => scenes[4].paint('"Zalando Sans Expanded",sans-serif'));
  window.heyu = { go, scenes, tufts, app, ptr };
  const h = IDS.indexOf(location.hash.slice(1)); if (h > 0) { cur = h; scenes[h].enter?.('fwd'); mark(); } else { scenes[0].enter(); mark(); }
  requestAnimationFrame(frame);
}
