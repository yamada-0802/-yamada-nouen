// 以前のページが残っていても、送信や入力を受け付けないようにする。
{
  const oldForm = document.getElementById('inquiry-form');
  if (oldForm) {
    oldForm.removeAttribute('action');
    oldForm.addEventListener('submit', event => event.preventDefault());
    for (const field of oldForm.elements) field.disabled = true;
    const message = oldForm.querySelector('.form-status');
    if (message) message.textContent = '現在、お問い合わせの受付を休止しています。';
  }
}
