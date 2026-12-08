/**
 * Chain: a chain of links on a cutting mat. The pointer picks where the blade
 * goes: the links past it slide away down the mat and the short chain that
 * stays takes the bright edge. Each piece of a cut chain moves as one, so links
 * never pass through each other. Hits are tested on the chain's resting band, so
 * links sliding out from under the pointer cannot change the choice.
 */
const {
  Cam, clamp, facing, fit, hull, open, poly, prism, proj, r2, rings, seg, unproj,
  tdone, tset, tval, tween, disposer, mk, pointer, put, register, solid,
} = HL;

const LF = 18, WF = 10, LS = 18, HS = 10, W = 2.2, TF = 1.2, TS = 2.2, ZF = W;
const PITCH = LF / 2 + LS / 2 - 2 * W - 0.4;
const NMAX = 14, NREST = 14, KREST = 6, DRIFT = 0.35;
const X0 = -17, X1 = 218, Y0 = -13, Y1 = 20, MT = 4.5;

function half(cx, hl, r, s, z, n = 6) {
  const pts = [];
  for (let k = 0; k <= n; k++) {
    const t = Math.PI - (k / n) * (Math.PI / 2);
    pts.push([cx - (hl - r) + r * Math.cos(t), s * r * Math.sin(t), z]);
  }
  for (let k = 0; k <= n; k++) {
    const t = Math.PI / 2 - (k / n) * (Math.PI / 2);
    pts.push([cx + (hl - r) + r * Math.cos(t), s * r * Math.sin(t), z]);
  }
  return pts;
}

function loop(cx, hl, r, y, n = 8) {
  const pts = [], zc = HS / 2;
  for (let k = 0; k <= n; k++) {
    const t = -Math.PI / 2 + (k / n) * Math.PI;
    pts.push([cx + (hl - r) + r * Math.cos(t), y, zc + r * Math.sin(t)]);
  }
  for (let k = 0; k <= n; k++) {
    const t = Math.PI / 2 + (k / n) * Math.PI;
    pts.push([cx - (hl - r) + r * Math.cos(t), y, zc + r * Math.sin(t)]);
  }
  return pts;
}

