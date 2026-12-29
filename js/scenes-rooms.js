import { gl, FULL, HEAD, NOISE, KNIT, program, use, quad, texture, upload, image, mesh, grid, persp, clamp, lerp, ease, damp, cover } from './gl.js';

// ---------- 3. The factory: a still with depth, until the walk-through is plugged in ----------
export class Factory {
  c = [.5, .5]; z = 1; sel = -1; hov = -1; on = 0;
  constructor(app, rooms) {
    this.app = app; this.rooms = rooms; this.T = image('media/tour.webp', { mip: true }); this.D = image('media/tour_depth.png'); this.pow = rooms.map(() => 0); this.dim = rooms.map(() => 0);
    this.Q = new Float32Array(rooms.length * 8); rooms.forEach((r, i) => r.quad.forEach((p, j) => this.Q.set(p, i * 8 + j * 2)));
    this.P = program(FULL, HEAD + NOISE + `
#define N ${rooms.length}
in vec2 uv; out vec4 o; uniform sampler2D T,D; uniform vec2 K,c,ptr; uniform float z,t,asp,glow; uniform vec2 Q[N*4]; uniform float pw[N],dm[N]; uniform vec2 sh;
float room(vec2 p,int k){ float d=1e3; for(int i=0;i<4;i++){ vec2 a=Q[k*4+i],b=Q[k*4+(i+1)%4]; vec2 e=b-a,q=(p-a); float s=(e.x*q.y-e.y*q.x)/length(e*vec2(1.6,1.)); d=min(d,s); } return smoothstep(-.012,.012,d); }
void main(){ vec2 u0=(uv-.5-sh)*K/z+c; vec2 u=u0; for(int i=0;i<7;i++){ float d=texture(D,clamp(u,0.,1.)).r-.5; u=u0-ptr*vec2(.034,.028)*d*1.6/sqrt(z); }
 vec3 a=textureLod(T,u,0.).rgb; if(fwidth(u.x)*3840.>1.2) a=texture(T,u).rgb; vec2 e=max(vec2(0.),abs(u-.5)-vec2(.44,.42)); float edge=exp(-dot(e,e)*38.); vec3 night=vec3(.0,.040,.170);
 float lit=1.,any=0.; for(int k=0;k<N;k++){ float r=room(u,k); any=max(any,r); lit=mix(lit,pw[k]*(1.-.86*dm[k]),r); } float md=0.; for(int k=0;k<N;k++) md=max(md,dm[k]); lit=mix(lit,mix(.25,1.,glow)*(1.-.86*md),1.-any);
 float L=dot(a,vec3(.3,.6,.1)); vec3 dark=vec3(.055,.085,.20)*(.25+L*1.35); a=mix(dark,a,lit); a=mix(night*.30,a,edge); float port=step(asp,1.); a*=mix(mix(mix(.62,.30,md),1.,smoothstep(.02,.46,uv.x)),mix(.30,1.,smoothstep(.10,.52,uv.y)),port); a*=mix(.55,1.,smoothstep(1.,.86,uv.y));
 a+=vec3(1.,.55,.28)*.035*glow*exp(-length((u-vec2(.5,.55))*vec2(1.6,1.))*3.2); o=vec4(a,1.); }`);
  }
  enter() { this.on = 0; this.pow.fill(0); this.select(-1); }
  select(i) { this.sel = i; this.app.roomChanged(i); }
  hover(i) { this.hov = i; }
  down(p) { this.g = { x: p.x, y: p.y, c: [...this.c], m: 0 }; }
  move(p) { if (this.g) { this.g.m = Math.max(this.g.m, Math.hypot(p.x - this.g.x, p.y - this.g.y)); } }
  up() { if (this.g && this.g.m < .02 && this.sel >= 0) this.select(-1); this.g = null; }
  wheel() { return false; }
  key(e) { if (e === 'Escape' && this.sel >= 0) { this.select(-1); return true; } }
  mid(i) { const q = this.rooms[i].quad; return [q.reduce((s, p) => s + p[0], 0) / 4, q.reduce((s, p) => s + p[1], 0) / 4]; }
  update(dt, t) {
    this.on += dt; const port = innerWidth < innerHeight; this.port = port;
    this.pow.forEach((p, i) => { const s = this.on - .7 - i * .26, fl = s > 0 && s < .34 ? (Math.sin(s * 70) > 0 ? .75 : .2) : 1; this.pow[i] = damp(p, s > 0 ? fl : 0, 14, dt); this.dim[i] = damp(this.dim[i], this.sel >= 0 ? +(this.sel !== i) : this.hov >= 0 ? .6 * +(this.hov !== i) : 0, 5, dt); });
    const tc = this.sel >= 0 ? this.mid(this.sel) : port ? [.448, .47] : [.42, .48], tz = this.sel >= 0 ? this.rooms[this.sel].zoom * (port ? .8 : 1) : port ? 1.0 : .93; const k = 2.6;
    this.c[0] = damp(this.c[0], tc[0], k, dt); this.c[1] = damp(this.c[1], tc[1], k, dt); this.z = damp(this.z, tz, k, dt); this.sh ??= [0, 0]; this.sh[0] = damp(this.sh[0], port ? 0 : this.sel >= 0 ? .15 : .10, k, dt); this.sh[1] = damp(this.sh[1], port ? .17 : 0, k, dt);
  }
  k(w, h) { return this.port ? [w / h * (1 / 1.6), 1].map(v => v / (w / h * (1 / 1.6)) * .82) : cover(1.6, 1, w, h); }
  draw(F, t, ptr) { if (!this.T.ready) return; const K = this.K = this.k(F.w, F.h); use(this.P, { T: this.T, D: this.D, K, c: this.c, z: this.z, sh: this.sh, ptr: [ptr.x, ptr.y], t, asp: F.w / F.h, glow: ease(clamp((this.on - .6) / 1.6)), Q: this.Q, pw: new Float32Array(this.pow), dm: new Float32Array(this.dim) }); quad(); }
  screen(i) { const m = this.rooms[i].pin || this.mid(i), K = this.K || [1, 1]; return [(m[0] - this.c[0]) * this.z / K[0] + .5 + this.sh[0], (m[1] - this.c[1]) * this.z / K[1] + .5 + this.sh[1]]; }
}

