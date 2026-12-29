import { gl, HEAD, program, use, image, mesh, clamp, damp } from './gl.js';
// Cotton that drifts, bursts out of the boll, sweeps across every change of page, and moves away from the hand.
export class Tufts {
  constructor(small) {
    this.max = small ? 150 : 320; this.a = []; this.want = 0; this.tex = image('media/tufts.webp', { mip: true, premul: true });
    this.d0 = new Float32Array(this.max * 4); this.d1 = new Float32Array(this.max * 4);
    this.M = mesh([[new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2], [this.d0, 4, true, 1], [this.d1, 4, true, 1]]);
    this.P = program(HEAD + `
in vec2 a; in vec4 p,q; uniform float asp; out vec2 uv; out float bl,al,z; out vec2 n;
void main(){ float c=cos(q.x),s=sin(q.x); vec2 r=mat2(c,s,-s,c)*a*p.w; vec2 x=(p.xy+r)/p.z; gl_Position=vec4(x.x/asp,x.y,0.,1.); float v=q.y; uv=(vec2(mod(v,3.),floor(v/3.))+a*.5+.5)/3.; n=mat2(c,s,-s,c)*a; bl=q.z; al=q.w; z=p.z; }`,
      HEAD + `
in vec2 uv,n; in float bl,al,z; out vec4 o; uniform sampler2D T; uniform vec3 sun,sky;
void main(){ vec4 c=textureLod(T,uv,bl); if(bl<.6) c=texture(T,uv); float l=clamp(.5+.5*dot(n,normalize(vec2(.45,-.35)))*1.2,0.,1.); vec3 t=mix(mix(sky,sun,l),vec3(1.,.98,.965),.60); c.rgb*=t*1.18; float far=smoothstep(3.,9.,z); c.rgb=mix(c.rgb,c.a*mix(sky,sun,.5)*.8,far*.6); o=c*al; }`, ['a', 'p', 'q']);
  }
  add(o) { if (this.a.length < this.max) this.a.push(Object.assign({ x: 0, y: 0, z: 3, vx: 0, vy: 0, vz: 0, r: Math.random() * 6.3, w: (Math.random() - .5) * .8, s: .1 + Math.random() ** 2 * .16, k: Math.random() * 9 | 0, al: 0, life: 1e9, amb: false, ph: Math.random() * 6.3 }, o)); }
  ambient(asp, any) { const z = (this.near || 1) + Math.random() ** 1.1 * 5.4; this.add({ z, x: (Math.random() * 2.4 - 1.2) * asp * z, y: (any ? Math.random() * 2.4 - 1.2 : -1.25) * z, vy: .06 + Math.random() * .16, vx: -.05 - Math.random() * .12, amb: true }); }
  gust(dir, n = 90) { for (let i = 0; i < n; i++) { const z = .55 + Math.random() * 3.2; this.add({ z, x: -dir * (1.5 + Math.random() * 2.6) * this.asp * z, y: (Math.random() * 2.2 - 1.1) * z, vx: dir * (3.4 + Math.random() * 3.4) * z * .75, vy: (Math.random() - .4) * .8, w: (Math.random() - .5) * 6, al: 1, life: 2.2, gust: true, s: .12 + Math.random() * .22 }); } }
  burst(n = 170) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = .5 + Math.random() * 3.6; this.add({ z: 2.6 + Math.random() * 2, x: Math.cos(a) * .3, y: Math.sin(a) * .3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: -1.2 - Math.random() * 1.6, w: (Math.random() - .5) * 5, life: 3.2 + Math.random() * 2, al: 1, gust: true, s: .14 + Math.random() * .26 }); } }
  puff(x, y) { for (const f of this.a) { const dx = f.x / f.z / this.asp - x, dy = f.y / f.z - y, r = Math.hypot(dx * this.asp, dy) + .05, k = 1.5 / (r * 3 + .4) * Math.exp(-r * 1.1) * f.z; f.vx += dx * this.asp / r * k; f.vy += dy / r * k; f.w += (Math.random() - .5) * 6; } }
  update(dt, t, ptr, asp) {
    this.asp = asp; let amb = 0; for (const f of this.a) if (f.amb) amb++; if (amb < this.want) this.ambient(asp, amb < this.want * .8);
    let over = amb - this.want; const sp = Math.min(1.5, Math.hypot(ptr.vx, ptr.vy));
    for (const f of this.a) {
      if (f.amb && over > 0) { f.amb = false; f.life = .5 + Math.random() * .8; over--; }
      const dx = f.x / f.z - ptr.x * asp, dy = f.y / f.z - ptr.y, d2 = dx * dx + dy * dy, g = Math.exp(-d2 * 14) * f.z; if (!f.gust || f.life < 1.5) { f.vx += (ptr.vx * asp * 3.2 + dx * 5 * (.25 + sp)) * g * dt; f.vy += (ptr.vy * 3.2 + dy * 5 * (.25 + sp)) * g * dt; f.w += (ptr.vx - ptr.vy) * g * dt * 3; }
      const dr = Math.exp(-dt * (f.gust ? .7 : 1.5)); if (f.amb) { f.vx = (f.vx + .10) * dr - .10; f.vy = (f.vy - .11) * dr + .11; f.x += Math.sin(t * .6 + f.ph) * .05 * dt; } else { f.vx *= dr; f.vy *= dr; } f.vz *= dr; f.w = f.w * Math.exp(-dt * .7) + Math.sin(f.ph) * .08 * dt;
      f.x += f.vx * dt; f.y += f.vy * dt; f.z = Math.max(.32, f.z + f.vz * dt); f.r += f.w * dt; f.life -= dt; f.al = damp(f.al, f.life < .5 ? 0 : 1, f.gust ? 6 : 1.6, dt); if (f.amb && (f.y / f.z > 1.35 || Math.abs(f.x / f.z) > 1.5 * asp || f.y / f.z < -1.6)) f.life = 0;
    }
    this.a = this.a.filter(f => f.life > 0).sort((a, b) => b.z - a.z);
  }
  draw(asp, sun, sky) {
    const n = this.a.length; if (!n || !this.tex.ready) return; let i = 0; for (const f of this.a) { const blur = clamp(Math.abs(1 / f.z - 1 / 2.4) * 5.2, 0, 5.5); this.d0.set([f.x, f.y, f.z, f.s * 1.5], i * 4); this.d1.set([f.r, f.k, blur, f.al * clamp((f.z - .3) * 3)], i * 4); i++; }
    gl.bindVertexArray(this.M.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.M.bufs[1]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.d0.subarray(0, n * 4)); gl.bindBuffer(gl.ARRAY_BUFFER, this.M.bufs[2]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.d1.subarray(0, n * 4));
    use(this.P, { T: this.tex, asp, sun, sky }); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(this.M.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.disable(gl.BLEND);
  }
}
