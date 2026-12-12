const yen = new Intl.NumberFormat('ja-JP');
const products = document.getElementById('products');


const basket = document.getElementById('order-preview');
const rows = document.getElementById('order-preview-items');
const totalOutput = document.getElementById('order-preview-total');
const cart = new Map();
const reviewButton = document.getElementById('open-order-review');
const breakdown = document.getElementById('order-preview-breakdown');

function cartHash(items) {
  return '#cart=' + encodeURIComponent(JSON.stringify(items));
}
function readCart(hash) {
  if (!hash.startsWith('#cart=') || hash.length > 1000) return [];
  try {
    const data = JSON.parse(decodeURIComponent(hash.slice(6)));
    if (!Array.isArray(data) || data.length > 20) return [];
    const lines = new Map();
    for (const entry of data) {
      if (!Array.isArray(entry) || entry.length !== 3) continue;
      const [id, count, qty] = entry;
      if (!Number.isInteger(qty) || qty < 1 || qty > 99) continue;
      const product = farmCatalog.products.find(item => item.id === id);
      const box = product?.boxes.find(item => item.count === count);
      if (box) lines.set(id + ':' + count, { product, box, qty });
    }
    return [...lines.values()];
  } catch { return []; }
}
function cartData(lines) {
  return Array.from(lines, ({product, box, qty}) => [product.id, box.count, qty]);
}

for (const item of readCart(location.hash)) {
  cart.set(item.product.id + ':' + item.box.count, item);
}
function renderOrderPreview() {
  let boxes = 0, melons = 0, total = 0;
  rows.replaceChildren();
  for (const [key, item] of cart) {
    boxes += item.qty;
    melons += item.qty * item.box.count;
    total += item.qty * item.box.price;
    const line = document.createElement('li');
    line.textContent = item.product.name + ' ' + item.box.count + '玉入り × ' + item.qty + '箱　' + yen.format(item.qty * item.box.price) + '円 ';
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '削除';
    remove.setAttribute('aria-label', item.product.name + ' ' + item.box.count + '玉入りを削除');
    remove.addEventListener('click', () => {
      cart.delete(key);
      renderOrderPreview();
      document.getElementById('payment-preview-title').focus();
    });
    line.append(remove);
    rows.append(line);
  }
  basket.hidden = boxes === 0;
  reviewButton.hidden = boxes === 0;
  reviewButton.style.display = boxes === 0 ? 'none' : '';
  breakdown.hidden = boxes === 0;
  const hash = cartHash(cartData(cart.values()));
  reviewButton.href = 'order-review.html' + hash;
  if (location.hash.startsWith('#cart=') || cart.size) history.replaceState(null, '', cart.size ? hash : location.pathname + location.search);
  totalOutput.textContent = boxes + '箱・' + melons + '玉 ／ 仮合計 ' + yen.format(total) + '円（税込・送料無料）';
}

function boxIllustration(count) {
  // The single melon fills the centre; pairs sit shoulder to shoulder.
  const fruit = count === 1
    ? [[39, 30, 1.33]]
    : [[24, 31, 1], [53, 30, 1]];
  const melons = fruit.map(([x, y, scale]) => `
    <g transform="translate(${x} ${y}) scale(${scale})">
      <ellipse rx="15" ry="16" fill="#78aa42"/>
      <path d="M-3-15C-13-8-15 3-10 12M0-15C-6-6-7 6-4 15M3-15C8-7 9 4 6 14M6-14C15-7 15 2 13 8"
        fill="none" stroke="#356332" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M0-15q-1-3 2-4" fill="none" stroke="#677e39" stroke-width="2"/>
    </g>`).join('');
  return `<svg viewBox="0 0 80 64" class="box-art" aria-hidden="true">
    <path d="M4 30 15 6 76 6 72 34Z" fill="#9c754a"/>
    <path d="m15 6 61 0-3 6-61 0z" fill="#d1a773"/>
    <path d="m7 30 7-15 57-1-4 20z" fill="#6f5236"/>
    ${melons}
    <path d="M4 32h65v28H4z" fill="#dfb982"/>
    <path d="m69 32 8-14v29l-8 13z" fill="#b48a57"/>
    <path d="M4 32h65v2H4z" fill="#efd2a4"/>
  </svg>`;
}

