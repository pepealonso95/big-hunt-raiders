// The GitHub Pages mirror and local copies have no Vercel collector.
(() => {
  if (location.hostname !== 'bighuntraiders.com') return;
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };

  // Keep campaign attribution without sending arbitrary query strings or fragments.
  window.va('beforeSend', event => {
    const url = new URL(event.url);
    const query = url.searchParams;
    for (const key of [...query.keys()]) {
      if (!['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].includes(key)) {
        query.delete(key);
      }
    }
    url.hash = '';
    return { ...event, url: url.href };
  });
  const script = document.createElement('script');
  script.src = '/_vercel/insights/script.js';
  document.head.append(script);

  function track(name, data) {
    window.va('event', { name, data });
  }

  function clicked(event) {
    const item = event.target.closest('a,button');
    if (!item || (event.type === 'auxclick' && (event.button !== 1 || !item.href))) return;
    if (item.hash === '#download') {
      track('Download CTA', { placement: item.closest('header') ? 'header' : 'hero' });
      return;
    }
    if (item.hostname === 'apps.apple.com' && item.pathname.endsWith('/id6847435805')) {
      track('Download click', { platform: 'iOS', version: 'App Store' });
      return;
    }
    const release = item.pathname?.match(/\/releases\/download\/([^/]+)\/Big-Hunt-Raiders-(Windows|Mac|Linux)\b/);
    if (release) {
      track('Download click', { platform: release[2], version: release[1] });
      return;
    }
    if (item.dataset.film) {
      track('Video open', { film: item.dataset.film });
      return;
    }
    const label = item.protocol === 'mailto:' ? 'Email support' :
      item.getAttribute('aria-label') || item.innerText.trim() || item.querySelector('img')?.alt;
    if (label) track('Site click', { label: label.replace(/\s+/g, ' ').slice(0, 80) });
  }
  document.addEventListener('click', clicked, true);
  document.addEventListener('auxclick', clicked, true);

  const downloads = document.querySelector('#download');
  if (downloads && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        track('Download section viewed', {});
      }
    });
    observer.observe(downloads);
  }
})();
