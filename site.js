const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = one('.menu');
const nav = one('nav');

function toggleNav(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.onclick = () => toggleNav(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleNav(false);
});
function highlightNav() {
  const links = all('nav a[href^="#"]');
  const current = links.findLast(a => one(a.hash).getBoundingClientRect().top <= 140);
  const downloading = one('#download').getBoundingClientRect().top < innerHeight * .55;
  links.forEach(a => {
    if (a === current && !downloading) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll', highlightNav, {passive:true});
highlightNav();

// The static mirror uses the same catalog check as the main site.
async function showAppStore() {
  if (location.protocol === 'file:') return;
  const origin = location.hostname === 'pepealonso95.github.io' ? 'https://bighuntraiders.com' : '';
  const slot = one('.app-store');
  try {
    const response = await fetch(origin + '/api/app-store', { referrerPolicy: 'no-referrer' });
    const { available } = await response.json();
    if (response.ok && available === false) return;
    if (!response.ok || available !== true) throw new Error('Store unavailable');
    const badge = slot.querySelector('template').content.cloneNode(true);
    one('.systems a').href = badge.querySelector('a').href;
    slot.replaceChildren(badge);
  } catch {
    slot.textContent = 'App Store status unavailable';
  }
}
showAppStore();

const sparks = one('.sparks');
for (let i = 1; i <= 22; i++) {
  const fleck = document.createElement('i');
  fleck.style.left = (i * 37 % 100) + '%';
  fleck.style.bottom = (i * 29 % 55) + '%';
  fleck.style.animationDelay = -i * 1.37 + 's';
  fleck.style.animationDuration = (8 + i % 6) + 's';
  sparks.append(fleck);
}

const track = one('.track');
const cards = all('.mode');
const pager = one('.pager');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
function stride() {
  return Math.max(1, cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left);
}
function pageCount() {
  const extra = Math.max(0, track.scrollWidth - track.clientWidth);
  return Math.min(cards.length, 1 + Math.round(extra / stride()));
}
function currentPage() {
  return Math.max(0, Math.min(pageCount() - 1, Math.round(track.scrollLeft / stride())));
}
function pageTo(index) {
  track.scrollTo({ left: stride() * index, behavior: reduceMotion.matches ? 'instant' : 'smooth' });
}
function updatePager() {
  if (!track.clientWidth) return;
  const count = pageCount(), page = currentPage();
  if (pager.children.length !== count) {
    pager.replaceChildren();
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('button');
      dot.setAttribute('aria-label', 'Show modes starting with ' + cards[i].querySelector('span').textContent);
      dot.onclick = () => pageTo(i);
      pager.append(dot);
    }
  }
  [...pager.children].forEach((button, i) => {
    if (i === page) button.setAttribute('aria-current','true');
    else button.removeAttribute('aria-current');
  });
  one('#modes .prev').disabled = page === 0;
  one('#modes .next').disabled = page === count - 1;
}
one('#modes .prev').onclick = () => pageTo(currentPage()-1);
one('#modes .next').onclick = () => pageTo(currentPage()+1);
track.addEventListener('scroll', updatePager, {passive:true});
new ResizeObserver(updatePager).observe(track);
updatePager();

const modes = [
  ['Hunt monsters, loot treasure and upgrade your armor. Track down your crew’s Keepers and offer their relics at Sunfall Ruins to wake the Sovereign.',
   'Bring the Sovereign’s head to your village circle to win. If your rivals claim it first, intercept their carrier and steal it before they get home.'],
  ['Choose Classic or the smaller Four Winds island in Local play. Online games use Classic. Both crews race to offer five shared relics at Sunfall Ruins.',
   'Defeat the Sovereign and carry the trophy home. If the carrier falls, either crew can grab it.'],
  ['Explore Tempest Island alone or with up to three friends. Follow the tracks to a Keeper in each of nine regions.',
   'Make your offering at Sunfall Ruins, face the Sovereign together and carry the trophy back to the village.'],
  ['Choose 2v2, 3v3 or 4v4. The first team to score 12 knockouts wins the arena.',
   'A downed teammate can still return. Hold the interact button nearby to revive them while a friend covers you.'],
  ['Try all 15 Raiders offline at level eight. Switch Raiders with C or D-pad left and try their skills against the targets.',
   'Compare a standing hit with a moving hit, then hold the attack to charge it. Watch your stamina and save enough for a dodge.']
];

const viewer = one('#viewer');
const content = one('.content');
const heading = one('#viewer-title');
const shots = all('.shots img');
const heroFilm = one('#hero-trailer');
const heroToggle = one('.hero-toggle');
let inView = false;
let wantFilm = !reduceMotion.matches;

function updateFilmControl() {
  const paused = heroFilm.paused;
  heroToggle.setAttribute('aria-label', paused ? 'Play silent trailer' : 'Pause trailer');
  heroToggle.querySelector('use').setAttribute('href', paused ? '#play' : '#pause');
}
function syncFilm() {
  if (!wantFilm || !inView || document.hidden || viewer.open) {
    heroFilm.pause();
    return;
  }
  heroFilm.muted = true;
  if (!heroFilm.src) heroFilm.src = heroFilm.dataset.src;
  heroFilm.play().catch(updateFilmControl);
}
heroFilm.addEventListener('play', updateFilmControl);
heroFilm.addEventListener('pause', updateFilmControl);
heroToggle.onclick = () => {
  wantFilm = heroFilm.paused;
  syncFilm();
};
reduceMotion.addEventListener('change', () => {
  wantFilm = !reduceMotion.matches;
  syncFilm();
});
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  syncFilm();
}).observe(heroFilm);
document.addEventListener('visibilitychange', syncFilm);

