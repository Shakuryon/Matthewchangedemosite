document.documentElement.classList.add('js');
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Glowing spores, clustered like the cave floor */
$$('.spores').forEach(box => {
  const total = +box.dataset.count;
  const clusters = Array.from({ length: 9 }, () => [Math.random() * 100, Math.random() * 100]);
  for (let i = 0; i < total; i++) {
    const [cx, cy] = clusters[i % clusters.length];
    const dot = document.createElement('i');
    const size = Math.random() * 5 + 2;
    const x = cx + (Math.random() - .5) * 16;
    const y = cy + (Math.random() - .5) * 10;
    // ripple: spores nearer the center light up first
    const delay = Math.hypot(x - 50, y - 50) / 60;
    dot.style.cssText = `left:${x}%;top:${y}%;width:${size}px;height:${size}px;animation-delay:${delay}s`;
    box.appendChild(dot);
  }
});

/* Rest the spores that are off screen */
const sleeper = new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)));
$$('.spores').forEach(box => sleeper.observe(box));

const preloader = $('#preloader');
setTimeout(() => preloader.classList.add('done'), calm ? 400 : 2200);

/* Mobile menu */
const menu = $('.menu'), links = $('#links');
const setMenu = open => { links.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
links.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

/* Gloved hand points at whatever is selected */
const glove = $('#glove');
let target = null;
function place() {
  if (!target) return glove.classList.remove('on');
  const r = target.getBoundingClientRect();
  const y = r.top + r.height / 2;
  glove.style.translate = `${Math.max(2, r.left - 48)}px ${y - 18}px`;
  glove.classList.add('on');
}
['pointerover', 'focusin'].forEach(type => document.addEventListener(type, e => { target = e.target.closest('.pick'); place(); }));
document.addEventListener('pointerleave', () => { target = null; place(); });
addEventListener('scroll', () => { if (target) { target = null; place(); } }, { passive: true });

/* Demo players: drop a file path into each <audio src="">. */
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const tracks = $$('.track');
function showOnPad(track, state) {
  if (!track.closest('.reels')) return;
  $('#padName').textContent = track.dataset.name;
  $('#padState').textContent = state;
}
tracks.forEach(track => {
  const audio = $('audio', track), button = $('.play', track), seek = $('.seek', track), flag = $('.flag', track), time = $('.time', track);
  const ready = !!audio.getAttribute('src');
  flag.textContent = ready ? 'Ready!' : 'Coming soon';
  const set = playing => {
    track.classList.toggle('playing', playing);
    $('.engine').classList.toggle('is-playing', !!$('.track.playing'));
    button.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} ${track.dataset.name} demo`);
    if (ready) flag.textContent = playing ? 'Playing!' : 'Ready!';
  };
  button.addEventListener('click', () => {
    if (!ready) { showOnPad(track, 'Coming soon'); return; }
    if (audio.paused) {
      tracks.forEach(t => t !== track && $('audio', t).pause());
      audio.play().catch(() => { flag.textContent = 'File not found'; });
    } else audio.pause();
  });
  track.addEventListener('pointerenter', () => { if (!$('.reels .playing')) showOnPad(track, 'Selected'); });
  audio.addEventListener('play', () => { set(true); showOnPad(track, 'Now Playing'); });
  audio.addEventListener('pause', () => { set(false); showOnPad(track, 'Selected'); });
  audio.addEventListener('loadedmetadata', () => { seek.disabled = false; time.textContent = fmt(audio.duration); });
  audio.addEventListener('timeupdate', () => { if (audio.duration) { seek.value = audio.currentTime / audio.duration * 100; time.textContent = fmt(audio.currentTime); } });
  audio.addEventListener('ended', () => { audio.currentTime = 0; set(false); });
  seek.addEventListener('input', () => { audio.currentTime = seek.value / 100 * audio.duration; });
});

/* Mentor roster */
const cats = $$('.cat'), rosters = $$('.roster');
function pickCat(i) {
  cats.forEach((c, n) => { c.classList.toggle('is-on', n === i); c.setAttribute('aria-pressed', n === i); });
  rosters.forEach((r, n) => r.classList.toggle('is-on', n === i));
}
cats.forEach((c, i) => c.addEventListener('click', () => pickCat(i)));
pickCat(0);

/* Rune Garden: pick a category, then open one title at a time */
const tabs = $$('button.tab'), quests = $$('.quest');
function showGroup(key) {
  tabs.forEach(t => { t.classList.toggle('is-on', t.dataset.f === key); t.setAttribute('aria-pressed', t.dataset.f === key); });
  $$('.group').forEach(g => { g.hidden = g.dataset.g !== key; });
  quests.forEach(q => { q.open = false; });
}
tabs.forEach(t => t.addEventListener('click', () => showGroup(t.dataset.f)));
showGroup('games');
quests.forEach(q => q.addEventListener('toggle', () => {
  if (!q.open) return;
  quests.forEach(o => { if (o !== q) o.open = false; });
  target = null; place();
  const top = q.getBoundingClientRect().top;
  if (top < 80 || q.getBoundingClientRect().bottom > innerHeight) scrollBy({ top: top - 90, behavior: calm ? 'auto' : 'smooth' });
}));

/* Floor map lights up the room you are in */
const nodes = $$('.map a');
const rooms = new IntersectionObserver(list => list.forEach(e => {
  if (e.isIntersecting) nodes.forEach(n => n.classList.toggle('here', n.dataset.sec === e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('main section').forEach(s => rooms.observe(s));

/* Contact form opens the visitor's email app (demo has no server) */
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(e.target);
  const body = `${d.get('message')}\n\nFrom: ${d.get('name')} (${d.get('email')})`;
  location.href = `mailto:matthewchangVO@gmail.com?subject=${encodeURIComponent(d.get('subject'))}&body=${encodeURIComponent(body)}`;
});

/* Placeholder styling if an image can't load */
/* Placeholder styling if an image can't load */
$$('main img').forEach(img => {
  const miss = () => img.classList.add('missing');
  img.addEventListener('error', miss);
  if (img.complete && !img.naturalWidth && img.loading !== 'lazy') miss();
});
