{
const $ = id => document.getElementById(id);

// The scream. Parts inside <use> take no page styles of their own state, so they are moved from here.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const loader = $('loader');
const own = loader.querySelector('.scream use');
const parts = document.getElementById('hood').cloneNode(true);
const inner = document.createElementNS('http://www.w3.org/2000/svg', 'g');
inner.append(...parts.children);
own.replaceWith(inner);
const move = (name, from, shape) => {
  const part = inner.querySelector(name);
  part.style.transformOrigin = from;
  const loud = shape.at(-1);
  if (calm) { part.style.transform = loud; return; }
  // Rest, breathe in, scream, hold, settle.
  part.animate([
    { transform: 'none', offset: 0, easing: 'ease-in-out' }, { transform: shape[0], offset: .24, easing: 'cubic-bezier(.2, 1.4, .5, 1)' }, { transform: loud, offset: .36 },
    { transform: loud, offset: .72, easing: 'ease-in-out' }, { transform: 'none', offset: .92 }, { transform: 'none', offset: 1 },
  ], { duration: 1800, iterations: Infinity });
};
move('.cloth', '512px 156px', ['scale(.93, 1.02)', 'scale(1.2, 1.06)']);
move('.fold', '512px 156px', ['scale(.93, 1.02)', 'scale(1.2, 1.06)']);
move('.face', '512px 306px', ['scale(.98, .98)', 'scale(1.2, 1.27)']);
move('.eyes', '512px 494px', ['translateY(6px) scale(1, .6)', 'translateY(-28px) scale(1.2, 1.15)']);
move('.mouth', '512px 562px', ['scale(.6, .35)', 'translateY(-24px) scale(2.1, 2.05)']);
if (!calm) {
  const shake = [[0, 0], [-9, 3], [8, -4], [-7, -3], [9, 4], [-6, 2], [0, 0]];
  inner.querySelector('.shake').animate([
    { transform: 'none', offset: 0 }, ...shake.map(([x, y], i) => ({ transform: `translate(${x}px, ${y}px)`, offset: .33 + i * .06 })), { transform: 'none', offset: 1 },
  ], { duration: 1800, iterations: Infinity });
}

const hide = () => { loader.classList.add('gone'); inner.getAnimations({ subtree: true }).forEach(a => a.pause()); };
const show = ms => {
  inner.getAnimations({ subtree: true }).forEach(a => { a.currentTime = 0; a.play(); });
  loader.classList.remove('gone');
  setTimeout(hide, ms);
};
loader.addEventListener('click', hide);
$('again').addEventListener('click', () => show(3600));
// One whole scream on the first visit; after that only while the page is really loading.
let seen = false;
try { seen = sessionStorage.getItem('screamed'); sessionStorage.setItem('screamed', '1'); } catch {}
const ready = new Promise(done => document.readyState === 'complete' ? done() : addEventListener('load', done));
Promise.all([ready, new Promise(done => setTimeout(done, seen || calm ? 0 : 1500))]).then(hide);

// The launcher's pages, by night and by day.
const pages = {
  quick: ['One tile sets the whole picture. The six beside it change one thing each.', "The launcher's Quick page: a large preset tile beside tiles for resolution, frame rate, upscaler, frame generation, ray tracing and HDR."],
  picture: ['How big the game draws, how sharp it looks, and how bright.', "The launcher's Picture page: tiles for upscaler quality, sharpening, textures, motion blur and brightness."],
  display: ['Full screen or a window, the language, and whether to skip the intro.', "The launcher's Display page: tiles for the window, performance counter, language, skipping the intro and pause menu extras."],
  controls: ['Play with a controller, a keyboard and mouse, or both at once.', "The launcher's Controls page: tiles for input, mouse speed, button pictures, vibration and vehicle prompt."],
};
let page = 'quick', day = false;
const tabs = [...document.querySelectorAll('[data-page]')];
const draw = () => {
  $('shot').src = `assets/${page}-${day ? 'day' : 'night'}.webp`;
  [$('caption').textContent, $('shot').alt] = pages[page];
  tabs.forEach(t => t.setAttribute('aria-pressed', t.dataset.page === page));
  $('daynight').textContent = day ? 'Dark Mode' : 'Light Mode';
};
tabs.forEach(t => t.addEventListener('click', () => { page = t.dataset.page; draw(); }));
$('daynight').addEventListener('click', () => { day = !day; draw(); });
$('daynight').removeAttribute('aria-pressed');

// A tenth of a second, cut into frames.
const notes = {
  30: 'to draw each frame. This is what most big console games aim for.',
  40: 'to draw each frame, exactly halfway in time between 30 and 60.',
  50: 'to draw each frame, two thirds more pictures than 30.',
  60: 'to draw each frame, half the time a 30 fps game gets.',
  120: 'to draw each frame. Frame generation can help a card get here.',
};
const frames = () => {
  const fps = +document.querySelector('[name=fps]:checked').value;
  $('tenth').innerHTML = '<i><svg viewBox="180 150 664 750"><use href="#hood" width="1024" height="1024"/></svg></i>'.repeat(fps / 10);
  $('tenth').setAttribute('aria-label', `${fps / 10} frames in a tenth of a second`);
  $('ms').textContent = `${(1000 / fps).toFixed(1)} ms`;
  $('msnote').textContent = notes[fps];
};
document.querySelectorAll('[name=fps]').forEach(r => r.addEventListener('change', frames));
frames();

// The table's cells carry their column's name on a phone.
const heads = [...document.querySelectorAll('thead th')].map(h => h.textContent);
document.querySelectorAll('tbody tr').forEach(row => [...row.cells].forEach((c, i) => {
  if (!i) return;
  c.dataset.l = heads[i];
  c.className = c.textContent === 'Yes' ? 'yes' : 'no';
}));
}
