const products = document.getElementById('products');
const basket = document.getElementById('order-preview');
const rows = document.getElementById('order-preview-items');
const totalOutput = document.getElementById('order-preview-total');
const reviewButton = document.getElementById('open-order-review');
const jump = document.querySelector('.cart-jump');
const title = document.getElementById('payment-preview-title');
const heading = document.querySelector('.store-heading h1');
const basketStatus = document.getElementById('payment-preview-status');

function viewCart() {
  title.focus({preventScroll:true});
  title.scrollIntoView({block:'start'});
}

jump.addEventListener('click', viewCart);
document.querySelector('.back-to-products').addEventListener('click', () => {
  heading.tabIndex = -1;
  heading.focus({preventScroll:true});
  heading.scrollIntoView();
});

const refreshChoices = [];
function renderOrderPreview() {
  const count = renderCart(cart, rows, totalOutput, (key, qty, increase) => {
    const line = cart.get(key);
    if (!line || qty > maxBoxQuantity) return;
    if (qty) line.qty = qty;
    else cart.delete(key);
    renderOrderPreview();
    const index = [...cart.keys()].indexOf(key);
    if (index < 0) {
      title.focus();
    } else {
      const controls = rows.children[index].querySelector('.line-controls');
      const next = controls.children[increase ? 1 : 0];
      (next.disabled ? controls.querySelector('button:enabled') : next).focus({preventScroll:true});
    }
  });
  basket.hidden = !count;
  jump.hidden = !count;
  document.getElementById('cart-count').textContent = count + '箱';
  reviewButton.href = 'order-review.html' + saveCart();
  basketStatus.textContent = count ? '金額の確認のみで、ご注文はできません。'
    : 'カートは空です。商品ごとに箱数を選んでください。';
  for (const refresh of refreshChoices) refresh();
  products.querySelectorAll('.form-status').forEach(el => el.replaceChildren());
}

function boxIllustration(count) {
  return `<span aria-hidden="true" class="box-art fruit-${count}"></span>`;
}

for (const product of farmCatalog.products) {
  const row = document.createElement('section');
  row.className = 'store-product';
  row.setAttribute('aria-labelledby', product.id);
  row.innerHTML = `
    <img class="store-photo" alt="">
    <div class="product-order">
      <h2><small></small></h2>
      <p></p>
      <p class="pack-prices"></p>
      <p class="stock-note" role="status">仮価格</p>
      <div class="pack-list"></div>
      <p class="selection-total" aria-live="polite" aria-atomic="true">
        <span>合計 <b class="melon-count">0</b>玉</span>
        <span><b class="selected-price">0</b>円</span>
      </p>
      <button class="action-button add-boxes" type="button" disabled>カートに入れる</button>
      <p class="form-status" role="status"></p>
    </div>`;
  const photo = row.querySelector('.store-photo');
  photo.src = product.image;
  photo.alt = product.name + 'の' + product.flesh + 'の断面';
  const productTitle = row.querySelector('h2');
  productTitle.id = product.id;
  productTitle.prepend(product.name);
  productTitle.querySelector('small').textContent = product.flesh;
  row.querySelector('.product-order > p').textContent = product.id === 'red'
    ? 'みずみずしい甘さと、シャリッとした食感。' : product.description;
  row.querySelector('.pack-prices').textContent = farmCatalog.shipping.included ? '税込・送料込み' : '税込';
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
      <span class="box-label"><strong></strong></span>
      <button class="step minus" type="button">−</button>
      <span class="box-value"></span>
      <button class="step plus" type="button">＋</button>`;
    pack.querySelector('.box-label').prepend(box.count + '玉入り');
    pack.querySelector('strong').textContent = yen.format(box.price) + '円';
    const minus = pack.querySelector('.minus');
    const plus = pack.querySelector('.plus');
    const value = pack.querySelector('.box-value');
    const key = product.id + ':' + box.count;
    const selection = { box, qty: unaddedBoxes.get(key) || 0, key, minus, plus, value };
    for (const [button, delta, action] of [[minus, -1, '減らす'], [plus, 1, '増やす']]) {
      button.setAttribute('aria-label', name + 'を1箱' + action);
      button.addEventListener('click', () => {
        if (delta > 0 && plus.disabled) return;
        selection.qty = Math.max(0, Math.min(maxBoxQuantity, selection.qty + delta));
        if (selection.qty) unaddedBoxes.set(key, selection.qty);
        else unaddedBoxes.delete(key);
        savePending();
        status.textContent = '';
        updateSelection();
      });
    }
    row.querySelector('.pack-list').append(pack);
    return selection;
  });

  function updateSelection() {
    let overflow = false;
    let melons = 0, total = 0;
    for (const {box, qty, value, minus, plus} of selections) {
      value.textContent = qty + '箱';
      minus.disabled = qty === 0;
      const inCart = cart.get(product.id + ':' + box.count)?.qty ?? 0;
      plus.disabled = qty + inCart >= maxBoxQuantity;
      if (qty + inCart > maxBoxQuantity) overflow = true;
      melons += qty * box.count;
      total += qty * box.price;
    }
    row.querySelector('.melon-count').textContent = melons;
    row.querySelector('.selected-price').textContent = yen.format(total);
    row.querySelector('.stock-note').textContent = overflow ? '箱数を減らしてください' : '仮価格';
    add.disabled = melons === 0 || overflow;
  }

  add.addEventListener('click', () => {
    const pending = selections.filter(item => item.qty > 0).map(item => ({
      item, qty: item.qty + (cart.get(item.key)?.qty ?? 0)
    }));
    if (!pending.length) return;
    if (pending.some(({ qty }) => qty > maxBoxQuantity)) {
      status.textContent = '同じ品種・箱の組み合わせは' + maxBoxQuantity + '箱までです。';
      return;
    }
    for (const {item, qty} of pending) {
      cart.set(item.key, { product, box: item.box, qty });
      unaddedBoxes.delete(item.key);
      item.qty = 0;
    }
    savePending();
    renderOrderPreview();
    const view = document.createElement('button');
    view.type = 'button';
    view.textContent = 'カートを見る';
    view.addEventListener('click', viewCart);
    status.replaceChildren('追加しました。', view);
  });
  refreshChoices.push(updateSelection);
  products.append(row);
}
renderOrderPreview();

const shopUrl = new URL(location.href);
if (shopUrl.searchParams.get('view') === 'cart') {
  shopUrl.searchParams.delete('view');
  history.replaceState(null, '', shopUrl.href);
  viewCart();
}
