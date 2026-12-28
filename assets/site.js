import { $, $$, clamp, range, smooth, live, ptr, drive, fit } from './base.js';
fit($('.foot__name'));
if (live) {
  // ---- the front: eight windows, a letter painted across each pair of shutters
  const front = $('.front'), wall = $('.wall'), skin = $('.wall__skin'), wins = $$('.front .win'), view = $('.front__view'), dusk = $('.dusk'), say = $('.front__say'), end = $$('.front__end span');
  let box = [], origin = [0, 0], S = 10;
  const ctx = document.createElement('canvas').getContext('2d');
  function measure() {
    const w0 = wall.style.transform; wall.style.transform = 'none';
    const o = wall.getBoundingClientRect(), W = o.width, H = o.height;
    box = wins.map(w => { const r = w.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height, v: w._v || 0, a: w._a || 0 }; });
    // the wall is one sheet with eight holes
    skin.style.clipPath = `path(evenodd, "M-1 -1H${W + 2}V${H + 2}H-1Z${box.map(b => `M${b.x} ${b.y}h${b.w}v${b.h}h${-b.w}Z`).join('')}")`;
    const g = box[W < 760 ? 1 : 3]; origin = [g.x + g.w / 2, g.y + g.h / 2];
    S = Math.max(2 * Math.max(origin[0], W - origin[0]) / g.w, 2 * Math.max(origin[1], H - origin[1]) / g.h) * 1.08;
    wall.style.transformOrigin = `${origin[0]}px ${origin[1]}px`; wall.style.transform = w0;
    // stretch every letter to its own window, as a sign painter would
    ctx.font = '200px display';
    wins.forEach((w, i) => { const m = ctx.measureText(w.dataset.l), gw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, b = box[i];
      const sy = b.h * .84 / gh, sx = Math.min(b.w * .8 / gw, sy * .95, w.dataset.l === "I" ? b.w * .5 / gw : 9);
      for (const f of $$('b', w)) f.innerHTML = `<svg viewBox="0 0 ${b.w} ${b.h}" width="${b.w}" height="${b.h}" style="overflow:visible"><text transform="translate(${b.w / 2 - gw * sx / 2 + m.actualBoundingBoxLeft * sx} ${b.h * .92}) scale(${sx} ${sy})" font-family="display" font-size="200" fill="currentColor">${w.dataset.l}</text></svg>`;
    });
  }
  document.fonts.load('200px display').then(measure); measure();
  let W = innerWidth; addEventListener('resize', () => { if (innerWidth !== W || !('ontouchstart' in window)) { W = innerWidth; measure(); } });
  let t0;
  drive(front, (p, dt, r, now) => {
    t0 ??= now; const t = now - t0, go = range(p, .3, .86), s = Math.exp(Math.log(S) * smooth(go));
    wall.style.transform = `scale(${s})`; wall.style.visibility = go >= 1 ? 'hidden' : '';
    view.style.transform = `scale(${1.22 - .22 * smooth(range(p, .1, .95))}) translate(${(.5 - ptr.x) * 2.4}%, ${(.5 - ptr.y) * 1.6}%)`;
    say.style.opacity = 1 - range(p, .18, .32); say.style.transform = `translateY(${range(p, .18, .32) * 40}px)`; say.style.visibility = p > .32 ? 'hidden' : '';
    if (go < 1) box.forEach((b, i) => {
      const d = Math.hypot(ptr.px - r.left - b.x - b.w / 2, (ptr.py - r.top - b.y - b.h / 2) * .55) / (innerWidth < 760 ? 130 : 190);
      const hello = Math.sin(Math.PI * clamp((t - .5 - i * .11) / 1.5)) * .62;                       // on load the row opens and shuts once
      const near = ptr.seen && p < .3 ? clamp(1.25 - d) : 0;
      const goal = Math.max(hello, near, smooth(range(p, .02 + i * .016, .2 + i * .016)));
      b.v += ((goal - b.a) * 90 - b.v * 13) * dt; b.a += b.v * dt;                                       // a hinge with a little swing left in it
      wins[i]._a = b.a; wins[i]._v = b.v;
      const a = clamp(b.a, -.04, 1.12) * 112; wins[i].children[0].style.setProperty('--a', `${-a}deg`); wins[i].children[1].style.setProperty('--a', `${a}deg`);
    });
    const e = range(p, .84, .97); dusk.style.opacity = e * .5; end.forEach((x, i) => { x.style.transform = `translateY(${(1 - smooth(clamp(e * 1.4 - i * .3))) * 130}%)`; x.style.opacity = e > 0 ? 1 : 0; });
  });

  // ---- the rooms
  const rooms = $$('.room'), slats = $$('.slats i'), shots = $$('.room .shot'), dark = $('.dark'), doors = $$('.door'), beam = $('.beam h3');
  fit($('.lamp h3')); fit($('.wardrobe h3'));
  const col = rooms.map(r => getComputedStyle(r).getPropertyValue('--g'));
  const n = rooms.length, hold = 1 / n;
  drive($('.rooms'), (p, dt, r, now) => {
    const at = p * n, i = Math.min(n - 1, Math.floor(at)), f = at - i;
    const close = i < n - 1 ? range(f, .72, 1) : 0, shown = i;
    rooms.forEach((x, k) => x.classList.toggle('on', k === shown));
    slats.forEach((x, k) => { x.style.background = col[Math.min(n - 1, i + 1)]; x.style.transform = `scaleY(${smooth(clamp(close * 1.7 - k * .078)) * 1.02})`; });
    const enter = i ? smooth(range(f, 0, .18)) : 1, room = rooms[i], name = room.firstElementChild;
    shots[i].style.transform = `translateY(${(1 - enter) * 62}%)`;
    shots[i].firstElementChild.style.transform = `scale(1.1) translate(${(.5 - ptr.x) * 3}%, ${(.5 - ptr.y) * 3 + (f - .5) * -4}%)`;
    room.lastElementChild.style.opacity = range(enter, .5, 1);
    if (i === 0) { const sw = Math.sin(now * .9), b = shots[0].getBoundingClientRect(), hot = ptr.seen && ptr.py > b.top && ptr.py < b.bottom && ptr.px > b.left;
      const gx = hot ? (ptr.px - b.left) / b.width : .5 + sw * .3, gy = hot ? (ptr.py - b.top) / b.height : .5 + Math.cos(now * .7) * .16;
      dark._x = (dark._x ?? .5) + (gx - (dark._x ?? .5)) * .09; dark._y = (dark._y ?? .5) + (gy - (dark._y ?? .5)) * .09;
      dark.style.transform = `translate(${(dark._x - .5) * 33.33}%, ${(dark._y - .5) * 33.33}%)`; }
    if (i === 1) { const o = smooth(range(f, .16, .5)) * 108 + (ptr.x - .5) * 8; doors[0].style.transform = `rotateY(${-Math.max(0, o)}deg)`; doors[1].style.transform = `rotateY(${Math.max(0, o)}deg)`; }
    if (i < 2) name.style.transform = `translateY(${(1 - smooth(i ? range(f, 0, .09) : 1)) * -100}%)`;
    else beam.style.transform = `translate(-50%, -50%) rotate(-33deg) translateX(${(1 - enter) * 160 - f * 6 + (ptr.x - .5) * 4}%)`;
  });

  // ---- the three views of the house: ochre shutters open as they come up the screen
  for (const v of $$('.view')) drive(v, (p, dt, r) => { const o = smooth(range((innerHeight - r.top) / innerHeight, .28, .8)) * 96; v.style.setProperty('--o', o); const l = $$('.leaf', v); l[0].style.setProperty('--a', `${-o}deg`); l[1].style.setProperty('--a', `${o}deg`); });
}
