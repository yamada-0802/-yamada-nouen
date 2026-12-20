import { readData, photoUrl, validDate, renderGallery, socialUrl } from './content.js?v=indigo-1';

async function loadSettings() {
  try {
    const data = await readData('settings');
    for (const slot of document.querySelectorAll('[data-photo], [data-background]')) {
      const key = slot.dataset.photo || slot.dataset.background;
      const src = photoUrl(data[key]);
      const current = slot.querySelector('img');
      if (!src || current?.src === src) continue;

      // 新しい写真が読み込めるまで、HTMLやCSSの初期画像を表示する。
      const image = new Image();
      image.onload = () => {
        if (current) {
          slot.replaceChildren(image);
        } else {
          slot.style.backgroundImage = 'url("' + src + '")';
        }
      };
      image.alt = current?.alt || '';
      image.decoding = 'async';
      image.src = src;
    }

    for (const link of document.querySelectorAll('[data-social]')) {
      const key = link.dataset.social;
      const url = socialUrl(key, data[key]);
      if (!url) continue;
      link.href = url;
      link.hidden = false;
      link.rel = 'noopener noreferrer';
      link.parentElement.querySelector('[data-social-status]').hidden = true;
    }
  } catch {
    console.warn('農園の表示設定を読み込めませんでした。');
  }
}

function showEmptyGallery(track) {
  for (const caption of ['土づくり', 'マルチ張り', '定植', '生育状況']) {
    const figure = document.createElement('figure');
    const empty = document.createElement('div');
    empty.className = 'empty-photo';
    empty.textContent = '写真未設定';
    const text = document.createElement('figcaption');
    text.textContent = caption;
    figure.append(empty, text);
    track.append(figure);
  }
}

function setupGalleryPages(track) {
  const pages = document.querySelector('#gallery-pages');
  const figures = [...track.querySelectorAll('figure')];
  // 横に3枚ずつ表示し、最後の3枚が見えた位置で止まる。
  const starts = figures.slice(0, -2);
  if (starts.length <= 1) {
    pages.hidden = true;
    return;
  }

  const offset = figure => figure.offsetLeft - figures[0].offsetLeft;
  const buttons = starts.map((figure, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', '写真' + (index + 1) + 'を表示');
    button.addEventListener('click', () => {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      track.scrollTo({ left: offset(figure), behavior: reduced ? 'instant' : 'smooth' });
    });
    pages.append(button);
    return button;
  });

  function update() {
    let nearest = 0;
    let distance = Infinity;
    starts.forEach((figure, index) => {
      const delta = Math.abs(offset(figure) - track.scrollLeft);
      if (delta < distance) {
        distance = delta;
        nearest = index;
      }
    });
    buttons.forEach((button, index) => button.setAttribute('aria-current', String(index === nearest)));
  }

  track.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(() => {
    pages.hidden = track.scrollWidth <= track.clientWidth + 1;
    if (pages.hidden) track.removeAttribute('tabindex');
    else track.tabIndex = 0;
    update();
  }).observe(track);
}

async function loadGallery() {
  const track = document.querySelector('#gallery-list');
  const status = document.querySelector('#gallery-status');
  try {
    const entries = await readData('gallery');
    renderGallery(track, entries);
    if (!entries.length) {
      status.textContent = '写真未設定';
      showEmptyGallery(track);
    }
  } catch {
    status.textContent = '写真データを読み込めませんでした。gallery.jsonを確認してください。';
  }
  setupGalleryPages(track);
}

async function loadNews() {
  const container = document.querySelector('#news-list');
  try {
    const entries = await readData('news');
    if (!Array.isArray(entries)) throw new Error();
    const fragment = document.createDocumentFragment();
    for (const entry of entries) {
      if (typeof entry?.text !== 'string' || !entry.text.trim() || !validDate(entry.date)) throw new Error();
      const article = document.createElement('article');
      article.className = 'news-item';
      const time = document.createElement('time');
      time.dateTime = entry.date;
      time.textContent = entry.date.replaceAll('-', '.');
      const text = document.createElement('p');
      text.textContent = entry.text;
      article.append(time, text);
      fragment.append(article);
    }
    if (entries.length) container.replaceChildren(fragment);
  } catch {
    container.textContent = 'お知らせデータを読み込めませんでした';
  }
}

await Promise.allSettled([loadSettings(), loadGallery(), loadNews()]);
