const root = document.documentElement;
const theme = document.querySelector('#themeToggle');
const systemDark = matchMedia('(prefers-color-scheme: dark)');
let customTheme = root.hasAttribute('data-theme');

function applyTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', String(dark));
}
applyTheme(customTheme ? root.dataset.theme === 'dark' : systemDark.matches);
theme.hidden = false;
theme.addEventListener('click', () => {
  customTheme = true;
  applyTheme(root.dataset.theme !== 'dark');
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
});
systemDark.addEventListener('change', event => {
  if (!customTheme) applyTheme(event.matches);
});

// Use a single set of section links for the sidebar and the compact menu.
const menu = document.querySelector('#sections');
const toggle = document.querySelector('#menuToggle');
const links = [...menu.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));
toggle.hidden = false;
root.classList.add('enhanced');
function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.addEventListener('click', () => {
  setMenu(!menu.classList.contains('open'));
  if (menu.classList.contains('open')) links[0].focus({preventScroll: true});
});
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target) && !toggle.contains(event.target)) setMenu(false);
});

function highlightSection() {
  let current = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= 140) current = i;
  });
  if (innerHeight + scrollY >= root.scrollHeight - 3) current = sections.length - 1;
  links.forEach((link, i) => {
    if (i === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', highlightSection, {passive: true});
window.addEventListener('resize', highlightSection);
window.addEventListener('load', highlightSection);
highlightSection();

// Keep links shared from the former Jekyll page working.
const previousIds = {
  '#-news': 'news',
  '#-selected-publications': 'publications',
  '#-papers-under-review': 'manuscripts',
  '#-honors-and-awards': 'awards',
  '#-educations': 'education',
  '#-miscellaneous': 'running'
};
if (previousIds[location.hash]) location.replace('#' + previousIds[location.hash]);

// Load full-resolution figures only when requested. Without JS the links open directly.
const viewer = document.querySelector('#figureViewer');
if (viewer.showModal) {
  const figure = viewer.querySelector('img');
  const caption = viewer.querySelector('p');
  document.querySelectorAll('.figure-link').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      figure.alt = link.dataset.caption;
      figure.src = link.href;
      caption.textContent = link.dataset.caption;
      viewer.showModal();
    });
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => figure.removeAttribute('src'));
}

// Preserve the site's existing analytics on its public host only.
if (location.hostname === 'wangwang-jia.github.io') {
  const script = document.createElement('script');
  script.src = 'https://www.googletagmanager.com/gtag/js?id=G-SWFCX99KQZ';
  script.async = true;
  document.head.append(script);
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', 'G-SWFCX99KQZ');
}
