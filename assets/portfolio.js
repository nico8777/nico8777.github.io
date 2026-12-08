const english = document.documentElement.lang === 'en';
const storeState = english ? 'On Google Play' : 'Su Google Play';
const previews = {
  trovaauto: {
    name: 'Trova Auto', state: storeState, href: '#trovaauto',
    shots: english ? [
      ['assets/find-my-car-home.webp', 'Trova Auto home screen with parking controls'],
      ['assets/find-my-car-saved.webp', 'Saved parking spots in Trova Auto'],
      ['assets/find-my-car-timer.webp', 'Dialog for setting the parking timer']
    ] : [
      ['assets/screen1.jpg', 'Schermata principale di Trova Auto'],
      ['assets/screen2.jpg', 'Condivisione delle foto del parcheggio'],
      ['assets/screen3.jpg', 'Selezione della durata del parchimetro']
    ]
  },
  bingo: {
    name: 'Family Bingo', state: storeState, href: '#family-bingo',
    shots: [
      ['assets/bingo-1.webp', english ? 'Family Bingo prize summary' : 'Riepilogo delle vincite di Family Bingo'],
      ['assets/bingo-2.webp', english ? 'Family Bingo draw settings' : 'Impostazioni delle estrazioni di Family Bingo']
    ]
  },
  scootdash: {
    name: 'ScootDash GPS', state: english ? 'In testing' : 'Progetto in test', href: '#scootdash',
    shots: [['assets/scootdash-preview.webp', english ? 'Navigation in ScootDash GPS' : 'Navigazione in ScootDash GPS']]
  }
};

const previewChoices = document.querySelector('.preview-choices');
const previewButtons = [...previewChoices.querySelectorAll('button')];
const previewImage = document.querySelector('#preview-image');
const previewName = document.querySelector('#preview-name');
const previewState = document.querySelector('#preview-state');
const previewLink = document.querySelector('#preview-link');

previewChoices.hidden = false;
previewChoices.addEventListener('click', event => {
  const button = event.target.closest('[data-preview]');
  if (!button || button.getAttribute('aria-pressed') === 'true') return;

  const app = previews[button.dataset.preview];
  const [src, alt] = app.shots[0];
  previewImage.src = src;
  previewImage.alt = alt;
  previewImage.classList.remove('preview-change');
  requestAnimationFrame(() => previewImage.classList.add('preview-change'));
  previewName.textContent = app.name;
  previewState.textContent = app.state;
  previewLink.href = app.href;
  previewLink.textContent = button.dataset.preview === 'scootdash'
    ? (english ? 'View the test' : 'Scopri il test')
    : (english ? 'Explore the app' : 'Scopri l’app');
  previewButtons.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
});

const gallery = document.querySelector('.gallery');
const galleryImage = gallery.querySelector('.gallery-image');
const galleryCaption = gallery.querySelector('.gallery-caption');
let currentShots = [];
let currentShot = 0;
let galleryOpener;

function showShot(index) {
  currentShot = (index + currentShots.length) % currentShots.length;
  const [src, alt] = currentShots[currentShot];
  galleryImage.src = src;
  galleryImage.alt = alt;
  galleryCaption.textContent = `${currentShot + 1} ${english ? 'of' : 'di'} ${currentShots.length} · ${alt}`;
}

if (typeof gallery.showModal === 'function') {
  document.querySelectorAll('[data-gallery]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      galleryOpener = link;
      const { name, shots } = previews[link.dataset.gallery];
      currentShots = shots;
      gallery.querySelector('h2').textContent = name;
      showShot(0);
      gallery.showModal();
    });
  });
  gallery.querySelectorAll('[data-direction]').forEach(button => {
    button.addEventListener('click', () => showShot(currentShot + Number(button.dataset.direction)));
  });
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showShot(currentShot + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  gallery.addEventListener('click', event => {
    if (event.target !== gallery) return;
    const bounds = gallery.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) gallery.close();
  });
  gallery.addEventListener('close', () => galleryOpener?.focus({ preventScroll: true }));
}

