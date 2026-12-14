/* Shared by every page: scale, header + phone menu, footer, motion helpers, works data,
   "back to where I was", and the scroll helper (phones scroll inside <body>, not the window) */
(() => {
const root = document.documentElement;
const PHONE = matchMedia('(max-width: 600px)');
let lastW = 0;
const fit = () => {
  if (innerWidth === lastW) return;            // ignore height-only resizes (browser bars sliding)
  lastW = innerWidth;
  root.style.setProperty('--s', innerWidth / 1440);
  root.style.setProperty('--ms', innerWidth / 393);
};
fit(); addEventListener('resize', fit);

const page = location.pathname.split('/').pop() || 'index.html';

/* ---------- header (same on every page) ---------- */
const here = { 'index.html': 'Home', 'archive.html': 'Index', 'map.html': 'Map', 'tickets.html': 'Tickets' }[page];
// [label, page, left edge in the 1440 header (Figma component "Header")]
const NAV = [['Home', 'index.html', 946], ['Index', 'archive.html', 1074.3], ['Map', 'map.html', 1199.7], ['Tickets', 'tickets.html', 1313]];
const navLinks = cls => NAV.map(([n, h, x]) =>
  `<a href="${h}" class="${cls}${n === here ? ' here' : ''}${n === 'Tickets' ? ' nav-tickets' : ''}" style="--x:${x}px">${n}</a>`).join('');
const LOGO = `<img src="assets/logo.svg" alt="方" width="39.28" height="39.28" style="width:100%;height:100%">`;
const FOOT = `<div class="foot"><a class="t" href="https://yicongjackzhu.com/" target="_blank" rel="noopener">Designed by Yicong (Jack) Zhu</a><span class="t">© 2026</span></div>`;
document.write(`
<header id="header">
  <div class="bar">
    <a class="logo refresh" href="index.html" id="refresh" aria-label="Rules of the Square — home">${LOGO}</a>
    <nav class="dy t">${navLinks('')}</nav>
  </div>
  <div class="mbar">
    <a class="logo refresh abs" href="index.html" aria-label="Rules of the Square — home">${LOGO}</a>
  </div>
  <button id="burger" aria-label="Open menu" aria-expanded="false" aria-controls="menu"><i></i><i></i><i></i></button>
  <div class="fade"></div>
</header>
<div id="menu" role="dialog" aria-modal="true" aria-label="Menu">
  <div class="mtop"></div>
  <nav>${navLinks('t')}</nav>
  <div class="mfwrap"><div class="mf">${FOOT}</div></div>
</div>
<div class="bottom-fade" aria-hidden="true"></div>`);

/* ---------- motion helpers (all ease-in-out) ---------- */
const ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
const wait = ms => new Promise(r => setTimeout(r, ms));
const tween = (ms, fn) => new Promise(res => {
  const t0 = performance.now();
  const step = now => { const p = Math.min(1, (now - t0) / ms); fn(ease(p)); p < 1 ? requestAnimationFrame(step) : res(); };
  requestAnimationFrame(step);
});
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const once = (el, fn, threshold = .25) => {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(); } }), { threshold });
  io.observe(el);
};
/* wrap runs of Chinese / Japanese / Korean in .cjk so they set in Chiron Sung HK */
const cjk = s => s.replace(/([ᄀ-ᇿ　-ヿ㄰-㆏㐀-鿿가-힯＀-￯]+(?:[ ，、][ᄀ-ᇿ　-ヿ㄰-㆏㐀-鿿가-힯＀-￯]+)*)/g, '<span class="cjk">$1</span>');

/* ---------- the square-frame mark: one square → four corners → character ---------- */
// el: .mark box (130×130) holding 4 .sq and a .char
const buildMark = (el, ch) => {
  el.sqs = [[0, 0], [120, 0], [0, 120], [120, 120]].map(([x, y]) => {
    const d = document.createElement('div');
    d.className = 'sq'; d.style.left = x + 'px'; d.style.top = y + 'px';
    d.style.transform = `translate(${60 - x}px, ${60 - y}px)`;          // start stacked in the middle
    el.appendChild(d); return d;
  });
  const c = document.createElement('p');
  c.className = 'char abs t'; c.textContent = ch; c.style.left = '32px'; c.style.top = '42px';
  el.appendChild(c); el.ch = c;
};
const playMark = async el => {
  el.sqs.forEach(d => d.classList.add('on'));
  await wait(420);
  el.sqs.forEach(d => d.style.transform = 'translate(0,0)');
  await wait(720);
  el.ch.classList.add('in');
};
const showMark = el => { el.sqs.forEach(d => { d.classList.add('on'); d.style.transform = 'translate(0,0)'; }); el.ch.classList.add('in'); };

