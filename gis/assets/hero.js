/* The 3D map of Bangladesh and its question bar. Plain WebGL2, no libraries. */
(() => {
const N = window.NATION, $ = (s, r = document) => r.querySelector(s);
const bin = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
const n = N.n, idx = new Uint32Array(bin(N.idx)), pop = new Uint32Array(bin(N.pop)), elv = Float32Array.from(new Uint16Array(bin(N.el)), v => v / 10), lc = new Uint8Array(bin(N.lc)), did = new Uint8Array(bin(N.did));
const lon = new Float32Array(n), lat = new Float32Array(n), area = new Float32Array(n), at = new Int32Array(N.w * N.h).fill(-1);
let total = 0;
for (let i = 0; i < n; i++) { const r = idx[i] / N.w | 0, c = idx[i] % N.w; lon[i] = N.west + (c + .5) * N.d; lat[i] = N.north - (r + .5) * N.d; area[i] = (N.d * 111.32) ** 2 * Math.cos(lat[i] * Math.PI / 180); at[idx[i]] = i; total += pop[i]; }
const COVER = ['Trees', 'Cropland', 'Built-up land', 'Water', 'Mangrove forest', 'Other land'];
const KX = 111.32 * Math.cos(23.7 * Math.PI / 180) / 100, KY = 1.1132, LON0 = 90.33, LAT0 = 23.75;
const X = l => (l - LON0) * KX, Z = l => (LAT0 - l) * KY;
window.GEO = { N, n, idx, pop, elv, lc, did, lon, lat, area, at, total, COVER, bin };

const fmt = v => v >= 1e6 ? (v / 1e6).toFixed(v >= 1e8 ? 0 : 1) + ' million' : v >= 1e4 ? Math.round(v / 1e3) * 1e3 >= 1e6 ? '1 million' : (Math.round(v / 1e3) * 1e3).toLocaleString('en') : Math.round(v / 100) * 100 ? (Math.round(v / 100) * 100).toLocaleString('en') : 'almost none';
window.GEO.fmt = fmt;

/* ---------- questions ---------- */
const NAMES = N.names.map(s => s.toLowerCase());
const ALIAS = { "coxs bazar": "cox's bazar", 'chittagong': 'chattogram', 'jessore': 'jashore', 'barisal': 'barishal', 'bogra': 'bogura', 'comilla': 'cumilla', 'jhalakathi': 'jhalokati' };
const findPlace = q => { for (const a in ALIAS) if (q.includes(a)) return NAMES.indexOf(ALIAS[a]); let best = -1; NAMES.forEach((m, i) => { if (q.includes(m) && (best < 0 || m.length > NAMES[best].length)) best = i; }); return best; };
const km = (a, b, c, d) => Math.hypot((a - c) * 111.32 * Math.cos(b * Math.PI / 180), (b - d) * 110.9);
function ask(raw) {
  const q = ' ' + raw.toLowerCase().replace(/[?,!’]/g, m => m === '’' ? "'" : ' ').replace(/\s+/g, ' ') + ' ';
  const go = [[/\b(cv|resume|résumé)\b/, 'cv'], [/\b(contact|email|hire|phone)\b/, 'contact'], [/\b(experience|career|jobs?|worked)\b/, 'experience'], [/\b(skills?|software|tools?)\b/, 'skills'], [/\b(projects?|portfolio)\b/, 'projects']].find(g => g[0].test(q));
  if (go) return { go: go[1] };
  const tests = [], said = []; let low = 0, m, layer = 'people', p = findPlace(q);
  const num = '(\\d+(?:\\.\\d+)?)';
  if (m = q.match(new RegExp('(?:within|less than|under|inside)? ?' + num + ' ?(?:km|kilomet\\w+)(?: (?:of|from|around|near))?'))) {
    if (p < 0) return { no: 'Within ' + m[1] + ' km of where? Add a district, such as Khulna or Sylhet.' };
    const [a, b] = N.town[p], R = +m[1]; tests.push(i => km(a, b, lon[i], lat[i]) <= R); said.push('within ' + m[1] + ' km of ' + N.names[p]);
  } else if (p >= 0) { tests.push(i => did[i] === p); said.push('in ' + N.names[p] + ' District'); }
  const mt = ' ?(?:m|metres?|meters?)\\b';
  if (m = q.match(new RegExp('(?:between) ' + num + '(?:' + mt + ')? and ' + num + mt))) { const a = +m[1], b = +m[2]; tests.push(i => elv[i] >= a && elv[i] <= b); said.push('between ' + a + ' and ' + b + ' m high'); layer = 'height'; }
  else if (m = q.match(new RegExp('(?:above|over|higher than|more than|at least) ' + num + mt))) { const a = +m[1]; tests.push(i => elv[i] > a); said.push('above ' + a + ' m'); layer = 'height'; }
  else if (m = q.match(new RegExp('(?:below|under|lower than|less than) ' + num + mt))) { const a = +m[1]; tests.push(i => elv[i] < a); said.push('below ' + a + ' m'); low = 1; }
  else if (/\b(hills?|mountains?|highest|high ground)\b/.test(q)) { tests.push(i => elv[i] > 100); said.push('above 100 m'); layer = 'height'; }
  else if (/\b(low-lying|low lying|flood|sea level|lowest)\b/.test(q)) { tests.push(i => elv[i] < 3); said.push('below 3 m'); low = 1; }
  const cov = [[/mangrove|sundarban/, 4], [/crop|farm|agricultur|paddy|rice/, 1], [/\b(built|urban|cit(y|ies)|towns?)\b/, 2], [/\b(water|rivers?|lakes?)\b/, 3], [/\b(trees?|forests?|wood)/, 0]].find(c => c[0].test(q));
  if (cov) { tests.push(i => lc[i] === cov[1]); said.push('where ' + ['trees are', 'cropland is', 'built-up land is', 'water is', 'mangrove forest is', ''][cov[1]] + ' the main cover'); layer = 'cover'; if (cov[1] === 2) said[said.length - 1] = 'where at least a fifth of the land is built up'; }
  let ids = [];
  for (let i = 0; i < n; i++) { let ok = tests.length > 0; for (const t of tests) if (!t(i)) { ok = false; break; } if (ok || !tests.length) ids.push(i); }
  if (/crowded|dens(e|est)|busiest|most people|most populated/.test(q)) { ids.sort((a, b) => pop[b] / area[b] - pop[a] / area[a]); const k = Math.min(100, Math.max(5, ids.length >> 3)); ids = ids.slice(0, k); said.unshift('in the ' + k + ' most crowded squares'); layer = 'people'; tests.push(1); }
  else if (/empt(y|iest)|sparse|fewest|least people/.test(q)) { ids.sort((a, b) => pop[a] / area[a] - pop[b] / area[b]); const k = Math.min(1500, Math.max(5, ids.length >> 3)); ids = ids.slice(0, k); said.unshift('in the ' + k.toLocaleString('en') + ' emptiest squares'); layer = 'people'; tests.push(1); }
  if (/\b(elevation|height|terrain|relief)\b/.test(q)) layer = 'height';
  if (/\bland ?(cover|use)\b/.test(q)) layer = 'cover';
  if (!tests.length) { if (/how many (people|live)|population|everyone|whole country|elevation|height|terrain|relief|land ?(cover|use)/.test(q)) return { ids: null, layer, text: '<b>' + fmt(total) + '</b> people live on ' + (143000).toLocaleString('en') + ' km² of land.' }; return { no: 'I don’t know that one. Try a height, a distance, a district or a type of land.' }; }
  let P = 0, A = 0; for (const i of ids) { P += pop[i]; A += area[i]; }
  if (!ids.length) return { no: 'Nothing on the map matches ' + said.join(', ') + '.' };
  const sh = 100 * P / total;
  return { ids, layer, text: '<b>' + fmt(P) + '</b> people live ' + said.join(', ') + '. That is ' + (sh < .1 ? 'under 0.1' : sh.toFixed(sh < 10 ? 1 : 0)) + '% of the country, on ' + (A < 100 ? Math.round(A) : Math.round(A / 10) * 10).toLocaleString('en') + ' km².' + (low ? ' <small>Heights include trees and roofs, so the true number is probably higher.</small>' : ''), P, A };
}
window.GEO.ask = ask;

/* ---------- colours, read from the page tokens ---------- */
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const ramp = (stops, t) => { t = Math.max(0, Math.min(1, t)) * (stops.length - 1); const i = Math.min(stops.length - 2, t | 0), f = t - i; return stops[i].map((v, k) => v + (stops[i + 1][k] - v) * f); };
const R = { people: ['#f3ece9', '#f5c0b4', '#ee6d62', '#d3122f', '#7d0720'].map(hex), height: ['#2b8a99', '#a9cfc4', '#eee0bd', '#d59a68', '#8a4a36'].map(hex), cover: ['#c63c4b', '#f0b9a6', '#5a6b73', '#2b8a99', '#8f0d26', '#e6ddcf'].map(hex) };
window.GEO.R = R; window.GEO.ramp = ramp; window.GEO.hex = hex;
const LAY = {
  people: i => { const t = Math.pow(pop[i] / area[i] / 42000, .42); return [.012 + Math.pow(Math.min(pop[i] / area[i], 9e4) / 9e4, .62) * 1.25, ramp(R.people, t)]; },
  height: i => [.012 + Math.pow(Math.min(elv[i], 1000) / 1000, .62) * .8, ramp(R.height, Math.log1p(Math.max(0, elv[i])) / Math.log(700))],
  cover: i => [.03 + (lc[i] === 3 ? -.018 : lc[i] === 2 ? .12 : lc[i] === 4 ? .05 : lc[i] === 0 ? .03 : 0), R.cover[lc[i]]]
};

const cv = $('#nation'), wrap = $('.hero'), out = $('#answer'), tip = $('#tip'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: false });
let api = { layer() {}, select() {} };
if (gl) {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `#version 300 es
  layout(location=0) in vec3 p; layout(location=1) in vec3 nrm; layout(location=2) in vec2 c; layout(location=3) in vec2 h; layout(location=4) in vec3 ca; layout(location=5) in vec3 cb; layout(location=6) in vec2 s;
  uniform mat4 M; uniform float t, st, off, grow; uniform vec2 size; out vec3 col; out float y; out vec3 nn; out float sl;
  void main(){ float k=mix(s.x,s.y,st); float d=distance(c,vec2(.12,-.02))*.16; float g=clamp(grow*1.6-d,0.,1.); g=1.-pow(1.-g,3.); float hh=mix(h.x,h.y,t); hh=mix(min(hh,.012),hh,k)*mix(.02,1.,g); vec3 w=vec3(c.x+p.x*size.x,p.y*hh,c.y+p.z*size.y);
    col=mix(vec3(.80,.835,.84),mix(ca,cb,t),k); y=p.y*clamp(hh*7.,0.,1.); nn=nrm; sl=k; gl_Position=M*vec4(w,1.); gl_Position.xy+=vec2(off,0.)*gl_Position.w; }`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `#version 300 es
  precision mediump float; in vec3 col; in float y; in vec3 nn; in float sl; out vec4 o; void main(){ float l=nn.y>.5?1.:nn.x>.5?.70:nn.x<-.5?.90:.80; l*=nn.y>.5?1.:mix(.82,1.04,y); o=vec4(col*l,1.); }`));
  gl.linkProgram(pr); gl.useProgram(pr);
  const v = [], f = (a, b, c, d, m) => { for (const q of [a, b, c, a, c, d]) v.push(...q, ...m); };
  f([0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]); f([0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]); f([1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 0]); f([0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0], [-1, 0, 0]); f([1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, -1]);
  const buf = (data, loc, size, stride, offs, inst) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, inst ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offs); if (inst) gl.vertexAttribDivisor(loc, 1); return b; };
  buf(new Float32Array(v), 0, 3, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  const C = new Float32Array(n * 2), H = new Float32Array(n * 2), A = new Float32Array(n * 3), B = new Float32Array(n * 3), Q = new Float32Array(n * 2).fill(1), sx = N.d * KX, sz = N.d * KY;
  for (let i = 0; i < n; i++) { C[2 * i] = X(lon[i]) - sx / 2; C[2 * i + 1] = Z(lat[i]) - sz / 2; const [h, c] = LAY.people(i); H[2 * i] = H[2 * i + 1] = h; A.set(c, 3 * i); B.set(c, 3 * i); }
  buf(C, 2, 2, 0, 0, 1); const bH = buf(H, 3, 2, 0, 0, 1), bA = buf(A, 4, 3, 0, 0, 1), bB = buf(B, 5, 3, 0, 0, 1), bQ = buf(Q, 6, 2, 0, 0, 1);
  const up = (b, d) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); };
  const U = k => gl.getUniformLocation(pr, k), u = { M: U('M'), t: U('t'), st: U('st'), off: U('off'), size: U('size'), grow: U('grow') };
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.uniform2f(u.size, sx * 1.004, sz * 1.004);
  let yaw = -.12, pitch = .98, dist = 9.6, tx = .05, tz = .3, ty = 0, T = 1, ST = 1, grow = still ? 2.5 : 0, off = 0, offY = 0, dirty = true, goal = null, M = null, last = 0, vis = true;
  const home = () => ({ yaw: -.12, pitch: .98, dist: innerWidth < 900 ? 12.6 : 9.6, tx: innerWidth < 900 ? .22 : .05, tz: innerWidth < 900 ? .1 : .3 });
  dist = home().dist;
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const eye = () => [tx + dist * Math.cos(pitch) * Math.sin(yaw), dist * Math.sin(pitch), tz + dist * Math.cos(pitch) * Math.cos(yaw)];
  const basis = () => { const e = eye(), z = [e[0] - tx, e[1], e[2] - tz], l = Math.hypot(...z); z.forEach((_, i) => z[i] /= l); const x = [z[2], 0, -z[0]], k = Math.hypot(...x); x.forEach((_, i) => x[i] /= k); const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]]; return { e, x, y, z }; };
  const FOV = .62;
  const mat = () => { const { e, x, y, z } = basis(), a = cv.width / cv.height, g = 1 / Math.tan(FOV / 2), nr = .5, fr = 40, d = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    return mul(new Float32Array([g / a, 0, 0, 0, 0, g, 0, 0, 0, 0, (fr + nr) / (nr - fr), -1, 0, 0, 2 * fr * nr / (nr - fr), 0]), new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -d(x, e), -d(y, e), -d(z, e), 1])); };
  const proj = (x, y, z) => { const w = M[3] * x + M[7] * y + M[11] * z + M[15]; return [((M[0] * x + M[4] * y + M[8] * z + M[12]) / w + off) * .5 + .5, .5 - .5 * (M[1] * x + M[5] * y + M[9] * z + M[13]) / w]; };
  const CITY = ['Dhaka', 'Chattogram', 'Khulna', 'Rajshahi', 'Sylhet', 'Rangpur', 'Barishal', "Cox's Bazar"], tags = CITY.map(c => { const s = document.createElement('span'); s.textContent = c; $('#tags').append(s); return s; });
  const top = CITY.map(c => { const k = N.names.indexOf(c), [a, b] = N.town[k]; return [X(a), Z(b), at[Math.round((N.north - b) / N.d - .5) * N.w + Math.round((a - N.west) / N.d - .5)]]; });
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, innerWidth < 900 ? 1.75 : 2); cv.width = r.width * d; cv.height = r.height * d; gl.viewport(0, 0, cv.width, cv.height); off = innerWidth >= 900 ? .36 : 0; dirty = true; };
  const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  let tw = [];
  const tween = (ms, fn) => { if (still) { fn(1); dirty = true; return; } tw.push({ s: performance.now(), ms, fn }); dirty = true; };
  const frame = now => { requestAnimationFrame(frame); if (!vis) return; const dt = Math.min(50, now - last); last = now;
    if (grow < 2.5) { grow += dt / 1100; dirty = true; }
    if (tw.length) { tw = tw.filter(a => { const k = Math.min(1, (now - a.s) / a.ms); a.fn(ease(k)); return k < 1; }); dirty = true; }
    if (!dirty) return; dirty = false; M = mat(); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(u.M, false, M); gl.uniform1f(u.t, T); gl.uniform1f(u.st, ST); gl.uniform1f(u.off, off); gl.uniform1f(u.grow, grow); gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, n);
    const W = cv.clientWidth, Hh = cv.clientHeight; top.forEach(([x, z, i], k) => { const [a, b] = proj(x, i >= 0 ? H[2 * i + 1] * Math.min(1, grow) + .03 : .05, z); tags[k].style.transform = `translate(${a * W}px,${b * Hh}px)`; });
  };
  const push = (bufs) => { for (let i = 0; i < n; i++) { H[2 * i] += (H[2 * i + 1] - H[2 * i]) * T; for (let k = 0; k < 3; k++) A[3 * i + k] += (B[3 * i + k] - A[3 * i + k]) * T; } };
  let cur = 'people';
  api.layer = k => { if (k === cur) return; cur = k; push(); for (let i = 0; i < n; i++) { const [h, c] = LAY[k](i); H[2 * i + 1] = h; B.set(c, 3 * i); } T = 0; up(bH, H); up(bA, A); up(bB, B); tween(900, v => T = v); };
  const fly = g => { const s = { yaw, pitch, dist, tx, tz }; tween(1100, k => { yaw = s.yaw + (g.yaw - s.yaw) * k; pitch = s.pitch + (g.pitch - s.pitch) * k; dist = s.dist + (g.dist - s.dist) * k; tx = s.tx + (g.tx - s.tx) * k; tz = s.tz + (g.tz - s.tz) * k; }); };
  api.select = ids => { for (let i = 0; i < n; i++) { Q[2 * i] += (Q[2 * i + 1] - Q[2 * i]) * ST; Q[2 * i + 1] = ids ? 0 : 1; } if (ids) for (const i of ids) Q[2 * i + 1] = 1; ST = 0; up(bQ, Q); tween(900, v => ST = v);
    if (!ids) return fly(home()); let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const i of ids) { a = Math.min(a, X(lon[i])); b = Math.max(b, X(lon[i])); c = Math.min(c, Z(lat[i])); d = Math.max(d, Z(lat[i])); }
    const span = Math.max(b - a, d - c), h = home(); fly(span > 3.6 ? h : { ...h, dist: Math.max(3.4, Math.min(h.dist, 2.6 + span * 1.7)), tx: (a + b) / 2, tz: (c + d) / 2 }); };
  api.zoom = k => fly({ yaw, pitch, dist: Math.max(2.4, Math.min(13, dist * k)), tx, tz }); api.home = () => fly(home()); api.turn = a => fly({ yaw: yaw + a, pitch, dist, tx, tz });
  const pick = e => { const r = cv.getBoundingClientRect(), a = r.width / r.height, g = Math.tan(FOV / 2), nx = ((e.clientX - r.left) / r.width * 2 - 1 - off) * a * g, ny = (1 - (e.clientY - r.top) / r.height * 2) * g, { e: o, x, y, z } = basis(), d = [0, 1, 2].map(i => x[i] * nx + y[i] * ny - z[i]);
    for (let h = 1.3; h >= 0; h -= .02) { const t = (h - o[1]) / d[1], px = o[0] + d[0] * t, pz = o[2] + d[2] * t, c = Math.floor((px / KX + LON0 - N.west) / N.d), w = Math.floor((N.north - (LAT0 - pz / KY)) / N.d); if (c < 0 || w < 0 || c >= N.w || w >= N.h) continue; const i = at[w * N.w + c]; if (i >= 0 && H[2 * i + 1] * (Q[2 * i + 1] || .02) >= h - .021) return i; } return -1; };
  let drag = null; const show = e => { const i = pick(e); if (i < 0) { tip.hidden = true; return; } tip.hidden = false; tip.innerHTML = `<b>${N.names[did[i]]}</b><span>${fmt(pop[i])} people on ${area[i].toFixed(1)} km²</span><span>${elv[i].toFixed(0)} m high</span><span>${COVER[lc[i]]}</span>`; const r = wrap.getBoundingClientRect(), w = tip.offsetWidth; tip.style.transform = `translate(${Math.min(e.clientX - r.left + 16, r.width - w - 16)}px,${e.clientY - r.top + 16}px)`; };
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, yaw, pitch]; if (e.pointerType === 'mouse') cv.setPointerCapture(e.pointerId); show(e); });
  cv.addEventListener('pointermove', e => { if (drag) { yaw = drag[2] - (e.clientX - drag[0]) * .006; if (e.pointerType === 'mouse') pitch = Math.max(.35, Math.min(1.45, drag[3] + (e.clientY - drag[1]) * .005)); dirty = true; tip.hidden = true; } else show(e); });
  for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, () => drag = null); cv.addEventListener('pointerleave', () => { if (!drag) tip.hidden = true; });
  cv.addEventListener('keydown', e => { const k = { ArrowLeft: () => api.turn(-.3), ArrowRight: () => api.turn(.3), ArrowUp: () => api.zoom(.8), ArrowDown: () => api.zoom(1.25) }[e.key]; if (k) { e.preventDefault(); k(); } });
  new ResizeObserver(size).observe(cv); new IntersectionObserver(e => vis = e[0].isIntersecting).observe(cv); size(); requestAnimationFrame(frame);
} else { wrap.classList.add('nogl'); }

