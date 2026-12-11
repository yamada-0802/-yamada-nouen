// 商品一覧と注文内容確認の間で、箱の種類と数量を引き継ぐ。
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
