const inquiry = document.getElementById('inquiry-form');
const notice = inquiry.querySelector('[role=status]');
inquiry.addEventListener('input', event => {
  event.target.setCustomValidity('');
  notice.textContent = '';
});
inquiry.addEventListener('submit', event => {
  event.preventDefault();
  for (const field of inquiry.querySelectorAll('#sender, textarea')) {
    field.setCustomValidity(field.value.trim() ? '' : '入力してください。');
  }
  if (inquiry.reportValidity()) {
    notice.textContent = '入力内容を確認しました。確認用のため、メールは送信されていません。';
  }
});