// ---------- 4. Brands: real cloth on a line. Grab it. ----------
const NX = 22, NY = 28, CW = 1.0, CH = 1.30;
export class Line {
  constructor(app, brands) {
    this.app = app; this.brands = brands; this.bg = image('media/field.jpg'); this.t0 = 0; const [uv, ix] = grid(NX, NY); this.uv = uv; const n = (NX + 1) * (NY + 1);
    this.c = brands.map((b, k) => { const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3); return { b, k, pos, prev: new Float32Array(n * 3), nrm, M: mesh([[uv, 2], [pos, 3, true], [nrm, 3, true]], ix), tex: texture(1, 1, { mip: true }), hov: 0 }; });
    const cs = [], add = (a, b, l, s) => cs.push(a, b, l, s), id = (i, j) => j * (NX + 1) + i, dx = CW / NX, dy = CH / NY; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { if (i < NX) add(id(i, j), id(i + 1, j), dx, 1); if (j < NY) add(id(i, j), id(i, j + 1), dy, 1); if (i < NX && j < NY) { add(id(i, j), id(i + 1, j + 1), Math.hypot(dx, dy), .35); add(id(i + 1, j), id(i, j + 1), Math.hypot(dx, dy), .35); } if (i < NX - 1) add(id(i, j), id(i + 2, j), dx * 2, .14); if (j < NY - 1) add(id(i, j), id(i, j + 2), dy * 2, .14); }
    this.cs = new Float32Array(cs); this.c.forEach(c => c.pins = CUTS[c.b.cut].pin.map(v => Math.round(v * NX))); // rows run bottom to top; top row is j = NY
    this.P = program(HEAD + `in vec2 a; in vec3 p,q; uniform mat4 PM; uniform vec3 eye; out vec2 uv; out vec3 N,W; void main(){ uv=a; N=q; W=p; gl_Position=PM*vec4(p-eye,1.); }`,
      HEAD + NOISE + KNIT + `
in vec2 uv; in vec3 N,W; out vec4 o; uniform sampler2D T; uniform vec3 eye; uniform float hov,t,seed;
float cr(vec2 p){ return fbm(vec2(p.x*6.+seed*9.,p.y*1.7)+fbm(p*3.+seed)*.7)+.12*fbm(p*vec2(17.,9.)+seed); }
void main(){ vec4 tx=texture(T,uv); float al=clamp((tx.a-.5)/max(fwidth(tx.a),.02)+.5,0.,1.); if(al<.02) discard; vec3 V=normalize(eye-W),n=normalize(N); vec3 tn=normalize(cross(vec3(0.,1.,0.),n)),bt=cross(n,tn); float c0=cr(uv); n=normalize(n-(tn*(cr(uv+vec2(.004,0.))-c0)+bt*(cr(uv+vec2(0.,.004))-c0))*8.); bool back=dot(n,V)<0.; if(back) n=-n; vec2 kp=uv*vec2(150.,195.); float fw=max(fwidth(kp.x),fwidth(kp.y)),kf=1.-smoothstep(.25,.8,fw); float k=mix(.5,knit(kp),kf);
 vec3 c=tx.rgb/max(tx.a,.01); c=pow(c,vec3(2.2)); if(back) c=mix(c,vec3(dot(c,vec3(.33))),.25)*.9;
 vec3 S=normalize(vec3(.42,.16,-.88)),F=normalize(vec3(-.55,.62,.62)),R=normalize(vec3(.8,.2,.5));
 float tr=pow(max(dot(-n,S),0.),1.3); vec3 L=vec3(.92,.88,.98)*(.34+.86*pow(max(dot(n,F),0.),1.1))+vec3(1.,.78,.64)*.50*max(dot(n,R),0.);
 vec3 col=c*L*(1.+(k-.5)*.30); col+=pow(c,vec3(1.25))*vec3(1.0,.72,.58)*tr*(.42+.25*k); 
 float rim=pow(1.-max(dot(n,V),0.),2.6); col+=vec3(1.,.62,.45)*rim*.34*smoothstep(-.4,.6,n.x);
 col*=1.+.10*hov; o=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),al); }`, ['a', 'p', 'q']);
    this.R = program(HEAD + `in vec3 a; uniform mat4 PM; uniform vec3 eye; out vec3 w; void main(){ w=a; gl_Position=PM*vec4(a-eye,1.); }`, HEAD + `in vec3 w; out vec4 o; uniform vec3 col; void main(){ o=vec4(col*(.8+.3*sin((w.x*3.+w.y)*120.)*.4),1.); }`);
    this.B = program(FULL, HEAD + NOISE + `in vec2 uv; out vec4 o; uniform sampler2D T; uniform vec2 K,ptr; uniform float t; void main(){ vec2 q=(uv-.5)/1.06-ptr*vec2(.012,.008); vec3 a=texture(T,q*K+.5).rgb; a=mix(a,a*a*(3.-2.*a),.25)*1.10; a*=mix(1.,.72,smoothstep(.30,.0,uv.y)); a+=vec3(.05,.02,.035)*smoothstep(.45,.0,uv.y); o=vec4(a,1.); }`);
    this.rope = mesh([[new Float32Array(3 * 2 * 64 * 6), 3, true]]); this.peg = mesh([[new Float32Array(3 * 36 * 24), 3, true]]);
  }
  paint(font) { this.c.forEach(c => upload(c.tex, swatch(c.b, font), true)); }
  layout(port) {
    this.port = port; const n = this.c.length, per = port ? 2 : n, rows = Math.ceil(n / per), gx = CW * .97, gy = CH * 1.16; this.rows = rows; this.W = per * gx; this.H = rows * gy; this.per = per; this.gx = gx; this.gy = gy;
    this.c.forEach((c, i) => { const r = i / per | 0, m = Math.min(per, n - r * per), k = i % per; c.x = (k - (m - 1) / 2) * gx; c.row = r; c.y = (rows / 2 - r) * gy - .10; for (let j = 0; j <= NY; j++) for (let q = 0; q <= NX; q++) { const a = (j * (NX + 1) + q) * 3; c.pos[a] = c.prev[a] = c.x + (q / NX - .5) * CW; c.pos[a + 1] = c.prev[a + 1] = this.ropeY(c.pos[a], r) - (NY - j) / NY * CH; c.pos[a + 2] = c.prev[a + 2] = Math.sin(q * 1.3 + i) * .012; } });
  }
  ropeY(x, r) { const h = this.W / 2 + .3; return (this.rows / 2 - r) * this.gy - .10 - .16 * (1 - (x / h) ** 2) * (this.port ? .5 : 1) + (this.port ? 0 : .04); }
  enter() { this.t0 = 0; this.kick = 1; } leave() { this.g = null; }
  ray(p) { return [p.x * this.halfW, p.y * this.halfH + this.lift]; }
  pick(p) { const [x, y] = this.ray(p); let best = null, bd = .10 ** 2; for (const c of this.c) for (let a = 0; a < c.pos.length; a += 3) { const s = 1 - c.pos[a + 2] / this.D, d = (c.pos[a] / s - x) ** 2 + ((c.pos[a + 1] - this.lift) / s + this.lift - y) ** 2; if (d < bd) { bd = d; best = { c, a }; } } return best; }
  down(p) { const h = this.pick(p); if (h) this.g = { ...h, x0: p.x, y0: p.y, m: 0, z: h.c.pos[h.a + 2] }; }
  move(p) { this.over = this.g || this.pick(p); if (this.g) this.g.m = Math.max(this.g.m, Math.hypot(p.x - this.g.x0, p.y - this.g.y0)); }
  up() { const g = this.g; this.g = null; if (g && g.m < .012) this.app.brandChanged(g.c.k); }
  update(dt, t, ptr) {
    if (!this.W || this.port !== innerWidth < innerHeight) this.layout(innerWidth < innerHeight); this.t0 += dt; const h = 1 / 120, steps = Math.min(4, Math.max(1, Math.round(dt / h))), [mx, my] = this.halfW ? this.ray(ptr) : [9, 9], cs = this.cs, R = NX + 1;
    for (const c of this.c) {
      const p = c.pos, o = c.prev; c.hov = damp(c.hov, +(this.over?.c === c || this.app.brand === c.k), 6, dt);
      for (let s = 0; s < steps; s++) {
        const T = t + s * h, gust = .55 + .45 * Math.sin(T * .7 + c.x * 1.1) + .8 * Math.max(0, Math.sin(T * .23 + c.x * .4)) ** 3 + (this.t0 < 1.4 ? 5 * (1 - this.t0 / 1.4) : 0);
        for (let a = 0; a < p.length; a += 3) {
          const x = p[a], y = p[a + 1], z = p[a + 2], w = Math.sin(x * 3.1 - T * 2.1 + y * 1.3) + .6 * Math.sin(y * 5 + T * 3.3 + x * 2); let fx = -.12 * gust, fy = -3.0, fz = (.34 * w + .10) * gust;
          const dx = x - mx, dy = y - my, d = dx * dx + dy * dy; if (d < .16 && !ptr.touch) { const g = Math.exp(-d * 22); fx += ptr.vx * 9 * g; fy += ptr.vy * 6 * g; fz -= (Math.hypot(ptr.vx, ptr.vy) * 7 + .35) * g; }
          const v = .988; p[a] = x + (x - o[a]) * v + fx * h * h; p[a + 1] = y + (y - o[a + 1]) * v + fy * h * h; p[a + 2] = z + (z - o[a + 2]) * v + fz * h * h; o[a] = x; o[a + 1] = y; o[a + 2] = z;
        }
        const g = this.g?.c === c ? this.g : null; for (let it = 0; it < 7; it++) {
          for (let k = 0; k < cs.length; k += 4) { const a = cs[k] * 3, b = cs[k + 1] * 3, dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9, e = (l - cs[k + 2]) / l * .5 * cs[k + 3]; p[a] += dx * e; p[a + 1] += dy * e; p[a + 2] += dz * e; p[b] -= dx * e; p[b + 1] -= dy * e; p[b + 2] -= dz * e; }
          for (const q of c.pins) for (const w of [-1, 0, 1]) { const a = (NY * R + q + w) * 3, x = c.x + ((q + w) / NX - .5) * CW * .985; p[a] = x; p[a + 1] = this.ropeY(x, c.row); p[a + 2] = 0; }
          if (g) { const s = 1 - .28 / this.D, a = g.a, tx = mx * s, ty = (my - this.lift) * s + this.lift; const px = c.x, py = this.ropeY(c.x, c.row), dd = Math.hypot(tx - px, ty - py), lim = CH * 1.12, f = dd > lim ? lim / dd : 1; p[a] = lerp(p[a], px + (tx - px) * f, .5); p[a + 1] = lerp(p[a + 1], py + (ty - py) * f, .5); p[a + 2] = lerp(p[a + 2], .28, .3); }
        }
      }
      const n = c.nrm; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const l = (j * R + Math.max(0, i - 1)) * 3, r = (j * R + Math.min(NX, i + 1)) * 3, d = (Math.max(0, j - 1) * R + i) * 3, u = (Math.min(NY, j + 1) * R + i) * 3, ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[u] - p[d], by = p[u + 1] - p[d + 1], bz = p[u + 2] - p[d + 2], q = (j * R + i) * 3; n[q] = ay * bz - az * by; n[q + 1] = az * bx - ax * bz; n[q + 2] = ax * by - ay * bx; }
      gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, c.M.bufs[1]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, p); gl.bindBuffer(gl.ARRAY_BUFFER, c.M.bufs[2]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, n);
    }
  }
  draw(F, t, ptr) {
    const asp = F.w / F.h, f = .5, tn = Math.tan(f / 2), port = asp < 1, D = this.D = Math.max(this.W / (2 * tn * asp) * (port ? 1.0 : 1.03), this.H / (2 * tn) / (port ? .64 : .74)); this.halfW = D * tn * asp; this.halfH = D * tn; this.lift = port ? -this.halfH * .235 : -this.halfH * .02;
    gl.disable(gl.DEPTH_TEST); use(this.B, { T: this.bg, K: cover(this.bg.w, this.bg.h, F.w, F.h), ptr: [ptr.x, ptr.y], t }); quad(); gl.enable(gl.DEPTH_TEST);
    const V = { PM: persp(f, asp, .1, 30), eye: [ptr.x * .06, this.lift + ptr.y * .04, D], t };
    const rv = []; for (let r = 0; r < this.rows; r++) for (let i = 0; i < 64; i++) { const X = this.W * (port ? .8 : 1.25), x0 = -X + i / 64 * 2 * X, x1 = -X + (i + 1) / 64 * 2 * X, y0 = this.ropeY(x0, r), y1 = this.ropeY(x1, r), w = .006; rv.push(x0, y0 - w, 0, x1, y1 - w, 0, x0, y0 + w, 0, x1, y1 - w, 0, x1, y1 + w, 0, x0, y0 + w, 0); }
    use(this.R, { ...V, col: [.86, .74, .66] }); gl.bindVertexArray(this.rope.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.rope.bufs[0]); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rv), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, rv.length / 3);
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); for (const c of this.c) { use(this.P, { ...V, T: c.tex, hov: c.hov, seed: c.b.seed }); gl.bindVertexArray(c.M.vao); gl.drawElements(gl.TRIANGLES, c.M.n, c.M.type, 0); } gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    const pv = []; for (const c of this.c) for (const q of c.pins) { const x = c.x + (q / NX - .5) * CW, y = this.ropeY(x, c.row), w = .012, a = y + .035, b = y - .055, z = .02; pv.push(x - w, b, z, x + w, b, z, x - w * .75, a, z, x + w, b, z, x + w * .75, a, z, x - w * .75, a, z); }
    use(this.R, { ...V, col: [.80, .58, .40] }); gl.bindVertexArray(this.peg.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.peg.bufs[0]); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pv), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, pv.length / 3); gl.disable(gl.DEPTH_TEST);
  }
}

