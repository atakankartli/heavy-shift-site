// The H hangs on a crane rope through the whole page. Scrolling moves the crane; the load swings like a real one.
(() => {
  const $ = s => document.querySelector(s), rig = $('#rig'), cable = $('#cable'), hook = $('#hook'), load = $('#load');
  const plate = $('#plate2'), finish = $('#finish'), btn = $('#lower'), note = $('#note');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scenes = [...document.querySelectorAll('[data-hang]')];
  const BEAM = {x: .5192, top: .524, bottom: .9608};          // where the H sits inside its picture
  const SLOT = {x: .2111, top: .0876};                       // the gap in the nameplate
  let x = innerWidth / 2, vx = 0, y = -300, a = 0, va = 0, last = 0, lift = 0, miss = 0, mode = 'ride', t0 = 0, dropX = 0;
  const mix = (p, q, k) => p + (q - p) * k, size = () => load.offsetWidth;
  const clank = new Audio('img/clank.wav'); clank.preload = 'none';
  document.body.classList.add('live');

  function gap() { const r = plate.getBoundingClientRect(); return {x: r.left + r.width * SLOT.x, y: r.top + r.height * SLOT.top - size() * BEAM.top, w: r.width}; }
  function ride() {                                          // where the crane wants the load while scrolling
    const mid = innerHeight / 2, up = innerWidth < innerHeight;
    let i = scenes.findIndex(s => s.getBoundingClientRect().bottom > mid); if (i < 0) return {x: innerWidth * .5, y: -size() * 1.1};
    const r = scenes[i].getBoundingClientRect(), k = Math.min(1, Math.max(0, (mid - r.top) / r.height)), at = s => (up && s.dataset.tall || s.dataset.hang).split(',').map(Number);
    const p = at(scenes[i]), q = scenes[i + 1] ? at(scenes[i + 1]) : [.5, -1], e = Math.max(0, (k - .55) / .45);
    if (i === 0) { const g = $('#plate1').getBoundingClientRect(); p[0] = (g.left + g.width * SLOT.x) / innerWidth; p[1] = (g.top + scrollY - size() * (BEAM.top + .24)) / innerHeight; }
    return {x: mix(p[0], q[0], e) * innerWidth, y: mix(p[1], q[1], e) * innerHeight};
  }
  function frame(now) {
    const dt = Math.min(.033, (now - last) / 1000 || .016); last = now;
    const near = finish.getBoundingClientRect().top < innerHeight * .45, g = gap();
    if (near && mode === 'ride') { mode = 'ready'; t0 = now; }
    if (!near && mode !== 'ride') { if (mode !== 'set') { mode = 'ride'; btn.disabled = false; } }
    let tx, ty, k = 5;
    if (mode === 'ride') ({x: tx, y: ty} = ride());
    else if (mode === 'set') { tx = g.x; ty = g.y; }
    else { tx = g.x + (calm ? 0 : Math.sin((now - t0) / 900) * g.w * .26); ty = g.y - innerHeight * .26; k = 9; }
    if (mode === 'drop') { lift += dt * 1.15; ty = mix(ty, g.y, Math.min(1, lift * lift)); k = 30; if (lift >= 1) land(g); }
    const ox = vx; vx = (tx - x) * k * .6; if (mode === 'set') { x = tx; y = ty; vx = 0; } else { x += vx * dt; y += (ty - y) * Math.min(1, k * dt); }
    const len = Math.max(180, y + size() * .7);              // pendulum: the rope's top moves, the load lags behind
    va += (-1500 / len * Math.sin(a) - (vx - ox) / dt / len * .35 - va * 1.1) * dt; a += va * dt; a = Math.max(-.4, Math.min(.4, a));
    if (calm || mode === 'set') a = va = 0;
    const off = size() * (BEAM.x - .5);
    rig.style.transform = `translate3d(${x - off}px,0,0) rotate(${a}rad)`;
    const up = mode === 'set' ? Math.min(1, (now - t0) / 1400) ** 2 * innerHeight : 0;     // the empty hook goes home
    cable.style.height = Math.max(0, y + 44 - up) + 'px'; hook.style.top = y + 40 - up + 'px'; load.style.top = y + 40 + 'px';
    requestAnimationFrame(frame);
  }
  function land(g) {
    const off = x + Math.sin(-a) * (y + size() * .7) - g.x, allow = g.w * (.07 + miss * .03);
    if (calm || Math.abs(off) < allow) {
      mode = 'set'; t0 = performance.now(); document.body.classList.add('done'); clank.play().catch(() => {});
      note.textContent = miss ? `Down on try ${miss + 1}. That is the shift done.` : 'Down on the first try. That is the shift done.'; btn.textContent = 'Lift it again'; btn.disabled = false;
    } else { miss++; mode = 'ready'; note.textContent = off < 0 ? 'Too far left. Try again.' : 'Too far right. Try again.'; btn.disabled = false; }
    lift = 0;
  }
  btn.addEventListener('click', () => {
    if (mode === 'set') { mode = 'ready'; miss = 0; t0 = performance.now(); document.body.classList.remove('done'); btn.textContent = 'Lower'; note.textContent = 'Lower it when it swings over the gap.'; return; }
    if (mode !== 'ready') { finish.scrollIntoView(); return; }
    mode = 'drop'; lift = 0; btn.disabled = true;
  });
  requestAnimationFrame(frame);
})();
