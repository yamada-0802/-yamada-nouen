const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');

function setMenuOpen(open) {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
}

toggle.addEventListener('click', () => setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenuOpen(false);
    toggle.focus();
  }
});

// 見出しのロゴを含め、リンクを選んだらメニューを閉じる。
function dismissMenu(event) {
  if (!nav.classList.contains('open')) return;
  const target = event.target;
  if (!target.closest('.header') || (event.type === 'click' && target.closest('a'))) {
    setMenuOpen(false);
  }
}

document.addEventListener('click', dismissMenu);
document.addEventListener('focusin', dismissMenu);
matchMedia('(min-width: 701px)').addEventListener('change', () => setMenuOpen(false));