// Garment cuts. Each is the right half, from the neck to the middle of the hem, in a 1000 x 1300 sheet.
const CUTS = {
  bodysuit: { pin: [.33, .67], neck: [118, 104], half: p => { p.moveTo(500, 118); p.bezierCurveTo(560, 118, 596, 74, 604, 8); p.lineTo(690, 18); p.bezierCurveTo(800, 60, 880, 170, 930, 318); p.bezierCurveTo(880, 372, 826, 396, 770, 408); p.bezierCurveTo(756, 372, 742, 340, 730, 318); p.bezierCurveTo(742, 520, 752, 700, 758, 880); p.bezierCurveTo(700, 960, 610, 1010, 590, 1190); p.lineTo(500, 1196); }, seams: ['M724 60C712 150 712 240 730 318', 'M912 296C866 344 818 368 762 382'], snaps: [[455, 1168], [500, 1170], [545, 1168]], label: [500, 560] },
  romper: { pin: [.34, .66], neck: [122, 110], half: p => { p.moveTo(500, 122); p.bezierCurveTo(566, 122, 602, 76, 610, 8); p.lineTo(690, 20); p.bezierCurveTo(800, 90, 880, 380, 912, 690); p.bezierCurveTo(880, 716, 830, 726, 790, 716); p.bezierCurveTo(772, 560, 752, 440, 728, 352); p.bezierCurveTo(748, 560, 790, 760, 800, 960); p.bezierCurveTo(806, 1080, 784, 1180, 742, 1270); p.bezierCurveTo(690, 1286, 620, 1286, 574, 1270); p.bezierCurveTo(560, 1180, 540, 1060, 500, 1010); }, seams: ['M726 70C712 170 712 260 728 352', 'M900 640C870 668 826 676 786 668', 'M752 1226C700 1242 620 1242 572 1228', 'M500 122L500 640'], snaps: [[500, 200], [500, 320], [500, 440]], label: [500, 760] },
  dress: { pin: [.35, .65], neck: [112, 98], half: p => { p.moveTo(500, 112); p.bezierCurveTo(560, 112, 590, 70, 598, 8); p.lineTo(672, 16); p.bezierCurveTo(780, 30, 850, 110, 850, 214); p.bezierCurveTo(822, 270, 770, 292, 722, 292); p.lineTo(700, 420); p.bezierCurveTo(770, 660, 860, 900, 930, 1130); p.bezierCurveTo(800, 1196, 640, 1212, 500, 1212); }, seams: ['M700 50C690 140 700 230 722 292', 'M836 190C808 240 764 262 716 264', 'M500 424C570 430 640 430 700 420', 'M912 1084C790 1146 640 1162 500 1162'], gather: 424, snaps: [], label: [500, 720] },
  dungarees: { pin: [.36, .64], straps: true, half: p => { p.moveTo(500, 262); p.lineTo(612, 262); p.lineTo(598, 8); p.lineTo(668, 8); p.lineTo(690, 262); p.bezierCurveTo(716, 400, 750, 470, 806, 520); p.bezierCurveTo(822, 760, 846, 1000, 850, 1240); p.bezierCurveTo(780, 1262, 640, 1262, 566, 1246); p.bezierCurveTo(556, 1080, 540, 930, 500, 830); }, seams: ['M500 540C600 546 720 540 806 520', 'M848 1180C780 1200 640 1200 562 1188', 'M500 300L690 300'], pocket: [500, 330, 170, 150], snaps: [[640, 286], [360, 286]], label: [500, 690] },
  kimono: { pin: [.30, .70], neck: [230, 96], half: p => { p.moveTo(500, 250); p.lineTo(604, 8); p.lineTo(720, 18); p.bezierCurveTo(850, 60, 930, 160, 984, 300); p.bezierCurveTo(976, 400, 930, 480, 880, 526); p.bezierCurveTo(840, 460, 790, 410, 744, 380); p.bezierCurveTo(752, 600, 768, 820, 776, 1030); p.bezierCurveTo(690, 1064, 590, 1072, 500, 1072); }, seams: ['M738 60C726 170 728 280 744 380', 'M966 262C956 360 912 436 862 480', 'M766 976C690 1010 590 1020 500 1020'], wrap: true, snaps: [], label: [500, 800] },
};
function swatch(b, font) {
  const W = 1000, H = 1300, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), K = CUTS[b.cut]; let s = b.seed * 9301 + 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, F = new DOMMatrix([-1, 0, 0, 1, W, 0]);
  const half = new Path2D(); K.half(half); const shut = new Path2D(half); shut.lineTo(498, 1000); shut.lineTo(498, 300); shut.closePath(); const edge = new Path2D(half); edge.addPath(half, F);
  g.save(); g.fillStyle = b.base; g.fillRect(0, 0, W, H);
  const at = (nx, ny, f) => { for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { g.save(); g.translate((i + (j % 2 ? .5 : 0) + (R() - .5) * .22) * W / nx, (j + (R() - .5) * .22) * H / ny); g.rotate((R() - .5) * 1.1); f(R()); g.restore(); } }, dot = (x, y, r, y2 = r) => { g.beginPath(); g.ellipse(x, y, r, y2, 0, 0, 7); g.fill(); };
  const P = {
    daisy: () => at(12, 16, r => { if (r > .72) { g.strokeStyle = b.ink2; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 13); g.quadraticCurveTo(3, 0, 0, -12); g.stroke(); g.fillStyle = b.ink2; dot(6, 1, 6, 3); dot(-5, 6, 5, 2.8); return; } const k = 9 + r * 6; g.fillStyle = b.ink; for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * 1.2566); dot(0, -k * .78, k * .42, k * .60); g.restore(); } g.fillStyle = b.ink2; dot(0, 0, k * .26); }),
    star: () => at(10, 13, r => { g.fillStyle = r > .86 ? b.ink2 : b.ink; const k = r > .86 ? 22 : 5 + r * 9; if (r > .86) { dot(0, 0, k); g.fillStyle = b.base; dot(9, -6, k * .86); return; } g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283, q = i % 2 ? k * .52 : k; g[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, -Math.cos(a) * q); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = g.fillStyle; g.stroke(); g.fill(); }),
    gingham: () => { g.fillStyle = b.ink; g.globalAlpha = .5; for (let i = 6; i < W; i += 44) g.fillRect(i, 0, 22, H); for (let j = 0; j < H; j += 44) g.fillRect(0, j, W, 22); g.globalAlpha = 1; },
    cloud: () => at(8, 13, r => { g.fillStyle = b.ink; const k = 13 + r * 9; dot(-k, 4, k * .8, k * .62); dot(0, -k * .3, k * .95, k * .85); dot(k, 2, k * .85, k * .66); g.fillRect(-k * 1.4, 2, k * 2.8, k * .6); if (r > .55) { g.fillStyle = b.ink2; for (let i = -1; i < 2; i++) dot(i * k * .8, k * 1.4, 2.5, 5); } }),
    stripe: () => { g.fillStyle = b.ink; for (let j = 14; j < H; j += 46) g.fillRect(0, j, W, 13); },
  }; P[b.print]();
  // body: soft shade towards the edges, gathers, pockets, wrap
  g.save(); g.shadowColor = 'rgba(70,25,50,.62)'; g.shadowBlur = 90; g.lineWidth = 6; g.strokeStyle = 'rgba(70,25,50,.10)'; g.stroke(edge); g.shadowBlur = 34; g.stroke(edge); g.restore();
  if (K.gather) for (let i = 0; i < 46; i++) { const x = 305 + i * 8.7, l = 70 + R() * 190, a = g.createLinearGradient(0, K.gather, 0, K.gather + l); a.addColorStop(0, 'rgba(70,25,50,.34)'); a.addColorStop(1, 'rgba(70,25,50,0)'); g.fillStyle = a; g.beginPath(); g.moveTo(x, K.gather); g.lineTo(x + 5, K.gather); g.lineTo(x + (x - 500) * .3 + 10, K.gather + l); g.lineTo(x + (x - 500) * .3 - 6, K.gather + l); g.fill(); }
  if (K.pocket) { const [x, y, w, h] = K.pocket; g.save(); g.shadowColor = 'rgba(60,20,40,.5)'; g.shadowBlur = 14; g.shadowOffsetY = 5; g.fillStyle = b.base; g.beginPath(); g.roundRect(x - w / 2, y, w, h, [4, 4, 34, 34]); g.fill(); g.restore(); g.save(); g.clip(); P[b.print](); g.restore(); }
  if (K.wrap) { g.save(); g.shadowColor = 'rgba(60,20,40,.55)'; g.shadowBlur = 20; g.shadowOffsetX = -4; g.strokeStyle = b.trim; g.lineWidth = 24; g.beginPath(); g.moveTo(612, 0); g.bezierCurveTo(570, 190, 420, 420, 252, 560); g.stroke(); g.restore(); g.strokeStyle = 'rgba(80,30,50,.30)'; g.lineWidth = 3; g.beginPath(); g.moveTo(388, 0); g.bezierCurveTo(410, 130, 450, 210, 510, 280); g.stroke(); }
  g.restore();
  // ribbing round the neck, hems and seams
  const st = (d, w, col, dash) => { g.setLineDash(dash || []); g.lineWidth = w; g.strokeStyle = col; g.stroke(d); }; g.lineCap = 'butt'; 
  for (const d of K.seams) { const a = new Path2D(d), S = new Path2D(a); S.addPath(a, F); g.save(); st(S, 5, 'rgba(80,30,50,.26)'); g.translate(0, 9); st(S, 2.6, b.stitch, [9, 6]); g.restore(); } g.setLineDash([]);
  const M = document.createElement('canvas'); M.width = W; M.height = H; const m = M.getContext('2d'); m.fill(shut); m.setTransform(F); m.fill(shut); m.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(M, 0, 0); g.globalCompositeOperation = 'destination-over';
  if (K.neck) { g.fillStyle = b.base; g.beginPath(); g.moveTo(396, 6); g.quadraticCurveTo(500, 46, 604, 6); g.lineTo(596, 80); g.quadraticCurveTo(500, K.neck[0] + 60, 404, 80); g.fillStyle = 'rgba(50,20,40,.34)'; g.fill(); g.fillStyle = b.base; g.fill(); }
  g.globalCompositeOperation = 'source-over';
  if (K.neck && !K.wrap) { const n = new Path2D(); n.moveTo(500, K.neck[0]); n.bezierCurveTo(562, K.neck[0], 598, 74, 606, 6); const N = new Path2D(n); N.addPath(n, F); st(N, 24, b.trim); st(N, 24, 'rgba(80,30,50,.14)', [2.5, 4.5]); }
  for (const [x, y] of K.snaps) { g.save(); g.shadowColor = 'rgba(50,20,40,.6)'; g.shadowBlur = 7; g.shadowOffsetY = 3; g.fillStyle = '#fdf8f2'; dot(x, y, 15); g.restore(); g.strokeStyle = 'rgba(120,90,100,.45)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 10, 0, 7); g.stroke(); g.fillStyle = 'rgba(90,60,80,.6)'; for (const [q, r] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) dot(x + q, y + r, 1.8); }
  if (K.wrap) { g.fillStyle = b.trim; g.save(); g.translate(250, 566); for (const a of [-.9, .5]) { g.save(); g.rotate(a); g.beginPath(); g.roundRect(-8, 0, 16, 120, 8); g.fill(); g.restore(); } g.restore(); }
  const lw = 340, lh = 116, x = K.label[0] - lw / 2, y = K.label[1]; g.save(); g.shadowColor = 'rgba(50,20,40,.5)'; g.shadowBlur = 12; g.shadowOffsetY = 5; g.fillStyle = '#fbf7f4'; g.fillRect(x, y, lw, lh); g.restore(); g.fillStyle = 'rgba(120,100,120,.09)'; for (let i = 0; i < lh; i += 4) g.fillRect(x, y + i, lw, 1.6);
  g.fillStyle = '#2a1c33'; g.textAlign = 'center'; g.textBaseline = 'middle'; let z = 48; do g.font = `560 ${z}px ${font}`; while (g.measureText(b.name).width > lw - 56 && z-- > 14); g.fillText(b.name, K.label[0], y + lh / 2 + 2); g.strokeStyle = '#cdbfc6'; g.lineWidth = 3; g.setLineDash([7, 5]); for (const q of [x + 10, x + lw - 10]) { g.beginPath(); g.moveTo(q, y + 5); g.lineTo(q, y + lh - 5); g.stroke(); } return c;
}