let photo = 0;
function openViewer(type, title, ...children) {
  viewer.dataset.type = type;
  heading.textContent = title;
  viewer.querySelector('.arrows')?.remove();
  content.replaceChildren(...children);
  viewer.showModal();
  syncFilm();
}
viewer.addEventListener('close', () => {
  const video = viewer.querySelector('video');
  if (video) {
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
  content.replaceChildren();
  syncFilm();
});
one('.close').onclick = () => viewer.close();
viewer.onclick = event => {
  if (event.target === viewer) {
    const box = viewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) viewer.close();
  }
};
cards.forEach((card, index) => {
  card.onclick = () => {
    const copy = document.createElement('div');
    copy.className = 'copy';
    modes[index].forEach(text => {
      const p = document.createElement('p');
      p.textContent = text;
      copy.append(p);
    });
    const guide = document.createElement('a');
    guide.href = index === 4 ? '#controls' : '#how-to-play';
    guide.textContent = 'How to play →';
    guide.onclick = () => {
      viewer.close();
      showLesson(index === 4 ? 'controls' : index === 0 || index === 2 ? 'start' : 'friends');
    };
    copy.append(guide);
    openViewer('mode', card.querySelector('span').textContent, card.querySelector('img').cloneNode(), copy);
  };
});
function showLesson(id) {
  all('[data-page]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.page === id)));
  all('.lesson').forEach(page => page.hidden = page.id !== id);
}
all('[data-page]').forEach(button => {
  button.onclick = () => {
    showLesson(button.dataset.page);
    const hash = button.dataset.page === 'controls' ? '#controls' : '#how-to-play';
    history.replaceState(null, '', hash);
  };
});
function locateGuide() {
  if (location.hash === '#controls') {
    showLesson('controls');
    one('#how-to-play').scrollIntoView({behavior: 'instant'});
  }
}
addEventListener('hashchange', locateGuide);
locateGuide();
all('[data-film]').forEach(button => {
  button.onclick = () => {
    const video = document.createElement('video');
    const trailer = button.dataset.film === 'trailer';
    video.controls = true;
    video.playsInline = true;
    video.src = 'media/' + button.dataset.film + '.mp4';
    video.poster = trailer ? 'media/share.jpg' : 'media/05-Waterfall.webp';
    const fallback = document.createElement('a');
    fallback.href = video.src;
    fallback.textContent = 'Open video';
    video.append(fallback);
    openViewer('film', trailer ? 'Big Hunt Raiders • Trailer' : 'Combat with Ardan', video);
    video.play().catch(() => { /* Native controls remain available. */ });
  };
});

function showPhoto(index) {
  photo = (index + shots.length) % shots.length;
  heading.textContent = shots[photo].alt;
  const img = shots[photo].cloneNode();
  img.src = shots[photo].dataset.full;
  img.fetchPriority = 'high';
  content.replaceChildren(img);
}
shots.forEach((shot, index) => {
  shot.parentNode.onclick = () => {
    openViewer('gallery', shot.alt);
    const arrows = one('#modes .arrows').cloneNode(true);
    [...arrows.children].forEach((btn,i) => {
      btn.disabled = false;
      btn.setAttribute('aria-label',i ? 'Next screenshot' : 'Previous screenshot');
      btn.onclick = () => showPhoto(photo + (i ? 1 : -1));
    });
    viewer.querySelector('.close').before(arrows);
    showPhoto(index);
  };
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleNav(false);
    menu.focus();
  }
  if (viewer.open && viewer.dataset.type === 'gallery') {
    if (event.key === 'ArrowLeft') showPhoto(photo - 1);
    if (event.key === 'ArrowRight') showPhoto(photo + 1);
  }
});
