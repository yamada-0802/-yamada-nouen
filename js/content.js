// GitHub Pages のプロジェクト配下でも動作する相対パスを使用する。
const root = new URL('../', import.meta.url);
export async function readData(name) {
  const response = await fetch(new URL(`data/${name}.json`, root), {cache: 'no-cache'});
  if (!response.ok) throw new Error(`${name}: HTTP ${response.status}`);
  return response.json();
}

export function photoUrl(path) {
  if (typeof path !== 'string' || path.split('/').includes('..')) return null;
  if (!/^assets\/[A-Za-z0-9_./-]+\.(?:jpe?g|png|webp|avif)$/i.test(path)) return null;
  return new URL(path, root).href;
}

export function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value);
}

function galleryEntries(value) {
  if (!Array.isArray(value)) throw new Error('gallery.json は配列にしてください');
  return value.map((entry, index) => {
    if (!photoUrl(entry?.path) || !/^assets\/gallery\/.+\./i.test(entry.path)) {
      throw new Error(`写真 ${index + 1}: assets/gallery/ 内の画像パスを指定してください`);
    }
    if (typeof entry.alt !== 'string' || !entry.alt.trim() || typeof entry.caption !== 'string' || !Number.isFinite(entry.order)) {
      throw new Error(`写真 ${index + 1}: alt、caption、数値のorderが必要です`);
    }
    if (entry.date != null && !validDate(entry.date)) throw new Error(`写真 ${index + 1}: 日付はYYYY-MM-DD形式です`);
    return entry;
  }).sort((a, b) => a.order - b.order);
}

export function renderGallery(container, entries) {
  const fragment = document.createDocumentFragment();
  for (const entry of galleryEntries(entries)) {
    const figure = document.createElement('figure');
    const image = document.createElement('img');
    image.addEventListener('error', () => {
      const empty = document.createElement('div');
      empty.className = 'empty-photo';
      empty.textContent = '写真を読み込めませんでした';
      image.replaceWith(empty);
    }, { once: true });
    image.src = new URL(entry.path, root).href;
    image.alt = entry.alt;
    image.loading = 'lazy';
    image.decoding = 'async';
    if (Number.isInteger(entry.width) && entry.width > 0 && Number.isInteger(entry.height) && entry.height > 0) {
      image.width = entry.width;
      image.height = entry.height;
    }
    const caption = document.createElement('figcaption');
    caption.textContent = entry.caption;
    figure.append(image, caption);
    fragment.append(figure);
  }
  container.replaceChildren(fragment);
}

// 設定の取り違えで別サービスや認証情報を含むリンクを表示しない。
const socialHosts = {
  instagramUrl: ['instagram.com', 'www.instagram.com'],
  xUrl: ['x.com', 'www.x.com']
};

export function socialUrl(key, value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port ||
        !socialHosts[key]?.includes(url.hostname)) return null;
    return url.href;
  } catch { return null; }
}
