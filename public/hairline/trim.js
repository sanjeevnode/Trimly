/**
 * Trim: six paper strips lie across a cutting mat, each as long as the link it
 * stands for. A dashed trim line crosses the mat. The strip under the pointer
 * is cut there: its tail slides off down the mat and the stub that stays, six
 * punched dots long, lifts off the mat with the bright edge. At rest one strip is already cut.
 * The slider is how far the offcut slides, in mat units.
 *
 * The pattern: discrete items. Tweens, a stagger by distance, and a hit test on
 * the strips' resting tops, so a tail sliding out from under the pointer
 * cannot change the choice.
 */
const {
  Cam, clamp, facing, fit, open, prism, proj, rings, seg, unproj,
  tdone, tset, tval, tween, disposer, flatDot, mk, place, pointer, put, register, solid,
} = HL;

const N = 6, SW = 12, G = 17, T = 3, XT = 26, CUT = 1, STEP = 40, LIFT = 7;
const LEN = [72, 98, 60, 106, 86, 68], REST = 1;
const X0 = -10, X1 = 156, Y0 = -12, Y1 = (N - 1) * G + SW + 12, MT = 4.5;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let D = value;

  // The camera is fitted to the whole mat, which already holds the farthest offcut.
  const C = Cam(45, 0.5, 1.62);
  fit(C, [[X0, Y0, -MT], [X1, Y1, -MT], [X1, Y0, -MT], [X0, Y1, -MT], [X0, Y0, T + LIFT], [X1, Y0, T]], 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);

  // the mat: a thick plate, a ruled far edge, and the trim line printed across it
  const [mr, mi] = rings(X0, Y0, X1, Y1, 8, 2.2);
  put(solid(g), prism(P, front, mr, mi, -MT, 0));
  let ticks = "";
  for (let x = 0; x <= 140; x += 10) ticks += seg(P(x, Y0 + 3, 0), P(x, Y0 + (x % 50 === 0 ? 8 : 5.5), 0));
  mk("path", { d: ticks, class: "nf lo" }, g);
  mk("path", { d: seg(P(XT, Y0 + 9, 0), P(XT, Y1 - 3, 0)), class: "nf dash" }, g);

  // the strips, far to near: a stub with its six punches, then the tail
  const strips = [];
  for (let i = 0; i < N; i++) {
    const y0 = i * G, y1 = y0 + SW;
    const [sr, si] = rings(0, y0, XT - CUT / 2, y1, 2.4, 0.9);
    const stub = solid(g), dots = [];
    for (let k = 0; k < 6; k++) dots.push(flatDot(g, C, 0.85, "dot off"));
    const tail = solid(g);
    const off = tween(i === REST ? D : 0), up = tween(i === REST ? LIFT : 0);
    strips.push({ y0, y1, len: LEN[i], sr, si, stub, dots, tail, off, up, drawn: NaN, raised: NaN });
  }

  function drawStub(s, z) {
    if (z === s.raised) return;
    s.raised = z;
    put(s.stub, prism(P, front, s.sr, s.si, z, z + T));
    s.dots.forEach((el, k) => place(el, P(3.4 + k * 3.8, s.y0 + SW / 2, z + T)));
  }

  function drawTail(s, x) {
    if (x === s.drawn) return;
    s.drawn = x;
    const [tr, ti] = rings(XT + CUT / 2 + x, s.y0, s.len + x, s.y1, 2.4, 0.9);
    put(s.tail, prism(P, front, tr, ti, 0, T));
  }

  function mark(cut) {
    strips.forEach((s, i) => {
      s.stub.sil.classList.toggle("hi", i === cut);
      s.dots.forEach((el) => el.setAttribute("class", i === cut ? "dot" : "dot off"));
    });
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const s of strips) {
      drawStub(s, tval(s.up, now));
      drawTail(s, tval(s.off, now));
      if (!tdone(s.off, now) || !tdone(s.up, now)) moving = true;
    }
    return moving;
  });
  bag.add(B.unregister);

  /** The strip whose resting top holds the point, on the plane of the tops; -1 between and beyond them. */
  function hit([sx, sy]) {
    const [wx, wy] = unproj(C, sx, sy, T);
    const i = clamp(Math.floor((wy + (G - SW) / 2) / G), 0, N - 1);
    const v = wy - i * G;
    if (v < -(G - SW) / 2 || v > SW + (G - SW) / 2) return -1;
    if (wx < -4 || wx > LEN[i] + 4) return -1;
    return i;
  }

  let act = -1;
  /** Cuts strip a (-1 puts the resting cut back). The stagger spreads out from the strip cut, or the one let go. */
  function setActive(a, force) {
    if (a === act && !force) return;
    const now = performance.now(), from = a >= 0 ? a : act >= 0 ? act : REST;
    act = a;
    const cut = a >= 0 ? a : REST;
    strips.forEach((s, i) => {
      const delay = force ? 0 : Math.abs(i - from) * STEP;
      tset(s.off, i === cut ? D : 0, now, delay); tset(s.up, i === cut ? LIFT : 0, now, delay);
    });
    mark(cut);
    read.textContent = a < 0 ? "rest" : "link " + (a + 1);
    B.wake();
  }

  mark(REST);
  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { D = v; setActive(act, true); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "trim",
  means: "Six paper strips on a cutting mat: the one under the pointer is cut at the trim line, its tail slides away and the stub lifts.",
  rules: [1, 2, 4, 5, 10],
  range: [16, 30, 42],
  tour: [[222, 127], [164, 157], [125, 177], null],
  mount,
});
