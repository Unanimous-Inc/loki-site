(function () {
  document.documentElement.classList.add('js');

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
      } catch (e) {}
      document.body.removeChild(area);
      resolve();
    });
  }

  function wire(button) {
    if (button.dataset.wired === '1') return;
    button.dataset.wired = '1';
    button.addEventListener('click', function () {
      var box = button.closest('.doc-code');
      if (!box) return;
      var code = box.querySelector('pre code');
      if (!code) return;
      copyText(code.textContent || '').then(function () {
        var old = button.textContent;
        button.textContent = 'copied';
        button.classList.add('copied');
        window.setTimeout(function () {
          button.textContent = old;
          button.classList.remove('copied');
        }, 1400);
      });
    });
  }

  var buttons = document.querySelectorAll('.doc-copy');
  for (var i = 0; i < buttons.length; i++) wire(buttons[i]);
})();
