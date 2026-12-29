import { gl, FULL, HEAD, NOISE, KNIT, program, use, quad, texture, upload, image, mesh, grid, persp, clamp, lerp, ease, damp, cover } from './gl.js';

// ---------- 0. Hold to open: 97 stills of the boll, decoded in a sliding window ----------
export class Bloom {
  N = 97; p = 0; hold = false; peak = 0; cache = new Map(); cur = -1;
  constructor(app) {
    this.app = app; this.tex = texture(1, 1); this.P = program(FULL, HEAD + NOISE + `
in vec2 uv; out vec4 o; uniform sampler2D T; uniform vec2 K,ptr; uniform float t,p,zoom,flash; uniform vec2 res;
void main(){ vec2 q=uv-.5; vec2 d=uv-(ptr*.5+.5); d.x*=res.x/res.y;
 float near=exp(-dot(d,d)*7.);
 q/=zoom; q-=ptr*.012*(1.+p); q+=(vec2(vn(uv*3.+t*.2),vn(uv*3.-t*.17+9.))-.5)*.004;
 vec2 c=q*K+.5; vec3 a=texture(T,c).rgb;
 // one soft extra lamp follows the hand, and only lights what is already there
 a+=a*vec3(1.,.74,.62)*near*1.15;
 float r=length(q*vec2(res.x/res.y,1.)); a+=vec3(1.,.62,.38)*exp(-pow((r-.19)*9.,2.))*.05*(1.+sin(t*1.6)*.4)*(1.-p);
 a*=mix(1.,res.x<res.y?.22:.55,smoothstep(res.x<res.y?.34:.24,.04,uv.y)*(1.-p*.6)); a=mix(a,vec3(1.,.95,.92),flash*smoothstep(1.3,.0,r-flash*.9)); o=vec4(a,1.); }`);
    this.zoom = 1; this.flash = 0; this.want(0);
  }
  url(i) { return `media/bloom/${String(i).padStart(3, '0')}.webp`; }
  want(i) { if (i < 0 || i >= this.N || this.cache.has(i)) return; const e = { b: null }; this.cache.set(i, e); fetch(this.url(i)).then(r => r.blob()).then(b => createImageBitmap(b, { imageOrientation: 'flipY' })).then(b => { if (this.cache.get(i) === e) e.b = b; else b.close(); }).catch(() => this.cache.delete(i)); }
  preload(cb) { let n = 0; const all = [...Array(this.N).keys()]; const next = () => { const i = all.shift(); if (i === undefined) return; fetch(this.url(i)).then(r => r.blob()).catch(() => 0).then(() => { cb(++n / this.N); next(); }); }; for (let k = 0; k < 6; k++) next(); }
  enter() { this.p = 0; this.done = false; this.zoom = 1; this.flash = 0; this.hold = false; }
  update(dt, t) {
    const target = this.hold && this.app.loaded ? 1 : 0;
    if (!this.done) this.p = clamp(this.p + (target ? dt / 2.7 : -dt / 1.5)); if (this.p >= 1 && !this.done) { this.done = true; this.app.burst(); }
    if (this.done) { this.zoom += dt * (1.2 + this.zoom); this.flash = clamp(this.flash + dt * 1.5); }
    const q = this.done ? 1 : this.p, br = .035 * (.5 - .5 * Math.cos(t * 1.1)) * (1 - q), i = Math.round((q * (1.25 - .25 * q) * .965 + br) * (this.N - 1));
    for (let k = -4; k <= 9; k++) this.want(i + k); for (const [k, e] of this.cache) if (k < i - 8 || k > i + 14) { e.b?.close(); this.cache.delete(k); }
    let e = this.cache.get(i); if (!e?.b) for (let d = 1; d < 9; d++) { if (this.cache.get(i - d)?.b) { e = this.cache.get(i - d); break; } if (this.cache.get(i + d)?.b) { e = this.cache.get(i + d); break; } }
    if (e?.b && this.cur !== e) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); upload(this.tex, e.b); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); this.cur = e; }
    this.app.setHold(this.done ? 1 : this.p);
  }
  draw(F, t, ptr) { if (!this.tex.ready) return; use(this.P, { T: this.tex, K: cover(this.tex.w, this.tex.h, F.w, F.h), ptr: [ptr.x, ptr.y], t, p: this.p, zoom: this.zoom * (1 + .05 * this.p), flash: this.flash, res: [F.w, F.h] }); quad(); }
  down() { this.hold = true; } up() { this.hold = false; }
}