/* ---------- the ten works ---------- */
// m = top of the maker line; c = [top, width] of the paragraph; two = two-line title
const WORKS = [
  { slug: 'niu-beer', n: 1, part: 0, img: 'niu-beer.jpg', h: 541, title: 'Niu Beer Spring Festival', m: 300, c: [552, 480],
    maker: 'NiceLab Studio', date: '2020', place: 'Beijing, China', medium: 'Digital', lang: 'Chinese',
    text: 'A Spring Festival poster for a beer brand that stacks the blessing 萬事如意 into heavy blocks, with pinyin and coin-like circles locked to the same grid. It opens In the Square: each character fills its frame edge to edge. This is the rule at its strongest, order you can read.' },
  { slug: 'yuitakada', n: 2, part: 0, img: 'yuitakada.jpg', h: 556, title: 'Yuitakada', m: 300, c: [552, 480],
    maker: 'Liu Hen', date: '2019', place: 'China', medium: 'Digital', lang: 'Simplified Chinese',
    text: 'A flower-exhibition poster where text runs both vertically and horizontally. It belongs In the Square because every character keeps its own square, which is what lets the layout turn in two directions without falling apart. The square is the reason Chinese can be read either way.' },
  { slug: 'lunch-combo', n: 3, part: 0, img: 'lunch-combo.jpg', h: 427, title: 'Lunch Combo in<br>Year of the Boar', two: true, m: 334, c: [552, 480],
    maker: 'Fictionist × Valen Lim × Ana Tomy', date: '2019', place: 'Kuala Lumpur & Petaling Jaya, Malaysia', medium: 'Print (red envelopes)', lang: 'English / Traditional Chinese',
    text: 'Red envelopes dressed as a tin of luncheon meat and a pack of instant noodles. In the Square, the characters sit in tidy label boxes, like on any supermarket shelf. Made in Malaysia, it shows the rule travels with the language: wherever Chinese is printed, the square comes along.' },
  { slug: 'eight-immortals', n: 4, part: 0, img: 'eight-immortals.jpg', h: 249, title: '8 Immortals’ Colours', m: 314, c: [580, 539],
    maker: 'Where’s Gut Studio', date: '2020', place: 'Kuala Lumpur, Malaysia', medium: 'Digital, print (booklet)', lang: 'English / Traditional Chinese',
    text: 'The saying 八仙過海，各顯神通 in wide, blocky characters read right to left, under a strip of comic panels. In the Square, every immortal gets a frame just as every character does. The same grid holds pictures and words, so order works the same way for both.' },
  { slug: 'jijiji', n: 5, part: 1, img: 'jijiji.jpg', h: 542, title: '集集集度放空學校', m: 314, c: [580, 480],
    maker: 'Dyna Font', date: '2022', place: 'Jiji, Taiwan', medium: 'Digital', lang: 'Traditional Chinese',
    text: 'An event poster from a Taiwanese type foundry, where sharp strokes and wobbly curves pull each character out of shape. It opens Breaking the Square: the frame is still there, but the strokes start to drift. The break begins inside the rule, not outside it.' },
  { slug: 'chun-bu-wu', n: 6, part: 1, img: 'chun-bu-wu.jpg', h: 513, title: '春不误一良三', m: 314, c: [580, 480],
    maker: 'Artist unknown', date: '2023', place: 'Guangdong Province, China', medium: 'Digital', lang: 'Simplified Chinese',
    text: 'Highlighter-orange brush calligraphy runs across a photograph. In Breaking the Square it stands for the oldest way out of the box: cursive brushwork, which never sat neatly in a grid. The square is the rule; the brush is the freedom the rule always allowed.' },
  { slug: 'ham-poster', n: 7, part: 1, img: 'ham-poster.jpg', h: 505, title: 'Ham Poster', m: 314, c: [580, 480],
    maker: '彭卡爆', date: '2022', place: 'Shenzhen, Guangdong Province, China', medium: 'Digital', lang: 'English / Traditional Chinese',
    text: '火腿 (ham) is drawn in huge looping strokes that run off the edge, while the small text below stays in neat Hei-style blocks. In Breaking the Square, one poster holds the rule and the break side by side, the same tension the whole exhibition is about.' },
  { slug: 'hangul-poster', n: 8, part: 2, img: 'hangul-poster.jpg', h: 543, title: '한글 (Hangul) Poster', m: 300, c: [552, 480],
    maker: 'Yangjin Kim', date: '2014', place: 'Seoul, South Korea', medium: 'Digital', lang: 'Korean',
    text: 'The word 한글 drawn in parallel lines. It opens Beyond the Square: Hangul letters were invented, not borrowed from Chinese, yet they are stacked into square syllable blocks so they can sit beside Chinese characters. The square traveled even where the characters did not.' },
  { slug: 'everyone-is-a-master', n: 9, part: 2, img: 'everyone-is-a-master.jpg', h: 543, title: '全員巨匠!<br>(Everyone is a master!)', two: true, m: 334, c: [552, 480],
    maker: 'Mitsubishi Ichigokan Museum', date: '2018', place: 'Marunouchi, Tokyo, Japan', medium: 'Digital', lang: 'English / Japanese',
    text: 'Huge yellow katakana spell out painters’ names, with paintings set into the grid where some letters would be. Beyond the Square, Japanese keeps the grid it inherited from Chinese, and here an image takes a character’s place in it. The square becomes a container for anything.' },
  { slug: 'ggol-ggol-ggol', n: 10, part: 2, img: 'ggol-ggol-ggol.jpg', h: 543, title: '꼴꼴꼴한글디자인', m: 314, c: [580, 480],
    maker: 'Everyday Practice', date: '2015', place: 'Seoul, South Korea', medium: 'Digital', lang: 'English / Korean',
    text: 'For a show of Hangul typefaces, the word 꼴 (“form”) is repeated and redrawn. Beyond the Square, it tests how many ways a Korean syllable can fill its square. It closes the exhibition where it began: with a box, a rule, and a letter learning to live in it.' },
];