const root = document.documentElement;
const header = document.querySelector('.site-header');
const hero = document.querySelector('.hero');
const testSection = document.querySelector('.test-section');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const reveals = [...document.querySelectorAll('.reveal')].map(element => ({ element }));
const art = [...document.querySelectorAll('.card-art, .beta-art')].map(element => ({ element }));
const particles = [...document.querySelectorAll('.particle')].map(element => ({
  element,
  drift: Number(element.style.getPropertyValue('--drift')),
  inHero: element.parentElement.classList.contains('hero-particles')
}));
const navItems = [...header.querySelectorAll('.primary-nav a')].map(link => ({
  link, element: document.querySelector(link.hash)
}));
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
let frame = 0;
let needsMeasure = true;
let viewport;
let pageTravel;
let headerHeight;
let heroTop;
let testMiddle;
let activeItem;

function layoutTop(element) {
  let top = 0;
  for (let box = element; box; box = box.offsetParent) top += box.offsetTop;
  return top;
}

function measure() {
  viewport = window.innerHeight;
  pageTravel = Math.max(1, root.scrollHeight - viewport);
  headerHeight = header.offsetHeight;
  heroTop = layoutTop(hero);
  testMiddle = layoutTop(testSection) + testSection.offsetHeight / 2;
  for (const item of [...reveals, ...art, ...navItems]) item.top = layoutTop(item.element);
  needsMeasure = false;
}

function draw() {
  frame = 0;
  if (needsMeasure) measure();
  const y = window.scrollY;
  root.style.setProperty('--scroll-progress', clamp(y / pageTravel, 0, 1));

  const visibleItem = y >= pageTravel - 2
    ? navItems.at(-1)
    : navItems.findLast(item => y + headerHeight + 70 >= item.top);
  if (visibleItem !== activeItem) {
    activeItem?.link.removeAttribute('aria-current');
    visibleItem?.link.setAttribute('aria-current', 'location');
    activeItem = visibleItem;
  }
  if (motion.matches) return;

  const heroTravel = clamp(y - heroTop + headerHeight, 0, 550);
  hero.style.setProperty('--background-travel', `${heroTravel * .22}px`);
  hero.style.setProperty('--device-travel', `${heroTravel * -.09}px`);
  const testTravel = clamp(y + viewport / 2 - testMiddle, -600, 600);
  for (const { element, drift, inHero } of particles) {
    const travel = (inHero ? heroTravel : testTravel) * drift;
    element.style.setProperty('--particle-travel', `${travel}px`);
    element.style.setProperty('--particle-turn', `${travel * .25}deg`);
  }

  for (const { element, top } of reveals) {
    const distance = top - y;
    const progress = clamp((viewport * .98 - distance) / Math.min(205, viewport * .31), 0, 1);
    const eased = progress * progress * (3 - 2 * progress);
    const remaining = 1 - eased;
    element.style.setProperty('--reveal-opacity', .12 + .88 * eased);
    element.style.setProperty('--reveal-travel', `${remaining * 48}px`);
    element.style.setProperty('--reveal-scale', 1 - remaining * .055);
  }
  for (const { element, top } of art) {
    const travel = clamp((y + viewport * .58 - top) * -.095, -26, 22);
    element.style.setProperty('--art-travel', `${travel}px`);
  }
}

function scheduleDraw() {
  if (!frame) frame = requestAnimationFrame(draw);
}

function scheduleMeasure() {
  needsMeasure = true;
  scheduleDraw();
}

window.addEventListener('scroll', scheduleDraw, { passive: true });
window.addEventListener('resize', scheduleMeasure);
motion.addEventListener('change', scheduleMeasure);
new ResizeObserver(scheduleMeasure).observe(document.body);
document.querySelectorAll('details').forEach(section => section.addEventListener('toggle', scheduleMeasure));
draw();
root.classList.add('reveal-ready');
