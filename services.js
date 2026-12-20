const header = document.querySelector('.site-header');
const toggle = document.querySelector('#menu-toggle');
function setMenu(open) {
  header.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
document.addEventListener('click', event => setMenu(toggle.contains(event.target) && !header.classList.contains('open')));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) setMenu(false);
});
function updateHeader() {
  header.classList.toggle('solid', scrollY > 24);
}
updateHeader();
addEventListener('scroll', updateHeader, { passive: true });

if (document.body.classList.contains('home')) {
  // Preserve incoming links to sections that previously lived at the root.
  if (['#strategy', '#consultation', '#cases', '#form'].includes(location.hash)) {
    location.replace('/ads/' + location.search + (location.hash === '#form' ? '#consultation' : location.hash));
  }
  const gclid = new URLSearchParams(location.search).get('gclid');
  if (gclid) {
    for (const link of document.querySelectorAll('a[href="/ads/"], a[href="/ai/"]')) {
      link.search = new URLSearchParams({gclid});
    }
  }
}
