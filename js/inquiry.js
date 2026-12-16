// 農園の Google Apps Script のウェブアプリ URL を設定すると送信を有効にする。
const inquiryEndpoint = 'https://script.google.com/macros/s/AKfycbzI2ZWqiL4E-wVSrLt5RK-fABvt5U8WwwtbHBH60tbk3xbBKc91hcJEWJgu7Uo8k_lP/exec';
const inquiry = document.getElementById('inquiry-form');
const notice = inquiry.querySelector('[role=status]');
const submitButton = inquiry.querySelector('button[type=submit]');
const ready = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(inquiryEndpoint);
if (ready) {
  inquiry.action = inquiryEndpoint;
  submitButton.disabled = false;
  notice.textContent = '';
}
inquiry.addEventListener('input', event => {
  event.target.setCustomValidity('');
  if (ready && !submitButton.disabled) notice.textContent = '';
});
inquiry.addEventListener('submit', event => {
  for (const field of inquiry.querySelectorAll('#sender, textarea')) {
    field.setCustomValidity(field.value.trim() ? '' : '入力してください。');
  }
  if (!ready || submitButton.disabled || !inquiry.reportValidity()) {
    event.preventDefault();
    return;
  }
  submitButton.disabled = true;
  notice.textContent = '送信中です。送信結果が表示されるまでお待ちください。';
});
window.addEventListener('pageshow', event => {
  if (event.persisted && ready) {
    submitButton.disabled = false;
    notice.textContent = '';
  }
});
