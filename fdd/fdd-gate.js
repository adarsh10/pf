/**
 * FDD password gate.
 * - Enter the password once; the unlock is remembered in localStorage.
 * - The password is checked as a SHA-256 hash. This is a client-side gate only.
 */
(function () {
  var ROOT = document.currentScript ? new URL('../', document.currentScript.src).href : '/';
  var KEY = 'pf_fdd_auth_v1';
  var HASH = '6449eb97dec6ccb6737e61927fb66405f5b96fe588af4f113def7368f5c6c241';

  try { if (localStorage.getItem(KEY) === HASH) return; } catch (e) {}

  var hide = document.createElement('style');
  hide.id = 'fdd-hide';
  hide.textContent = 'body > *:not(#fdd-gate){visibility:hidden!important} body{overflow:hidden!important}';
  document.head.appendChild(hide);

  // Small SHA-256 for non-secure contexts where crypto.subtle is missing.
  function sha256Fallback(ascii) {
    function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
    var maxWord = Math.pow(2, 32), result = '', words = [], bitLen = ascii.length * 8;
    var hash = [], k = [], primeCounter = 0, isComposite = {};
    for (var c = 2; primeCounter < 64; c++) {
      if (!isComposite[c]) {
        for (var i = 0; i < 313; i += c) isComposite[i] = c;
        hash[primeCounter] = (Math.pow(c, 0.5) * maxWord) | 0;
        k[primeCounter++] = (Math.pow(c, 1 / 3) * maxWord) | 0;
      }
    }
    hash = hash.slice(0, 8);
    ascii += '\x80';
    while (ascii.length % 64 - 56) ascii += '\x00';
    for (i = 0; i < ascii.length; i++) words[i >> 2] |= ascii.charCodeAt(i) << ((3 - i) % 4) * 8;
    words[words.length] = (bitLen / maxWord) | 0;
    words[words.length] = bitLen;
    for (var j = 0; j < words.length;) {
      var w = words.slice(j, j += 16), old = hash;
      hash = hash.slice(0, 8);
      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15], w2 = w[i - 2], a = hash[0], e = hash[4];
        var t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ (~e & hash[6])) + k[i] +
          (w[i] = i < 16 ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        var t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(t1 + t2) | 0].concat(hash);
        hash[4] = (hash[4] + t1) | 0;
      }
      for (i = 0; i < 8; i++) hash[i] = (hash[i] + old[i]) | 0;
    }
    for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) {
      var b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
    return result;
  }

  async function sha256(str) {
    if (window.crypto && crypto.subtle) {
      var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    }
    return sha256Fallback(unescape(encodeURIComponent(str)));
  }

  function build() {
    var gate = document.createElement('div');
    gate.id = 'fdd-gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-labelledby', 'fddGateTitle');
    gate.innerHTML =
      '<div class="fdd-gate-card">' +
        '<div class="fdd-gate-lock" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></div>' +
        '<div class="fdd-badges fdd-badges--center"><span class="fdd-badge fdd-badge--hot">Highly confidential</span><span class="fdd-badge">NDA</span></div>' +
        '<h2 class="fdd-gate-title" id="fddGateTitle">Forward Deployed Designer work</h2>' +
        '<p class="fdd-gate-sub">This work is under NDA. Enter the password to see it. You only need to do this once on this device.</p>' +
        '<form class="fdd-gate-form" id="fddGateForm" autocomplete="off">' +
          '<label class="fdd-sr" for="fddGateInput">Password</label>' +
          '<input type="password" id="fddGateInput" class="fdd-gate-input" placeholder="Enter password" autocomplete="current-password" />' +
          '<p class="fdd-gate-error" id="fddGateError" role="alert"></p>' +
          '<button type="submit" class="fdd-gate-btn" id="fddGateBtn">Unlock</button>' +
        '</form>' +
        '<a class="fdd-gate-back" href="' + ROOT + 'index.html">Back to portfolio</a>' +
      '</div>';
    return gate;
  }

  document.addEventListener('DOMContentLoaded', function () {
    var gate = build();
    document.body.appendChild(gate);
    var form = document.getElementById('fddGateForm');
    var input = document.getElementById('fddGateInput');
    var error = document.getElementById('fddGateError');
    var btn = document.getElementById('fddGateBtn');
    input.focus();

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var val = input.value.trim();
      if (!val) return;
      btn.disabled = true;
      error.textContent = '';
      var h = await sha256(val);
      if (h === HASH) {
        try { localStorage.setItem(KEY, HASH); } catch (err) {}
        hide.remove();
        gate.classList.add('is-out');
        setTimeout(function () { gate.remove(); }, 350);
      } else {
        error.textContent = 'Wrong password. Try again.';
        input.value = '';
        input.focus();
        btn.disabled = false;
      }
    });
  });
})();
