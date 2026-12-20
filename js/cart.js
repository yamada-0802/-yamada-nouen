// 箱の種類と箱数だけをタブ内に保管する。価格は毎回カタログから計算する。
const yen = new Intl.NumberFormat('ja-JP');
const maxBoxQuantity = 99;
const cartKey = 'yamada.cart.v1:' + new URL('.', location.href).pathname;

function cartHash(cart) {
  const items = Array.from(cart.values(), ({ product, box, qty }) => [product.id, box.count, qty]);
  return '#cart=' + encodeURIComponent(JSON.stringify(items));
}

function readCart(hash) {
  if (!hash || !hash.startsWith('#cart=') || hash.length > 1000) return new Map();
  try {
    const data = JSON.parse(decodeURIComponent(hash.slice(6)));
    if (!Array.isArray(data) || data.length > 20) return new Map();
    const lines = new Map();
    for (const entry of data) {
      if (!Array.isArray(entry) || entry.length !== 3) return new Map();
      const [id, count, qty] = entry;
      if (!Number.isInteger(qty) || qty < 1 || qty > maxBoxQuantity) return new Map();
      const product = farmCatalog.products.find(item => item.id === id);
      const box = product?.boxes.find(item => item.count === count);
      if (!box || lines.has(id + ':' + count)) return new Map();
      lines.set(id + ':' + count, { product, box, qty });
    }
    return lines;
  } catch { return new Map(); }
}

// カートに入れる前の箱数は合計と分け、このタブだけに保持する。
const pendingKey = cartKey + '.pending';
function readPending() {
  try {
    const rows = readCart(sessionStorage.getItem(pendingKey));
    return new Map(Array.from(rows, ([key,line])=>[key,line.qty]));
  } catch { return new Map(); }
}
const unaddedBoxes = readPending();
function savePending() {
  try {
    const choices = Array.from(unaddedBoxes, ([key,qty]) => {
      const [id, count] = key.split(':');
      return [id, Number(count), qty];
    });
    if (choices.length) sessionStorage.setItem(pendingKey, '#cart='+encodeURIComponent(JSON.stringify(choices)));
    else sessionStorage.removeItem(pendingKey);
  } catch { /* タブ内保存が無効でも、その場で選択できる。 */ }
}
function savedCart() {
  try { return sessionStorage.getItem(cartKey); } catch { return null; }
}

// 従来のカートリンクも受け付ける。保存できない場合のみページ間でハッシュを使う。
const cart = readCart(location.hash.startsWith('#cart=') ? location.hash : savedCart());
function saveCart() {
  const hash = cart.size ? cartHash(cart) : '';
  let fallback = '';
  try {
    if (hash) sessionStorage.setItem(cartKey, hash);
    else sessionStorage.removeItem(cartKey);
  } catch {
    fallback = hash;
  }
  if (location.hash !== fallback && (fallback || location.hash.startsWith('#cart='))) {
    history.replaceState(null, '', location.pathname + location.search + fallback);
  }
  document.querySelector('.header .shop-link').href = 'shop.html' + fallback;
  return fallback;
}

window.addEventListener('pageshow', event => {
  // ブラウザの「戻る」で変更前の数量を復元しない。
  if (event.persisted && !location.hash.startsWith('#cart=') &&
      cartHash(readCart(savedCart())) !== cartHash(cart)) location.reload();
});
window.addEventListener('hashchange', () => {
  if (location.hash.startsWith('#cart=')) location.reload();
});

function renderCart(cart, list, summary, changeQuantity) {
  let boxes = 0, melons = 0, total = 0;
  list.replaceChildren();
  for (const [key, { product, box, qty }] of cart) {
    boxes += qty;
    melons += qty * box.count;
    total += qty * box.price;
    const line = document.createElement('li');
    const label = product.name + ' ' + box.count + '玉入り';
    const photo = document.createElement('img');
    photo.src = product.image;
    photo.alt = '';
    const name = document.createElement('span');
    name.textContent = product.name;
    const pack = document.createElement('small');
    pack.textContent = box.count + '玉入り' + (changeQuantity ? '・1箱 ' + yen.format(box.price) + '円' : ' × ' + qty + '箱');
    name.append(pack);
    const price = document.createElement('strong');
    price.textContent = yen.format(qty * box.price) + '円';
    line.append(photo, name, price);
    if (changeQuantity) {
      const controls = document.createElement('div');
      controls.className = 'line-controls';
      const button = (text, action, nextQty, disabled = false) => {
        const el = document.createElement('button');
        el.type = 'button';
        el.textContent = text;
        el.disabled = disabled;
        el.setAttribute('aria-label', label + 'を' + action);
        el.addEventListener('click', () => changeQuantity(key, nextQty, nextQty > qty));
        return el;
      };
      controls.append(button('−', '1箱減らす', qty - 1, qty === 1), qty + '箱',
        button('＋', '1箱増やす', qty + 1, qty === maxBoxQuantity), button('削除', '削除', 0));
      line.append(controls);
    }
    list.append(line);
  }
  const units = document.createElement('span');
  units.textContent = boxes + '箱・' + melons + '玉';
  const amount = document.createElement('strong');
  amount.textContent = '仮合計 ' + yen.format(total) + '円';
  const shipping = document.createElement('small');
  shipping.textContent = '税込・送料込み';
  summary.replaceChildren(units, amount, shipping);
  return boxes;
}
