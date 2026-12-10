const yen = new Intl.NumberFormat('ja-JP');
const products = document.getElementById('products');

for (const product of farmCatalog.products) {
  const row = document.createElement('section');
  row.className = 'store-product';
  row.setAttribute('aria-labelledby', product.id);
  // All catalog fields come from the bundled farm catalog.
  row.innerHTML = `
    <img class="store-photo" src="${product.image}" alt="${product.name}の${product.flesh}の断面">
    <div class="product-order">
      <h2 id="${product.id}">${product.name}<small>（${product.flesh}）</small></h2>
      <p>${product.description}</p>
      <fieldset><legend>箱の内容</legend><div class="pack-options"></div></fieldset>
      <p class="unit-price" aria-live="polite"></p>
      <div class="order-line">
        <label>数量（箱）<input type="number" min="1" step="1" required value="1" inputmode="numeric"></label>
        <button class="action-button" type="button">カートに入れる</button>
      </div>
      <p class="form-status" role="status"></p>
    </div>`;
  const price = row.querySelector('.unit-price');
  const status = row.querySelector('.form-status');
  for (const [index, box] of product.boxes.entries()) {
    const label = document.createElement('label');
    label.innerHTML = `<input type="radio" name="pack-${product.id}" value="${box.count}">
      <span>${box.count}玉入り<strong>${yen.format(box.price)}円</strong></span>`;
    const radio = label.querySelector('input');
    function showPrice() {
      price.textContent = `1箱 ${yen.format(box.price)}円（税込）${farmCatalog.shipping.included ? '・送料無料' : ''}`;
      status.textContent = '';
    }
    if (index === 0) {
      radio.checked = true;
      showPrice();
    }
    radio.addEventListener('change', showPrice);
    row.querySelector('.pack-options').append(label);
  }
  row.querySelector('button').addEventListener('click', () => {
    if (row.querySelector('input[type=number]').reportValidity()) {
      status.textContent = '確認用です。カートへの追加・注文は行われません。';
    }
  });
  products.append(row);
}
