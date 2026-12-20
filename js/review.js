const editCart = document.getElementById('edit-cart');
if (cart.size) {
  renderCart(cart, document.getElementById('confirmed-items'), document.getElementById('confirmed-total'));
  const subtotal = [...cart.values()].reduce((sum, {box, qty}) => sum + box.price * qty, 0);
  document.getElementById('item-price').textContent = yen.format(subtotal) + '円';
  document.getElementById('review-details').hidden = false;
  document.getElementById('review-empty').hidden = true;
  editCart.textContent = 'カートに戻って変更する';
  editCart.href = 'shop.html?view=cart' + saveCart();
}
