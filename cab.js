// The cab section: pick a vehicle, load the game into the stage, follow what it reports. site.py fills in the vehicles.
(() => {
  const V = {"forklift": {"name": "Forklift", "ep": "Warehouse Racking", "goal": "Rack four pallets on marked shelves", "keys": "W S drive, A D steer, up and down arrows move the forks. Space sets the forks to the shelf."}, "wheel_loader": {"name": "Wheel loader", "ep": "Quarry Loading", "goal": "Fill the haul truck with rock", "keys": "W S drive, A D steer. Space raises the bucket, E dumps it."}, "fire_truck": {"name": "Fire truck", "ep": "Alley Fire", "goal": "Put out five burning windows", "keys": "W A S D aim the ladder. Hold the up arrow to spray."}, "sky_crane": {"name": "Cargo helicopter", "ep": "Rooftop Delivery", "goal": "Set the radio mast and observatory on their roofs", "keys": "W A S D fly, up and down arrows change height. Space works the hook."}, "icebreaker": {"name": "Icebreaker", "ep": "Frozen In", "goal": "Free two ships from the ice", "keys": "W S engine, A D steer."}, "lunar_crane": {"name": "Moon crane", "ep": "First Module", "goal": "Place three modules in low gravity", "keys": "W A S D move the boom, up and down arrows the rope. Space works the hook."}}, $ = s => document.querySelector(s);
  const cab = $('#cab'), stage = $('#stage'), start = $('#start'), btn = $('#drive'), size = $('#size'), leave = $('#leave'), poster = $('#poster');
  let id = 'forklift', frame = null, state = 'idle';               // idle, load, drive, done
  const phone = () => innerWidth < innerHeight;
  const the = () => V[id].name.toLowerCase().replace('moon', 'Moon');
  const send = m => frame && frame.contentWindow.postMessage(m, location.origin);
  function show(next) {
    state = next; cab.dataset.state = next;
    start.hidden = next === 'drive'; leave.hidden = next !== 'load'; btn.hidden = next === 'load';
    document.documentElement.classList.toggle('driving', next !== 'idle' && phone());
    if (next === 'idle') { btn.textContent = 'Drive the ' + the(); size.textContent = frame ? '' : '24 MB download'; }
  }
  function pick(to) {
    id = to; const v = V[id];
    document.querySelectorAll('.pick button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
    $('#postall').srcset = `img/cab_${id}_tall.webp`; poster.src = `img/cab_${id}_wide.webp`; poster.alt = `View from the ${the()} cab`;
    $('#ep').textContent = v.ep; $('#goal').textContent = v.goal + '.'; $('#keys').textContent = v.keys;
    if (state === 'drive') { send({play: id}); frame.focus(); } else if (state === 'load') send({play: id}); else show('idle');
  }
  function drive() {
    if (frame && frame.dataset.ready) { send({play: id}); show('drive'); frame.focus(); return; }
    show('load'); size.textContent = 'Loading 0%';
    if (frame) { send({play: id}); return; }
    frame = document.createElement('iframe'); frame.title = 'Heavy Shift'; frame.allow = 'autoplay; fullscreen'; frame.src = 'play/?m=' + id; stage.insertBefore(frame, start);
  }
  function out() { send({pause: 1}); show('idle'); btn.focus({preventScroll: true}); }
  addEventListener('message', e => {
    if (!frame || e.source !== frame.contentWindow || e.origin !== location.origin) return;
    const m = e.data;
    if (m.t === 'load' && state === 'load') size.textContent = m.v < 1 ? `Loading ${Math.round(m.v * 100)}%` : 'Starting';
    if (m.t === 'ready') { frame.dataset.ready = 1; if (state === 'load') { show('drive'); send({play: id}); frame.focus(); } else send({pause: 1}); }
    if (m.t === 'close') out();
    if (m.t === 'done') { show('done'); btn.textContent = 'Drive it again'; size.textContent = `${V[id].ep} done in ${Math.floor(m.seconds / 60)}:${String(m.seconds % 60).padStart(2, '0')} with ${m.stars} of 3 stars. The other episodes are in the game.`; btn.focus({preventScroll: true}); }
    if (m.t === 'error') { frame.remove(); frame = null; show('idle'); size.textContent = 'This browser cannot run the game.'; }
  });
  btn.addEventListener('click', drive); leave.addEventListener('click', out);
  document.querySelectorAll('.pick button').forEach(b => b.addEventListener('click', () => pick(b.dataset.id)));
  document.querySelectorAll('[data-drive]').forEach(a => a.addEventListener('click', () => { pick(a.dataset.drive); }));
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && state === 'drive' && !phone()) out(); }).observe(stage);
  pick(id);
})();