// ---------- looping film plate behind the title and the contact page ----------
export class Plate {
  constructor(app, src, o = {}) {
    Object.assign(this, { app, o }); const v = this.v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = o.eager ? 'auto' : 'metadata'; v.src = src; this.tex = image(src.replace('.mp4', '.jpg'));
    this.P = program(FULL, HEAD + NOISE + `
in vec2 uv; out vec4 o; uniform sampler2D T; uniform vec2 K,ptr,vel,off,res; uniform float t,shade,side;
void main(){ vec2 d=uv-(ptr*.5+.5); d.x*=res.x/res.y; float g=exp(-dot(d,d)*10.);
 vec2 q=(uv-.5)/1.045-ptr*vec2(.010,.008); q-=vel*g*.05; q+=(vec2(vn(uv*5.+t*.5),vn(uv*5.-t*.4))-.5)*.012*g;
 vec3 a=texture(T,q*K+.5+off).rgb; a+=a*vec3(1.,.8,.66)*g*.22;
 float s=side<0.?1.:mix(smoothstep(.75,.0,uv.y)*(1.-.45*uv.x), smoothstep(.25,.85,uv.x), side); a*=1.-shade*s; a+=vec3(.10,.05,.13)*shade*s*.55; o=vec4(a,1.); }`);
  }
  enter() { this.v.play().catch(() => { }); } leave() { this.v.pause(); }
  update() { const v = this.v; if (v.readyState >= 2 && v.currentTime !== this.last) { this.last = v.currentTime; upload(this.tex, v); } }
  draw(F, t, ptr) { const k = cover(this.tex.w, this.tex.h, F.w, F.h), port = F.w < F.h; use(this.P, { T: this.tex, K: k, ptr: [ptr.x, ptr.y], vel: [ptr.vx, ptr.vy], off: [(1 - k[0]) * ((port ? this.o.px : this.o.lx) || 0), 0], res: [F.w, F.h], t, shade: port ? this.o.ps ?? .55 : this.o.shade ?? .6, side: port ? this.o.side ? -1 : 0 : this.o.side || 0 }); quad(); }
}

