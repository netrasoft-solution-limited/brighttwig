// A branded "Install BrightTwig" banner, in place of the browser's generic
// mini-infobar. Captures `beforeinstallprompt` so we control when/how it's
// offered (Android/Chrome/Edge); iOS Safari never fires that event at all, so
// it gets a branded instructional variant instead, since there's no
// programmatic prompt to trigger there.
;(function () {
  var DISMISSED_KEY = 'bt_install_dismissed'

  function isStandalone() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
  }

  function isIos() {
    return /iphone|ipad|ipod/i.test(window.navigator.userAgent) && !window.MSStream
  }

  function dismissed() {
    try {
      return localStorage.getItem(DISMISSED_KEY) === '1'
    } catch (e) {
      return false
    }
  }

  function setDismissed() {
    try {
      localStorage.setItem(DISMISSED_KEY, '1')
    } catch (e) {
      // ignore — worst case it's offered again next visit
    }
  }

  function sunMark(size) {
    return (
      '<svg viewBox="0 0 40 40" width="' +
      size +
      '" height="' +
      size +
      '" aria-hidden="true">' +
      '<g fill="#fbc531">' +
      '<circle cx="34" cy="20" r="6"/><circle cx="31.3" cy="28.2" r="6"/><circle cx="24.3" cy="33.3" r="6"/>' +
      '<circle cx="15.7" cy="33.3" r="6"/><circle cx="8.7" cy="28.2" r="6"/><circle cx="6" cy="20" r="6"/>' +
      '<circle cx="8.7" cy="11.8" r="6"/><circle cx="15.7" cy="6.7" r="6"/><circle cx="24.3" cy="6.7" r="6"/>' +
      '<circle cx="31.3" cy="11.8" r="6"/><circle cx="20" cy="20" r="14"/>' +
      '</g>' +
      '<circle cx="15.5" cy="18" r="1.8" fill="#1b2a4a"/><circle cx="24.5" cy="18" r="1.8" fill="#1b2a4a"/>' +
      '<path d="M15 23 Q20 27.5 25 23" stroke="#1b2a4a" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '</svg>'
    )
  }

  function render(body, onInstall) {
    var style = document.createElement('style')
    style.textContent =
      '@import url("https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Nunito:wght@600;700&display=swap");' +
      '#bt-install{position:fixed;left:16px;right:16px;bottom:16px;z-index:2147483000;' +
      'max-width:420px;margin:0 auto;background:#fff7ea;color:#1b2a4a;' +
      'border-radius:22px;padding:16px 16px 14px;box-shadow:0 20px 45px -15px rgba(27,42,74,0.4);' +
      'font-family:"Nunito",system-ui,sans-serif;display:flex;gap:12px;align-items:flex-start;' +
      'animation:bt-install-in .25s ease-out}' +
      '@keyframes bt-install-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}' +
      '#bt-install .bt-title{font-family:"Fredoka",system-ui,sans-serif;font-weight:700;font-size:15px;margin:0 0 2px}' +
      '#bt-install .bt-body{font-size:13px;font-weight:600;color:#5b6475;margin:0;line-height:1.4}' +
      '#bt-install .bt-actions{display:flex;gap:8px;margin-top:10px}' +
      '#bt-install button{font-family:"Nunito",system-ui,sans-serif;font-weight:700;font-size:13px;' +
      'border:none;border-radius:999px;padding:8px 14px;cursor:pointer}' +
      '#bt-install .bt-install-btn{background:#fbc531;color:#1b2a4a}' +
      '#bt-install .bt-dismiss-btn{background:transparent;color:#5b6475}' +
      '#bt-install .bt-close{position:absolute;top:10px;right:12px;background:none;border:none;' +
      'color:#9aa3b5;font-size:16px;cursor:pointer;line-height:1;padding:4px}'
    document.head.appendChild(style)

    var el = document.createElement('div')
    el.id = 'bt-install'
    el.innerHTML =
      '<button class="bt-close" aria-label="Dismiss">✕</button>' +
      '<div>' +
      sunMark(40) +
      '</div>' +
      '<div style="flex:1">' +
      '<p class="bt-title">Install BrightTwig</p>' +
      '<p class="bt-body">' +
      body +
      '</p>' +
      '<div class="bt-actions">' +
      (onInstall ? '<button class="bt-install-btn">Install</button>' : '') +
      '<button class="bt-dismiss-btn">Not now</button>' +
      '</div>' +
      '</div>'
    document.body.appendChild(el)

    function close() {
      setDismissed()
      el.remove()
    }
    el.querySelector('.bt-close').addEventListener('click', close)
    el.querySelector('.bt-dismiss-btn').addEventListener('click', close)
    var installBtn = el.querySelector('.bt-install-btn')
    if (installBtn && onInstall) {
      installBtn.addEventListener('click', function () {
        onInstall()
        el.remove()
      })
    }
    return el
  }

  if (isStandalone() || dismissed()) return

  if (isIos()) {
    window.addEventListener('load', function () {
      setTimeout(function () {
        if (dismissed()) return
        // iOS has no API to trigger "Add to Home Screen" directly — the closest
        // real action is opening the system share sheet it lives in, via the
        // Web Share API (supported since iOS 12.2). Older iOS without it falls
        // back to plain instructions pointing at Safari's own Share icon.
        var canShare = typeof navigator.share === 'function'
        render(
          canShare
            ? 'Tap Install, then choose "Add to Home Screen" from the menu that opens.'
            : 'Tap the Share icon below, then "Add to Home Screen" — for quick access, no browser bar.',
          canShare
            ? function () {
                navigator.share({ title: 'BrightTwig', url: location.origin + '/pages/brighttwig/' }).catch(function () {})
              }
            : null,
        )
      }, 1200)
    })
    return
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault()
    setTimeout(function () {
      if (dismissed()) return
      render('Add it to your home screen for quick access, even offline.', function () {
        event.prompt()
      })
    }, 1200)
  })

  window.addEventListener('appinstalled', setDismissed)
})()
