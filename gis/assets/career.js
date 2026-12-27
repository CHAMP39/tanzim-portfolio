/* The career map: choose a skill or a job and the places where it was done light up. */
(() => {
  const N = window.NATION, cv = document.querySelector('#career'), say = document.querySelector('#careersay');
  if (!N || !cv) return;
  // place: [longitude, latitude, district, label side]. Points are approximate.
  const P = {
    Dhaka: [90.41, 23.8, 'Dhaka', 1], Lalmai: [91.12, 23.36, 'Cumilla', 1], Monoharganj: [91.07, 23.13, 'Cumilla', -1], Gowainghat: [91.98, 25.1, 'Sylhet', -1],
    Bhasanchar: [91.39, 22.38, 'Noakhali', -1], Khulna: [89.5, 22.9, 'Khulna', 1], Satkhira: [89.07, 22.72, 'Satkhira', -1], Jashore: [89.21, 23.17, 'Jashore', 1], Rajshahi: [88.6, 24.37, 'Rajshahi', 1]
  };
  const J = {
    gp: ['Grameenphone', ['Dhaka']], sh: ['Sheltech', ['Dhaka', 'Lalmai', 'Monoharganj', 'Gowainghat']], zt: ['ZTENCO', ['Dhaka', 'Bhasanchar'], 'The Gambia'],
    ku: ['KUET', ['Khulna', 'Satkhira', 'Jashore']], rc: ['Rajshahi City Corporation', ['Rajshahi']]
  };
  const tok = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim(), k = Math.cos(23.7 * Math.PI / 180);
  const W0 = 88, W = 4.72, H0 = 26.68, H = 6.12, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pt = (x, y) => [(x - W0) * k, H0 - y], ring = (p, a) => { let u = a[0], v = a[1]; p.moveTo(...pt(u / 1e3 + 88, v / 1e3 + 20)); for (let i = 2; i < a.length; i += 2) { u += a[i]; v += a[i + 1]; p.lineTo(...pt(u / 1e3 + 88, v / 1e3 + 20)); } p.closePath(); };
  const land = new Path2D(); N.coast.forEach(a => ring(land, a));
  const D = {}; Object.values(P).forEach(p => { if (D[p[2]]) return; const i = N.names.indexOf(p[2]); if (i < 0) throw Error('No district ' + p[2]); const q = new Path2D(); N.dist[i].forEach(a => ring(q, a)); D[p[2]] = { path: q, a: 0 }; });
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
  let on = Object.keys(P), any = false, raf = 0, last = 0;
  const cx = cv.getContext('2d');
  const draw = () => {
    const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = w * H / (W * k); if (!w) return;
    if (cv.width !== Math.round(w * d)) { cv.style.height = h + 'px'; cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const s = cv.width / (W * k), small = w < 300; cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.setTransform(s, 0, 0, s, 0, 0);
    cx.fillStyle = tok('--ink-land'); cx.fill(land, 'evenodd');
    for (const o of Object.values(D)) { cx.globalAlpha = 1; cx.fillStyle = tok('--ink-on'); cx.fill(o.path, 'evenodd'); cx.globalAlpha = o.a; cx.fillStyle = tok('--red-lit'); cx.fill(o.path, 'evenodd'); cx.globalAlpha = 1; cx.strokeStyle = tok('--ink'); cx.lineWidth = 1.2 * d / s; cx.stroke(o.path); }
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.textBaseline = 'middle'; cx.lineJoin = 'round';
    for (const [name, [x, y, , side]] of Object.entries(P)) {
      const lit = on.includes(name), [a, b] = pt(x, y).map(v => v * s); if (!lit) continue;
      cx.beginPath(); cx.arc(a, b, (small ? 3 : 5) * d, 0, 7); cx.fillStyle = tok('--panel'); cx.fill();
      if (small) continue; // the caption names them on small screens
      cx.font = `560 ${(small ? 12 : 15) * d}px Geologica`; cx.textAlign = side > 0 ? 'left' : 'right'; cx.lineWidth = 4 * d; cx.strokeStyle = tok('--ink'); cx.strokeText(name, a + side * 10 * d, b); cx.fillText(name, a + side * 10 * d, b);
    }
  };
  const goal = q => any && Object.values(P).some(p => p[2] === q && on.includes(Object.keys(P).find(n => P[n] === p))) ? 1 : 0;
  const step = t => { const f = still ? 1 : Math.min(1, (t - last) / 90 || .2); last = t; let left = 0; for (const [q, o] of Object.entries(D)) { const g = goal(q); o.a += (g - o.a) * f; if (Math.abs(g - o.a) < .01) o.a = g; else left = 1; } draw(); raf = left ? requestAnimationFrame(step) : 0; };
  const btns = [...document.querySelectorAll('.work [data-j]')];
  const show = b => {
    const ids = b ? b.dataset.j.split(' ') : Object.keys(J); any = !!b; on = [...new Set(ids.flatMap(i => J[i][1]))];
    btns.forEach(x => { x.setAttribute('aria-pressed', x === b); x.classList.toggle('lit', any && x !== b && ids.length > 1 && x.dataset.j.split(' ').length === 1 && ids.includes(x.dataset.j)); });
    const far = ids.map(i => J[i][2]).filter(Boolean);
    say.textContent = b ? `${list(ids.map(i => J[i][0]))}: ${list([...on, ...far])}.` : 'Nine places in Bangladesh, and one project in The Gambia.';
    if (!raf) { last = 0; raf = requestAnimationFrame(step); }
  };
  btns.forEach(b => b.addEventListener('click', () => show(b.getAttribute('aria-pressed') === 'true' ? null : b)));
  new ResizeObserver(draw).observe(cv.parentNode); show(null); document.fonts?.ready.then(draw);
  window.CAREER = () => ({ on, say: say.textContent, a: Object.fromEntries(Object.entries(D).map(([q, o]) => [q, o.a])) });
})();
