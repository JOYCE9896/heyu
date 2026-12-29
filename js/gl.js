// Small WebGL2 helpers. No libraries.
export let gl;
export const FULL = `#version 300 es
in vec2 a; out vec2 uv; void main(){ uv=a*.5+.5; gl_Position=vec4(a,0.,1.); }`;
export const HEAD = `#version 300 es
precision highp float; precision highp int;
`;
export const NOISE = `
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; mat2 m=mat2(1.6,1.2,-1.2,1.6); for(int i=0;i<5;i++){ s+=a*vn(p); p=m*p+3.1; a*=.5; } return s; }
`;
export const KNIT = `
// jersey stitch relief: columns of small v shapes
float knit(vec2 p){ float x=fract(p.x)*2.-1.; float ax=abs(x); float y=fract(p.y+ax*.55); float leg=1.-smoothstep(.0,.62,abs(ax-.48)); return leg*(.55+.45*sin(y*6.2832)); }
`;
export function init(canvas) {
  gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_float_linear');
  init.aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const b = gl.createBuffer(); init.quad = gl.createVertexArray(); gl.bindVertexArray(init.quad); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  return gl;
}
export function program(vs, fs, attrs = ['a']) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o), s.split('\n').slice(0, 6).join('\n')); gl.attachShader(p, o); }
  attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = [gl.getUniformLocation(p, a.name), a.type]; }
  return { p, u };
}
export function use(P, vals) {
  gl.useProgram(P.p); let unit = 0;
  for (const k in vals) {
    const e = P.u[k]; if (!e) continue; const [l, t] = e, v = vals[k];
    if (t === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.t || v); gl.uniform1i(l, unit++); }
    else if (t === gl.FLOAT) typeof v === 'number' ? gl.uniform1f(l, v) : gl.uniform1fv(l, v);
    else if (t === gl.INT || t === gl.BOOL) gl.uniform1i(l, v);
    else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v); else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v); else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, v);
    else if (t === gl.FLOAT_MAT4) gl.uniformMatrix4fv(l, false, v);
  }
}
export function quad() { gl.bindVertexArray(init.quad); gl.drawArrays(gl.TRIANGLES, 0, 3); }
export function texture(w = 1, h = 1, o = {}) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, o.fmt || gl.RGBA8, w, h, 0, gl.RGBA, o.type || gl.UNSIGNED_BYTE, o.data || null);
  const f = o.near ? gl.NEAREST : gl.LINEAR; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (o.mip && init.aniso) gl.texParameterf(gl.TEXTURE_2D, init.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  return { t, w, h, mip: o.mip, ready: false };
}
export function upload(T, src, premul = false) {
  gl.bindTexture(gl.TEXTURE_2D, T.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premul);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  T.w = src.videoWidth || src.naturalWidth || src.width; T.h = src.videoHeight || src.naturalHeight || src.height; if (T.mip) gl.generateMipmap(gl.TEXTURE_2D); T.ready = true;
}
export function image(url, o = {}) {
  const T = texture(1, 1, { mip: o.mip }); T.load = new Promise(r => { const i = new Image(); i.onload = () => { upload(T, i, o.premul); r(T); }; i.onerror = () => r(T); i.src = url; }); return T;
}
export function target(w, h, ms = 0) {
  const F = { w, h, tex: texture(w, h), fb: gl.createFramebuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, F.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, F.tex.t, 0);
  if (ms) {
    F.ms = gl.createFramebuffer(); F.rc = gl.createRenderbuffer(); F.rd = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, F.ms);
    gl.bindRenderbuffer(gl.RENDERBUFFER, F.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, F.rc);
    gl.bindRenderbuffer(gl.RENDERBUFFER, F.rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, F.rd);
  }
  return F;
}
export function free(F) { if (!F) return; gl.deleteTexture(F.tex.t); gl.deleteFramebuffer(F.fb); if (F.ms) { gl.deleteFramebuffer(F.ms); gl.deleteRenderbuffer(F.rc); gl.deleteRenderbuffer(F.rd); } }
export function begin(F) { gl.bindFramebuffer(gl.FRAMEBUFFER, F.ms || F.fb); gl.viewport(0, 0, F.w, F.h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
export function end(F) { if (F.ms) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, F.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, F.fb); gl.blitFramebuffer(0, 0, F.w, F.h, 0, 0, F.w, F.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); } }
export function mesh(arrays, index) {
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const bufs = arrays.map(([d, n, dyn, div], i) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); if (div) gl.vertexAttribDivisor(i, div); return b; });
  let n = 0; if (index) { const b = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW); n = index.length; } gl.bindVertexArray(null);
  return { vao, bufs, n, type: index instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT };
}
export function grid(nx, ny) { const a = new Float32Array((nx + 1) * (ny + 1) * 2), ix = new Uint32Array(nx * ny * 6); let k = 0; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { a[k++] = i / nx; a[k++] = j / ny; } k = 0; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = j * (nx + 1) + i; ix[k++] = p; ix[k++] = p + 1; ix[k++] = p + nx + 1; ix[k++] = p + 1; ix[k++] = p + nx + 2; ix[k++] = p + nx + 1; } return [a, ix]; }
export const persp = (f, asp, n, r) => { const t = 1 / Math.tan(f / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]); };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
// how much of a texture shows when it covers the view: uv = (p-.5)*k+.5
export const cover = (tw, th, vw, vh) => { const t = tw / th, v = vw / vh; return t > v ? [v / t, 1] : [1, t / v]; };
