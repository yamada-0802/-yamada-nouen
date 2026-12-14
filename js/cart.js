// 商品一覧と注文確認で同じカート形式・商品データを使う。
const yen = new Intl.NumberFormat('ja-JP');
const maxBoxQuantity = 99;

function cartHash(cart) {
  const items = Array.from(cart.values(), ({ product, box, qty }) => [product.id, box.count, qty]);
  return '#cart=' + encodeURIComponent(JSON.stringify(items));
}

function readCart(hash) {
  if (!hash.startsWith('#cart=') || hash.length > 1000) return new Map();
  try {
    const data = JSON.parse(decodeURIComponent(hash.slice(6)));
    if (!Array.isArray(data) || data.length > 20) return new Map();
    const lines = new Map();
    for (const entry of data) {
      if (!Array.isArray(entry) || entry.length !== 3) continue;
      const [id, count, qty] = entry;
      if (!Number.isInteger(qty) || qty < 1 || qty > maxBoxQuantity) continue;
      const product = farmCatalog.products.find(item => item.id === id);
      const box = product?.boxes.find(item => item.count === count);
      if (box) lines.set(id + ':' + count, { product, box, qty });
    }
    return lines;
  } catch { return new Map(); }
}

function renderCart(cart, list, summary, removeItem) {
  let boxes = 0;
  let melons = 0;
  let total = 0;
  list.replaceChildren();
  for (const [key, { product, box, qty }] of cart) {
    boxes += qty;
    melons += qty * box.count;
    total += qty * box.price;
    const line = document.createElement('li');
    const label = product.name + ' ' + box.count + '玉入り';
    line.textContent = label + ' × ' + qty + '箱　' + yen.format(qty * box.price) + '円';
    if (removeItem) {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '削除';
      remove.setAttribute('aria-label', label + 'を削除');
      remove.addEventListener('click', () => removeItem(key));
      line.append(' ', remove);
    }
    list.append(line);
  }
  summary.textContent = boxes + '箱・' + melons + '玉 ／ 仮合計 ' + yen.format(total) + '円（税込・送料無料）';
}