for (const product of farmCatalog.products) {
  const row = document.createElement('section');
  row.className = 'store-product';
  row.setAttribute('aria-labelledby', product.id);
  row.innerHTML = `
    <img class="store-photo" src="${product.image}" alt="${product.name}の${product.flesh}の断面">
    <div class="product-order">
      <h2 id="${product.id}">${product.name}<small>（${product.flesh}）</small></h2>
      <p>${product.description}</p>
      <p class="pack-prices"></p>
      <div class="pack-list"></div>
      <p class="selection-total" aria-live="polite" aria-atomic="true">
        <span><svg aria-hidden="true" viewBox="0 0 40 32" width="30" height="24">
          <g transform="rotate(-30 20 14)">
            <path fill="#519a50" d="M1 8h38a19 19 0 0 1-38 0"/>
            <path fill="#dff0b8" d="M3 8h34a17 17 0 0 1-34 0"/>
            <path fill="#ff535b" d="M5 8h30a15 15 0 0 1-30 0"/>
            <path fill="#302530" d="M12 12q-2 5 1 4t-1-4m8 2q-3 5 0 5t0-5m8-2q-3 4-1 4t1-4"/>
          </g></svg> 合計 <b class="melon-count">0</b>玉</span>
        <span>合計金額：<b class="selected-price">0</b>円（税込）</span>
      </p>
      <button class="action-button add-boxes" type="button" disabled>カートに入れる</button>
      <p class="form-status" role="status"></p>
    </div>`;
  row.querySelector('.pack-prices').textContent = product.boxes
    .map(box => `${box.count}玉 ${yen.format(box.price)}円（税込）`).join('・')
    + (farmCatalog.shipping.included ? ' ｜ 送料無料' : '');
  const add = row.querySelector('.add-boxes');
  add.prepend(document.querySelector('.shop-link svg').cloneNode(true));
  const status = row.querySelector('.form-status');
  const selections = product.boxes.map(box => {
    const pack = document.createElement('div');
    pack.className = 'box-row';
    pack.setAttribute('role', 'group');
    const name = product.name + ' ' + box.count + '玉入り';
    pack.setAttribute('aria-label', name);
    pack.innerHTML = `${boxIllustration(box.count)}
      <span class="box-label">${box.count}玉入り<strong>${yen.format(box.price)}円</strong></span>
      <button class="step minus" type="button" aria-label="${name}を1箱減らす">−</button>
      <span class="box-value"></span>
      <button class="step plus" type="button" aria-label="${name}を1箱増やす">＋</button>`;
    const selection = { box, qty: 0, key: product.id + ':' + box.count, pack };
    for (const [selector, delta] of [['.minus', -1], ['.plus', 1]]) {
      pack.querySelector(selector).addEventListener('click', () => {
        selection.qty = Math.max(0, Math.min(99, selection.qty + delta));
        status.textContent = '';
        updateSelection();
      });
    }
    row.querySelector('.pack-list').append(pack);
    return selection;
  });

  function updateSelection() {
    let melons = 0, total = 0;
    for (const {box, qty, pack} of selections) {
      pack.querySelector('.box-value').textContent = qty + '箱';
      pack.querySelector('.minus').disabled = qty === 0;
      pack.querySelector('.plus').disabled = qty === 99;
      melons += qty * box.count;
      total += qty * box.price;
    }
    row.querySelector('.melon-count').textContent = melons;
    row.querySelector('.selected-price').textContent = yen.format(total);
    add.disabled = melons === 0;
  }

  add.addEventListener('click', () => {
    const pending = selections.filter(item => item.qty > 0);
    if (!pending.length) return;
    if (pending.some(item => item.qty + (cart.get(item.key)?.qty ?? 0) > 99)) {
      status.textContent = '同じ品種・箱の組み合わせは99箱までです。';
      return;
    }
    for (const item of pending) {
      const qty = item.qty + (cart.get(item.key)?.qty ?? 0);
      cart.set(item.key, { product, box: item.box, qty });
      item.qty = 0;
    }
    updateSelection();
    renderOrderPreview();
    status.textContent = '確認用カートに追加しました。注文は送信されていません。';
  });
  updateSelection();
  products.append(row);
}
renderOrderPreview();
