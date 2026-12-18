/* APMIC 官網前台互動：選單、進場動畫、表單送出 */
(function () {
  'use strict';
  var doc = document.documentElement;
  var header = document.getElementById('site-header');
  var toggle = document.getElementById('nav-toggle');
  var desktop = window.matchMedia('(min-width: 1101px)');

  // 頁首捲動陰影
  // 回到頂端：捲過一個半畫面後才出現
  var toTop = document.getElementById('to-top');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
    if (toTop) toTop.classList.toggle('show', window.scrollY > window.innerHeight * 1.5);
  }
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 手機選單
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = doc.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // 下拉選單：桌機滑入展開、點擊與鍵盤皆可操作
  var items = Array.prototype.slice.call(document.querySelectorAll('.nav-item.has-menu'));
  function closeAll(except) {
    items.forEach(function (item) {
      if (item !== except) {
        item.classList.remove('open');
        var b = item.querySelector('.nav-link');
        if (b) b.setAttribute('aria-expanded', 'false');
      }
    });
  }
  items.forEach(function (item) {
    var btn = item.querySelector('.nav-link');
    var timer;
    function set(open) {
      item.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var willOpen = !item.classList.contains('open');
      if (desktop.matches) closeAll(item);
      set(willOpen);
    });
    item.addEventListener('mouseenter', function () { if (desktop.matches) { clearTimeout(timer); closeAll(item); set(true); } });
    item.addEventListener('mouseleave', function () { if (desktop.matches) { timer = setTimeout(function () { set(false); }, 140); } });
  });
  document.addEventListener('click', function (e) { if (desktop.matches && !e.target.closest('.nav-item.has-menu')) closeAll(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeAll();
      if (doc.classList.contains('nav-open')) { doc.classList.remove('nav-open'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); }
    }
  });

  // 進場動畫
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // 里程碑「顯示更多」
  document.querySelectorAll('[data-timeline-more]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var tl = document.getElementById(btn.getAttribute('data-timeline-more'));
      if (tl) tl.classList.remove('collapsed');
      btn.parentNode.removeChild(btn);
    });
  });

  // 表單：以 AJAX 送出，失敗時瀏覽器仍可用一般方式送出
  document.querySelectorAll('form.js-ajax').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      if (!window.fetch || !window.FormData) return;
      e.preventDefault();
      var msg = form.querySelector('.form-msg');
      var btn = form.querySelector('button[type=submit]');
      var label = btn ? btn.innerHTML : '';
      form.querySelectorAll('.field.invalid').forEach(function (f) { f.classList.remove('invalid'); });
      form.querySelectorAll('.field-error').forEach(function (f) { f.textContent = ''; });
      if (msg) { msg.className = 'form-msg'; msg.textContent = ''; }
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (btn) { btn.disabled = true; btn.textContent = form.getAttribute('data-sending') || '…'; }
      // Google 表單：無法讀取回應，送出後直接顯示成功訊息
      if (/docs\.google\.com\/forms\//.test(form.action)) {
        var done = function () {
          if (msg) { msg.className = 'form-msg ok'; msg.textContent = msg.getAttribute('data-ok') || 'OK'; }
          form.reset();
          if (btn) { btn.disabled = false; btn.innerHTML = label; }
        };
        var hp = form.querySelector('[name=website]');
        if (hp && hp.value) { done(); return; }
        var fd = new FormData(form);
        fd.delete('website'); fd.delete('page');
        fd.forEach(function (v, k) {
          if (v === '__other_option__') fd.append(k + '.other_option_response', '其他');
        });
        fetch(form.action, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(fd) })
          .then(done)
          .catch(function () {
            if (msg) { msg.className = 'form-msg err'; msg.textContent = form.getAttribute('data-error') || 'Network error'; }
            if (btn) { btn.disabled = false; btn.innerHTML = label; }
          });
        return;
      }
      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
        credentials: 'same-origin'
      }).then(function (res) {
        return res.json().catch(function () { return { ok: false, message: '' }; });
      }).then(function (data) {
        if (msg) {
          msg.className = 'form-msg ' + (data.ok ? 'ok' : 'err');
          msg.textContent = data.message || (data.ok ? 'OK' : (form.getAttribute('data-error') || 'Error'));
        }
        if (data.ok) {
          form.reset();
        } else if (data.errors) {
          Object.keys(data.errors).forEach(function (name) {
            var input = form.querySelector('[name="' + name + '"]');
            var field = input && input.closest('.field');
            if (field) {
              field.classList.add('invalid');
              var err = field.querySelector('.field-error');
              if (err) err.textContent = data.errors[name][0];
            }
          });
        }
      }).catch(function () {
        if (msg) { msg.className = 'form-msg err'; msg.textContent = form.getAttribute('data-error') || 'Network error'; }
      }).then(function () {
        if (btn) { btn.disabled = false; btn.innerHTML = label; }
      });
    });
  });

  // 非 AJAX 送出後的結果訊息（?sent=1）
  var sent = /[?&]sent=([01])/.exec(location.search);
  if (sent) {
    var box = document.querySelector('#contact .form-msg');
    if (box) {
      box.className = 'form-msg ' + (sent[1] === '1' ? 'ok' : 'err');
      box.textContent = box.getAttribute(sent[1] === '1' ? 'data-ok' : 'data-fail') || '';
    }
  }
})();