/* ---------- scroll helper ----------
   On phones <body> is the scroller; on desktop the window is. Never call
   window.scrollTo / scrollY directly — go through these. */
const scroller = () => PHONE.matches ? document.body : (document.scrollingElement || root);
const pageY = () => scroller().scrollTop;
const viewH = () => PHONE.matches ? document.body.clientHeight : innerHeight;
const scrollPage = (y, smooth) => scroller().scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' });
const onPageScroll = fn => { addEventListener('scroll', fn, { passive: true }); document.body.addEventListener('scroll', fn, { passive: true }); };
const scale = () => parseFloat(getComputedStyle(root).getPropertyValue(PHONE.matches ? '--ms' : '--s'));
// an element's top in canvas pixels (desktop 1440 / phone 393 units), measured from the page top
const canvasTop = el => (el.getBoundingClientRect().top + pageY()) / scale();

/* ---------- phone menu ---------- */
const menu = document.getElementById('menu'), burger = document.getElementById('burger');
let menuTimer;
const openMenu = () => {
  clearTimeout(menuTimer);
  menu.classList.add('show'); root.classList.add('menu-open');
  burger.setAttribute('aria-expanded', 'true'); burger.setAttribute('aria-label', 'Close menu');
  requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('open')));
};
const closeMenu = (instant) => {
  if (!menu.classList.contains('show')) return;
  if (!root.classList.contains('menu-open') && !instant) return;
  menu.classList.remove('open'); root.classList.remove('menu-open');
  burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu');
  const done = () => menu.classList.remove('show');
  clearTimeout(menuTimer);
  instant ? done() : (menuTimer = setTimeout(done, 360));
};
// the three lines turn into the × (CSS), and back
burger.addEventListener('click', () => root.classList.contains('menu-open') ? closeMenu() : openMenu());
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('show')) { e.stopImmediatePropagation(); closeMenu(); } }, true);

/* ---------- smooth page changes ----------
   Internal links fade the page out before leaving; every page fades in (common.css).
   Arriving by an internal link is remembered, so Home can skip its intro —
   only the 方 logo (or a fresh visit / refresh) plays it. */
const internal = sessionStorage.getItem('nav') === '1';
sessionStorage.removeItem('nav');
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search && url.hash)) return;
  if (a.classList.contains('refresh')) sessionStorage.removeItem('nav'); else sessionStorage.setItem('nav', '1');
  e.preventDefault();
  root.classList.add('leaving');
  setTimeout(() => { location.href = a.href; }, 360);
});
// coming back through the browser's back/forward cache: undo the fade-out, close the menu
addEventListener('pageshow', e => { if (e.persisted) { root.classList.remove('leaving'); closeMenu(true); } });

/* ---------- "back to where I was" ----------
   Opening a work remembers the page and scroll position it was opened from;
   the work's × returns there, and that page skips its intro and restores the scroll. */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="work.html"]');
  if (a) sessionStorage.setItem('ret', JSON.stringify({ url: page, y: pageY() / scale(), phone: PHONE.matches }));
}, true);
const takeRestore = () => {
  const r = JSON.parse(sessionStorage.getItem('restore') || 'null');
  if (!r || r.url !== page) return null;
  sessionStorage.removeItem('restore');
  return r.phone === PHONE.matches ? r.y : 0;   // canvas pixels (unscaled)
};
// jump without motion, then re-enable transitions
const restoreTo = y => {
  root.classList.add('instant');
  history.scrollRestoration = 'manual';
  const go = () => scrollPage((typeof y === 'function' ? y() : y) * scale());   // y may be a function, re-read after fonts load
  go(); requestAnimationFrame(go);
  document.fonts.ready.then(() => { go(); setTimeout(() => root.classList.remove('instant'), 60); });
};

/* ---------- footer on every page (desktop + phone canvas) ---------- */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.canvas, .mcanvas').forEach(c => { if (!c.querySelector(':scope > .foot')) c.insertAdjacentHTML('beforeend', FOOT); });
});

/* ---------- switching between phone and desktop layouts (window resize / rotation) ---------- */
const modeFns = [];
const onMode = fn => modeFns.push(fn);
PHONE.addEventListener('change', () => { closeMenu(true); lastW = 0; fit(); modeFns.forEach(fn => fn(PHONE.matches)); });

window.SQ = { internal, ease, wait, tween, reduce, once, cjk, buildMark, playMark, showMark, WORKS, page,
  takeRestore, restoreTo, PHONE, scroller, pageY, viewH, scrollPage, onPageScroll, scale, canvasTop, onMode, closeMenu };
})();