const LEG = { people: ['People per km²', ['Few', '40,000 or more per km²'], R.people], height: ['Height of the ground', ['Sea level', '700 m or more'], R.height], cover: null };
const css = c => 'rgb(' + c.map(v => Math.round(v * 255)) + ')';
const legend = k => { const l = LEG[k]; $('#legend').innerHTML = l ? `<span>${l[1][0]}</span><i style="background:linear-gradient(90deg,${l[2].map(css)})"></i><span>${l[1][1]}</span>` : COVER.map((c, i) => `<span class="sw"><i style="background:${css(R.cover[i])}"></i>${c}</span>`).join(''); };
const setLayer = k => { api.layer(k); legend(k); const r = $(`input[name=layer][value=${k}]`); if (r) r.checked = true; };
document.querySelectorAll('input[name=layer]').forEach(r => r.addEventListener('change', () => setLayer(r.value)));
const run = q => { const a = ask(q); if (a.go) { out.textContent = 'Taking you there.'; const t = document.getElementById(a.go); if (a.go === 'cv') location.href = $('#cvlink').getAttribute('href'); else t.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); return; } if (a.no) { out.textContent = a.no; return; } out.innerHTML = a.text; setLayer(a.layer); api.select(a.ids); $('#clear').hidden = !a.ids; };
$('#ask').addEventListener('submit', e => { e.preventDefault(); const v = $('#q').value.trim(); if (v) run(v); });
document.querySelectorAll('.tries button').forEach(b => b.addEventListener('click', () => { $('#q').value = b.textContent; run(b.textContent); }));
$('#clear').addEventListener('click', () => { api.select(null); setLayer('people'); out.innerHTML = '<b>' + fmt(total) + '</b> people, in squares two kilometres wide.'; $('#q').value = ''; $('#clear').hidden = true; });
$('#in').onclick = () => api.zoom && api.zoom(.78); $('#out').onclick = () => api.zoom && api.zoom(1.28);
legend('people'); out.innerHTML = '<b>' + fmt(total) + '</b> people, in squares two kilometres wide.';
})();