/* 神秘預告頁（密碼門）：用通行碼解開加密的連結。頁面裡沒有通行碼，也沒有連結的明文。 */
(function () {
  var gate = document.querySelector('[data-gate]');
  if (!gate) return;
  var open = gate.querySelector('.gate-open'), field = gate.querySelector('.gate-field');
  var input = field.querySelector('input'), go = field.querySelector('.gate-go'), msg = gate.querySelector('.gate-msg');
  var bytes = function (b64) { return Uint8Array.from(atob(b64), function (c) { return c.charCodeAt(0); }); };
  var say = function (key, ok) { msg.textContent = key ? msg.dataset[key] : ''; msg.classList.toggle('ok', !!ok); };

  open.addEventListener('click', function () { open.hidden = true; field.hidden = false; input.focus(); });

  // 倒數計時
  var count = gate.querySelector('.gate-count'), until = count && Date.parse(count.dataset.until);
  if (until) {
    var pad = function (n) { return (n < 10 ? '0' : '') + n; }, cell = function (u) { return count.querySelector('[data-u="' + u + '"]'); };
    var tick = function () {
      var left = Math.max(0, Math.floor((until - Date.now()) / 1000));
      cell('d').textContent = Math.floor(left / 86400); cell('h').textContent = pad(Math.floor(left % 86400 / 3600));
      cell('m').textContent = pad(Math.floor(left % 3600 / 60)); cell('s').textContent = pad(left % 60);
    };
    tick(); setInterval(tick, 1000);
  }

  async function unlock() {
    var code = input.value.trim();
    if (!code || go.disabled) return;
    if (!(window.crypto && crypto.subtle)) return say('na');
    go.disabled = true; say('');
    try {
      var p = JSON.parse(gate.dataset.gate), cipher = bytes(p.c);
      var material = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits']);
      var key = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(p.s), iterations: p.i }, material, (32 + cipher.length) * 8));
      var check = new Uint8Array(await crypto.subtle.digest('SHA-256', key.slice(0, 32))), want = bytes(p.v), same = check.length === want.length;
      for (var i = 0; same && i < check.length; i++) same = check[i] === want[i];
      if (!same) throw new Error('wrong');
      var url = new TextDecoder().decode(cipher.map(function (b, i) { return b ^ key[32 + i]; }));
      if (!/^https:\/\//.test(url)) throw new Error('wrong');
      say('ok', true);
      setTimeout(function () { window.location.href = url; }, 500);
    } catch (e) {
      go.disabled = false; say('wrong');
      field.classList.remove('shake'); void field.offsetWidth; field.classList.add('shake');
      input.select();
    }
  }
  go.addEventListener('click', unlock);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); unlock(); } });
})();

/* 多則引言：圓點切換，並自動輪播（滑鼠移入或鍵盤操作時暫停） */
(function () {
  document.querySelectorAll('[data-quotes]').forEach(function (box) {
    var slides = box.querySelectorAll('.quotes-slide'), dots = box.querySelectorAll('.quotes-dots button');
    if (slides.length < 2) return;
    var current = 0, timer = null, reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function show(i) {
      current = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) { s.classList.toggle('is-active', n === current); s.setAttribute('aria-hidden', n === current ? 'false' : 'true'); });
      dots.forEach(function (d, n) { d.classList.toggle('is-active', n === current); d.setAttribute('aria-selected', n === current ? 'true' : 'false'); });
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() { stop(); if (!reduce) timer = setInterval(function () { show(current + 1); }, 7000); }
    dots.forEach(function (d, n) { d.addEventListener('click', function () { show(n); start(); }); });
    box.addEventListener('mouseenter', stop); box.addEventListener('mouseleave', start);
    box.addEventListener('focusin', stop); box.addEventListener('focusout', start);
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { show(current + 1); } else if (e.key === 'ArrowLeft') { show(current - 1); } else { return; }
      if (dots[current]) dots[current].focus();
    });
    var x0 = null;
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) { show(current + (dx < 0 ? 1 : -1)); start(); } });
    show(0); start();
  });

  // 地區與語言選擇器：點外面或按 Esc 收起
  var langMenus = Array.prototype.slice.call(document.querySelectorAll('.lang-menu'));
  if (langMenus.length) {
    document.addEventListener('click', function (e) {
      langMenus.forEach(function (m) { if (m.open && !m.contains(e.target)) m.open = false; });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      langMenus.forEach(function (m) {
        if (m.open) { m.open = false; var s = m.querySelector('summary'); if (s) s.focus(); }
      });
    });
  }
})();
