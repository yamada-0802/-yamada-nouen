const editCart = document.getElementById('edit-cart');
if (cart.size) {
  const { total } = renderCart(cart, document.getElementById('confirmed-items'), document.getElementById('confirmed-total'));
  document.getElementById('item-price').textContent = yen.format(total) + '円';
  document.getElementById('review-details').hidden = false;
  document.getElementById('review-empty').hidden = true;
  editCart.textContent = 'カートに戻って変更する';
  editCart.href = 'shop.html?view=cart' + saveCart();
}
