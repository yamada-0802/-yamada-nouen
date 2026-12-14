const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');

function setMenuOpen(open) {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
}

function closeMenu() {
  setMenuOpen(false);
  toggle.focus();
}

toggle.addEventListener('click', () => setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) closeMenu();
});

function closeOutsideHeader(event) {
  if (nav.classList.contains('open') && !event.target.closest('.header')) setMenuOpen(false);
}

document.addEventListener('click', closeOutsideHeader);
document.addEventListener('focusin', closeOutsideHeader);
matchMedia('(min-width: 701px)').addEventListener('change', () => setMenuOpen(false));
