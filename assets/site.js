// Copy-to-clipboard for the email address (mailto links do nothing without a mail app).
document.querySelectorAll('[data-copy]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var text = btn.getAttribute('data-copy');
    var done = function () {
      btn.textContent = 'Copied ✓';
      setTimeout(function () { btn.textContent = 'Copy'; }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { window.prompt('Copy the email address:', text); });
    } else {
      window.prompt('Copy the email address:', text);
    }
  });
});
