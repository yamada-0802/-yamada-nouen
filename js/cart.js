// 箱の種類と箱数だけをタブ内に保管する。価格は毎回カタログから計算する。
const yen = new Intl.NumberFormat('ja-JP');
const maxBoxQuantity = 99;
const cartKey = 'yamada.cart.v1:' + new URL('.', location.href).pathname;

function cartHash(cart) {
  if (!cart.size) return '';
  const items = Array.from(cart.values(), ({ product, box, qty }) => [product.id, box.count, qty]);
  return '#cart=' + encodeURIComponent(JSON.stringify(items));
}

function readCart(hash) {
  if (!hash || !hash.startsWith('#cart=') || hash.length > 1000) return null;
  try {
    const data = JSON.parse(decodeURIComponent(hash.slice(6)));
    if (!Array.isArray(data) || data.length > 20) return null;
    const lines = new Map();
    for (const entry of data) {
      if (!Array.isArray(entry) || entry.length !== 3) return null;
      const [id, count, qty] = entry;
      if (!Number.isInteger(qty) || qty < 1 || qty > maxBoxQuantity) return null;
      const product = farmCatalog.products.find(item => item.id === id);
      const box = product?.boxes.find(item => item.count === count);
      if (!box || lines.has(id + ':' + count)) return null;
      lines.set(id + ':' + count, { product, box, qty });
    }
    return lines;
  } catch { return null; }
}

// 不正な旧リンクは無視する。空のカートとは区別して、タブ内の保存内容を守る。
const pendingKey = cartKey + '.pending';
function stored(key) {
  try { return sessionStorage.getItem(key) || ''; }
  catch { return null; }
}

function store(key, lines) {
  const hash = cartHash(lines);
  try {
    if (hash) sessionStorage.setItem(key, hash);
    else sessionStorage.removeItem(key);
    return '';
  } catch {
    // 保存できない場合は、カートに入れた分だけ画面間のリンクで引き継ぐ。
    return hash;
  }
}

const cart = readCart(location.hash) ?? readCart(stored(cartKey)) ?? new Map();
const unaddedBoxes = readCart(stored(pendingKey)) ?? new Map();

function saveCart() {
  const fallback = store(cartKey, cart);
  if (location.hash !== fallback && (fallback || location.hash.startsWith('#cart='))) {
    history.replaceState(null, '', location.pathname + location.search + fallback);
  }
  document.querySelector('.header .shop-link').href = 'shop.html' + fallback;
  return fallback;
}

window.addEventListener('pageshow', event => {
  // 別の履歴で変更したカートと、まだ追加していない箱数の両方を反映する。
  if (!event.persisted || location.hash.startsWith('#cart=')) return;
  const changed = (key, lines) => {
    const current = stored(key);
    return current !== null && current !== cartHash(lines);
  };
  if (changed(cartKey, cart) || changed(pendingKey, unaddedBoxes)) location.reload();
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
  return { boxes, total };
}