const area = (q) => q.reduce((a, p, i) => { const b = q[(i + 1) % q.length]; return a + p[0] * b[1] - b[0] * p[1]; }, 0);
const holed = (outer, inner) =>
  poly(outer) + poly(Math.sign(area(outer)) === Math.sign(area(inner)) ? inner.slice().reverse() : inner);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let D = value, N = 0, K = KREST, cutOn = true, hover = -1;

  const C = Cam(45, 0.5, 1.95);
  fit(C, [[X0, Y0, -MT], [X1, Y1, -MT], [X1, Y0, -MT], [X0, Y1, -MT], [X0, Y0, 0], [0, 0, HS], [X1 - 8, 12, HS]], 200, 166);
  const P = proj(C), front = facing(C), O = P(0, 0, 0);
  const S2 = (pts) => pts.map(([x, y, z]) => P(x, y, z));

  const g = mk("g", {}, svg);
  const [mr, mi] = rings(X0, Y0, X1, Y1, 8, 2.2);
  put(solid(g), prism(P, front, mr, mi, -MT, 0));
  let ticks = "";
  for (let x = 0; x <= 200; x += 10) ticks += seg(P(x, Y0 + 3, 0), P(x, Y0 + (x % 50 === 0 ? 8 : 5.5), 0));
  mk("path", { d: ticks, class: "nf lo" }, g);
  const dash = mk("path", { class: "nf dash" }, g);
  const far = mk("g", {}, g), stand = mk("g", {}, g), near = mk("g", {}, g);

  function build(i, f0) {
    const cx = i * PITCH, L = { f: tween(f0), drawn: NaN, parts: [], bright: [] };
    const part = (layer) => { const el = mk("g", {}, layer); L.parts.push(el); return el; };
    if (i % 2 === 0) {
      for (const s of [-1, 1]) {
        const el = part(s < 0 ? far : near);
        const o0 = S2(half(cx, LF / 2, WF / 2, s, ZF)), o1 = S2(half(cx, LF / 2, WF / 2, s, ZF + TF));
        const i0 = S2(half(cx, LF / 2 - W, WF / 2 - W, s, ZF)), i1 = S2(half(cx, LF / 2 - W, WF / 2 - W, s, ZF + TF));
        mk("path", { d: poly(o0.concat(i0.slice().reverse())) + poly(o1.concat(i1.slice().reverse())), class: "fo" }, el);
        mk("path", { d: s < 0 ? open(i1) + open(i0) : open(o1) + open(i1), class: "nf lo" }, el);
        L.bright.push(mk("path", { d: open(s < 0 ? o1 : o0), class: "nf sil" }, el));
      }
    } else {
      const el = part(stand), n = 8;
      const oF = S2(loop(cx, LS / 2, HS / 2, TS / 2)), oB = S2(loop(cx, LS / 2, HS / 2, -TS / 2));
      const iF = S2(loop(cx, LS / 2 - W, HS / 2 - W, TS / 2)), iB = S2(loop(cx, LS / 2 - W, HS / 2 - W, -TS / 2));
      const h = hull(oF.concat(oB)), bottom = iB.slice(n + 1 + n / 2).concat(iB.slice(0, n / 2 + 1));
      mk("path", { d: holed(h, iF), class: "fo" }, el);
      mk("path", { d: poly(oF) + poly(iF) + open(bottom), class: "nf lo" }, el);
      L.bright.push(mk("path", { d: poly(h), class: "nf sil" }, el));
    }
    return L;
  }

  const links = [];
  function resize(n) {
    while (links.length < n) { const i = links.length; links.push(build(i, cutOn && i >= K ? 1 : 0)); }
    while (links.length > n) links.pop().parts.forEach((el) => el.remove());
    N = n;
  }

  const xcut = (k) => (k - 0.5) * PITCH;
  const xt = tween(xcut(K));
  let xtDrawn = NaN;

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const L of links) {
      const v = tval(L.f, now);
      if (v !== L.drawn) {
        L.drawn = v;
        const [sx, sy] = P(v * D, v * D * DRIFT, 0);
        const tr = `translate(${r2(sx - O[0])} ${r2(sy - O[1])})`;
        L.parts.forEach((el) => el.setAttribute("transform", tr));
      }
      if (!tdone(L.f, now)) moving = true;
    }
    const x = tval(xt, now);
    if (x !== xtDrawn) { xtDrawn = x; dash.setAttribute("d", seg(P(x, Y0 + 9, 0), P(x, Y1 - 3, 0))); }
    if (!tdone(xt, now)) moving = true;
    return moving;
  });
  bag.add(B.unregister);

  function apply() {
    const now = performance.now(), k = hover >= 0 ? hover : K, cut = hover >= 0 || cutOn;
    links.forEach((L, i) => {
      tset(L.f, cut && i >= k ? 1 : 0, now, 0);
      L.bright.forEach((el) => el.classList.toggle("hi", i < k));
    });
    tset(xt, xcut(k), now, 0);
    read.textContent = hover >= 0 ? `${k} of ${N}` : "rest";
    B.wake();
  }

  function show({ length = 0, kept = KREST, cut = true } = {}) {
    K = length ? clamp(Math.round(kept), 2, 8) : KREST;
    cutOn = length ? !!cut : true;
    resize(length ? clamp(K + 3 + Math.round(length / 10), K + 3, NMAX) : NREST);
    if (hover > N - 2) hover = -1;
    apply();
  }

  function hit([sx, sy]) {
    const [wx, wy] = unproj(C, sx, sy, ZF + TF);
    if (Math.abs(wy) > 8 || wx < -LF / 2 || wx > (N - 1) * PITCH + LF / 2) return -1;
    return clamp(Math.round(wx / PITCH + 0.5), 2, N - 2);
  }

  show();
  bag.add(pointer(stage, {
    move: (p) => { const h = hit(p); if (h !== hover) { hover = h; apply(); } },
    leave: () => { if (hover !== -1) { hover = -1; apply(); } },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { D = v; links.forEach((L) => { L.drawn = NaN; }); B.wake(); },
    show,
    destroy: bag.dispose,
  };
}

hairline({
  name: "chain",
  means: "A chain on a cutting mat: the pointer picks where it is cut, the links past it slide away and the short chain that stays lights up.",
  rules: [1, 4, 5, 6, 10],
  range: [14, 22, 30],
  tour: [[150, 120], [250, 170], [196, 146], null],
  mount,
});