// ---------- 2. The film, printed on one long run of cloth ----------
const FRAME = 2.388, GAP = .13, L = FRAME + GAP, U0 = -21, U1 = 6.4, NP = 1400;
export class Ribbon {
  pos = 0; to = 0; vel = 0; bump = [0, 0, 0];
  constructor(app, clips) {
    this.app = app; this.clips = clips.map(c => ({ ...c, tex: image(`media/clips/${c.id}.jpg`, { mip: true }), v: null })); this.n = clips.length;
    const d = new Float32Array(NP * 4), th = u => u > 0 ? 1.18 * ease(clamp((u - 1.0) / 1.9)) : 1.25 * ease(clamp((-u - 1.0) / 1.9)) + 2.05 * ease(clamp((-u - 3.0) / 4.2)) - .35 * Math.sin(Math.max(0, -u - 7.4) * .7), ph = u => u < 0 ? -.45 * ease(clamp((-u - 1.6) / 2.2)) * (1 - ease(clamp((-u - 4.6) / 3.4))) + .20 * Math.sin(Math.max(0, -u - 7.4) * .8) : -.16 * ease(clamp((u - 1.4) / 2));
    const st = (U1 - U0) / (NP - 1), i0 = Math.round(-U0 / st); const put = (i, x, y, z) => d.set([x, y, z, th(U0 + i * st)], i * 4);
    let x = 0, y = 0, z = 0; put(i0, 0, 0, 0); for (let i = i0 + 1; i < NP; i++) { const u = U0 + (i - .5) * st; x += Math.cos(th(u)) * st; z += Math.sin(th(u)) * st; y += Math.sin(ph(u)) * st; put(i, x, y, z); }
    x = y = z = 0; for (let i = i0 - 1; i >= 0; i--) { const u = U0 + (i + .5) * st; x -= Math.cos(th(u)) * st; z -= Math.sin(th(u)) * st; y -= Math.sin(ph(u)) * st; put(i, x, y, z); }
    this.path = texture(NP, 1, { fmt: gl.RGBA32F, type: gl.FLOAT, data: d, near: true });
    const [a, ix] = grid(980, 24); this.M = mesh([[a, 2]], ix);
    this.P = program(HEAD + `
in vec2 a; uniform sampler2D path; uniform mat4 PM; uniform vec3 eye,bump; uniform float off,t,vel,U0,U1; out vec2 su; out vec3 N,W; out float U;
vec4 C(float u){ float x=clamp((u-U0)/(U1-U0),0.,1.)*1399.; int i=int(min(x,1398.)); return mix(texelFetch(path,ivec2(i,0),0),texelFetch(path,ivec2(i+1,0),0),x-float(i)); }
vec3 S(float u,float v){ vec4 c=C(u); vec3 n=vec3(-sin(c.w),0.,cos(c.w)); float far=smoothstep(.8,2.8,abs(u)); float s=u+off; float tw=.40*smoothstep(1.2,3.6,u)+.38*smoothstep(1.4,4.5,-u)*sin(u*.55+t*.22);
 vec3 up=vec3(0.,cos(tw),0.)+n*sin(tw); float y=v-.5;
 float r=sin(s*2.3-t*1.1+y*1.7)*.5+sin(s*4.9+t*1.7-y*3.1)*.26+sin(s*1.1+y*6.+t*.8)*.3; float amp=.022+.115*far+vel*.12;
 float sagv=sin(s*7.+sin(y*5.)*.8+t)*.012*(far+vel*2.);
 vec2 q=vec2(u,y)-bump.xy; float b=bump.z*exp(-dot(q,q)*9.);
 return c.xyz+up*(y+sagv)+n*(r*amp+b*.20*(1.+.18*sin(length(q)*22.-t*7.))); }
void main(){ float u=mix(U0,U1,a.x),v=a.y; vec3 p=S(u,v),du=S(u+.012,v)-S(u-.012,v),dv=S(u,v+.012)-S(u,v-.012); N=normalize(cross(du,dv)); W=p; su=vec2(u+off,v); U=u; gl_Position=PM*vec4(p-eye,1.); }`,
      HEAD + NOISE + KNIT + `
in vec2 su; in vec3 N,W; in float U; out vec4 o; uniform sampler2D T; uniform float idx,L,FR,hover,n; uniform vec3 eye,bgA,bgB;
float seg(float x,float w,float a){ return 1.-smoothstep(w-a,w+a,abs(x)); }
void main(){ float cell=floor(su.x/L+.5); if(abs(clamp(cell,-1.,n)-idx)>.25) discard; float x=su.x-cell*L; vec2 uv=vec2(x/FR+.5,su.y);
 vec3 V=normalize(eye-W); vec3 nn=N; bool back=dot(nn,V)<0.; if(back) nn=-nn;
 vec2 kp=vec2(su.x,su.y)*vec2(150.,150.); float fw=max(fwidth(kp.x),fwidth(kp.y)); float kf=1.-smoothstep(.10,.42,fw); float k=mix(.5,knit(kp),kf);
 float m=.052; vec2 iv=vec2(uv.x,(uv.y-m)/(1.-2.*m)); float ay=fwidth(su.y),ax=fwidth(su.x)/FR;
 float inY=smoothstep(m-ay,m+ay,uv.y)*smoothstep(1.-m+ay,1.-m-ay,uv.y), inX=smoothstep(-ax,ax,uv.x)*smoothstep(1.+ax,1.-ax,uv.x); bool ok=cell>-.5&&cell<n-.5;
 vec3 cloth=vec3(.955,.94,.925); vec3 img=texture(T,clamp(vec2(iv.x,iv.y),0.,1.)).rgb; vec3 c=mix(cloth,img,ok?inX*inY:0.);
 // running stitches along both selvedges
 float dash=step(.36,fract(su.x*19.)); float st=max(seg(uv.y-m*.5,.0032,ay),seg(uv.y-1.+m*.5,.0032,ay))*dash; c=mix(c,vec3(.93,.52,.42),st*.9);
 if(back) c=mix(cloth,c,.24);
 vec3 Lk=normalize(vec3(.55,.55,.75)); float df=dot(nn,Lk)*.5+.5; float cen=1.-smoothstep(.9,2.2,abs(U)); float lit=mix(.30+.86*df*df,.90+.12*df,cen);
 c*=lit*(1.+(k-.5)*.13*mix(1.4,.75,inX*inY)); vec3 H=normalize(Lk+V); c+=vec3(1.,.95,.88)*pow(max(dot(nn,H),0.),18.)*.05;
 c+=vec3(1.,.86,.78)*pow(1.-max(dot(nn,V),0.),3.)*.10;
 float fog=smoothstep(1.,11.,-W.z); c=mix(c,mix(bgA,bgB,.62)*1.06,fog*.80); o=vec4(c,1.); }`);
    this.B = program(FULL, HEAD + NOISE + `
in vec2 uv; out vec4 o; uniform vec3 bgA,bgB; uniform float t,asp; uniform vec2 ptr;
void main(){ vec2 p=(uv-.5)*vec2(asp,1.); vec3 c=mix(bgA,bgB,smoothstep(.0,1.,uv.y+.18*sin(uv.x*2.+.6)));
 float s=0.; for(int i=0;i<3;i++){ float fi=float(i); float x=p.x*.94+p.y*.34-(-.75+fi*.62)-ptr.x*.02; s+=smoothstep(.17,.09,abs(x))*smoothstep(-.7,.5,p.y+.25); } c+=vec3(1.,.93,.82)*s*.13; // window light on a wall
 c*=1.-.20*exp(-pow((p.y+.03)*4.6,2.))*exp(-pow(p.x*.95,4.)); o=vec4(c,1.); }`);
  }
  enter(from) { this.on = true; if (from === 'back') { this.to = this.pos = this.n - 1; } else if (from === 'fwd') { this.pos = -1.4; this.to = 0; } this.drag = null; }
  leave() { this.on = false; this.clips.forEach(c => c.v?.pause()); }
  get index() { return clamp(Math.round(this.pos), 0, this.n - 1); }
  wheel(d) { const a = this.to; this.to = clamp(this.to + d * .0032, 0, this.n - 1); return a !== this.to; }
  step(d) { const k = clamp(Math.round(this.to) + d, 0, this.n - 1); if (k === Math.round(this.to)) return false; this.to = k; return true; }
  down(p) { this.drag = { x: p.x, to: this.to, m: 0 }; }
  move(p) { if (this.drag) { const d = p.x - this.drag.x; this.drag.m = Math.max(this.drag.m, Math.abs(d)); this.to = clamp(this.drag.to - d * this.halfW / L * 1.15, -.35, this.n - .65); } }
  up(p) { const g = this.drag; this.drag = null; this.idle = 0; if (g && g.m < .02 && this.over) { const u = p.x * this.halfW; if (Math.abs(u) < FRAME / 2) this.app.openFilm(this.clips[this.index].at); else this.step(Math.sign(u)); } }
  update(dt, t, ptr) {
    this.idle = (this.idle || 0) + dt; if (!this.drag && this.idle > .28) this.to = damp(this.to, clamp(Math.round(this.to), 0, this.n - 1), 5, dt);
    const o = this.pos; this.pos = damp(this.pos, this.to, 5.2, dt); this.vel = damp(this.vel, clamp(Math.abs(this.pos - o) / Math.max(dt, .001) * .35), 6, dt); if (Math.abs(this.to - this.wasTo) > .0005) this.idle = 0; this.wasTo = this.to;
    const px = ptr.x * (this.halfW || 2), py = ptr.y * (this.halfH || 1) - (this.lift || 0); this.over = Math.abs(py) < .5; this.bump[0] = damp(this.bump[0], px, 9, dt); this.bump[1] = damp(this.bump[1], py, 9, dt); this.bump[2] = damp(this.bump[2], this.over && !ptr.touch ? .55 + Math.min(.6, Math.hypot(ptr.vx, ptr.vy) * .5) : 0, 4, dt);
    const c = this.index; this.clips.forEach((k, i) => { const near = this.on && Math.abs(i - this.pos) < 1.25; if (near && !k.v) { k.v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, src: `media/clips/${k.id}.mp4` }); } if (k.v) { if (near && k.v.paused) k.v.play().catch(() => { }); if (!near && !k.v.paused) k.v.pause(); if (near && k.v.readyState >= 2 && k.v.currentTime !== k.last) { k.last = k.v.currentTime; upload(k.tex, k.v); } } });
    if (this.on) this.app.setStep(c, clamp(this.pos / (this.n - 1)));
  }
  draw(F, t, ptr) {
    const asp = F.w / F.h, f = .56, port = asp < 1, frac = port ? 1.06 : asp > 2 ? .44 : .515, D = FRAME / frac / (2 * Math.tan(f / 2) * asp); this.halfW = D * Math.tan(f / 2) * asp; this.halfH = D * Math.tan(f / 2); this.lift = this.halfH * (port ? .22 : .13);
    const bgA = [.80, .765, .74], bgB = [.47, .585, .62]; gl.disable(gl.DEPTH_TEST); use(this.B, { bgA, bgB, t, asp, ptr: [ptr.x, ptr.y] }); quad();
    const e = [ptr.x * .22, -this.lift + ptr.y * .12, D], V = { path: this.path, PM: persp(f, asp, .12, 40), eye: e, bump: this.bump, off: this.pos * L, t, vel: this.vel, U0, U1, L, FR: FRAME, n: this.n, bgA, bgB }; gl.enable(gl.DEPTH_TEST);
    const a = Math.floor(this.pos + U0 / L), b = Math.ceil(this.pos + U1 / L); let lo = a; if (a < -1) lo = -1; gl.bindVertexArray(this.M.vao);
    for (let i = lo; i <= Math.min(b, this.n); i++) { const c = this.clips[clamp(i, 0, this.n - 1)]; use(this.P, { ...V, T: c.tex, idx: i }); gl.bindVertexArray(this.M.vao); gl.drawElements(gl.TRIANGLES, this.M.n, this.M.type, 0); } gl.disable(gl.DEPTH_TEST);
  }
}
