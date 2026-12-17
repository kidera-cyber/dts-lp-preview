/*!
 * PAL 配送サービスサイト インタラクション（スマートフォン・タブレット・PC共通）
 * - 依存ライブラリなし／グローバル変数なし（IIFE）
 * - 画面幅による切り替え：768px〜 タブレット・PC／1024px〜 PC（CSSと同じ値）
 * - JSが動かない場合も全コンテンツを閲覧可能（各機能はJSで「上乗せ」する設計）
 * - リンクの既定動作（遷移）は止めない → GA4/GTMのクリック計測を妨げない
 */
(function () {
  'use strict';
  var root = document.querySelector('.pds');
  if (!root) return;
  document.documentElement.classList.add('pds-js');
  root.classList.add('pds-js');

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* ---------- 1. ハンバーガーメニュー ---------- */
  var burger = root.querySelector('[data-pds-menu-toggle]');
  var menu = root.querySelector('#pds-menu');
  // 背面スクロールの停止：html/bodyの overflow:hidden（CSS .pds-lock）＋メニュー側の overscroll-behavior:contain。
  // bodyを position:fixed にする方式は、追従ヘッダーごと画面外へ動いて「閉じる」ボタンが押せなくなるため使わない。
  // iOSで背面がわずかに動く場合に備え、メニュー外でのタッチスクロールだけを止める。
  function blockTouch(e) { if (!e.target.closest('#pds-menu')) e.preventDefault(); }
  function lockScroll(on) {
    document.documentElement.classList.toggle('pds-lock', on);
    if (on) document.addEventListener('touchmove', blockTouch, { passive: false });
    else document.removeEventListener('touchmove', blockTouch, { passive: false });
  }
  function setMenu(open, restoreFocus) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    burger.querySelector('em').textContent = open ? 'CLOSE' : 'MENU';
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (open) { menu.removeAttribute('inert'); } else { menu.setAttribute('inert', ''); }
    lockScroll(open);
    updateSticky();
    if (open) { var f = menu.querySelector('a'); if (f) f.focus({ preventScroll: true }); }
    else if (restoreFocus) { burger.focus({ preventScroll: true }); }
  }
  if (burger && menu) {
    menu.setAttribute('inert', '');
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true', true); });
    // メニュー内のリンクをタップしたら閉じる（遷移・ページ内移動は妨げない）
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false, false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') setMenu(false, true);
    });
  }

  /* ---------- 2. アコーディオン（<details>を短いアニメーションで開閉） ---------- */
  root.querySelectorAll('details[data-pds-acc]').forEach(function (d) {
    var summary = d.querySelector('summary');
    var body = summary.nextElementSibling;
    var running = null;
    summary.addEventListener('click', function (e) {
      if (reduce || !body.animate) return; // 標準の開閉に任せる
      e.preventDefault();
      if (running) running.cancel();
      var opening = !d.open;
      if (opening) d.open = true;
      var h = body.scrollHeight;
      body.classList.add('pds-acc-anim');
      running = body.animate(
        opening ? [{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }]
                : [{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }],
        { duration: 220, easing: 'cubic-bezier(.2,.7,.3,1)' }
      );
      running.onfinish = function () {
        if (!opening) d.open = false;
        body.classList.remove('pds-acc-anim');
        running = null;
      };
    });
  });

  /* ---------- 3. 横スワイプ（導入事例）：インジケーター連動＋ボタン操作 ---------- */
  root.querySelectorAll('[data-pds-carousel]').forEach(function (car) {
    var track = car.querySelector('.pds-car__track');
    var slides = Array.prototype.slice.call(track.children);
    var dots = Array.prototype.slice.call(car.querySelectorAll('.pds-dots button'));
    var prev = car.querySelector('[data-pds-prev]');
    var next = car.querySelector('[data-pds-next]');
    var count = car.querySelector('.pds-car__count');
    var cur = 0, lockUntil = 0;
    function go(i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      var left = slides[i].offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).scrollPaddingLeft || 0);
      track.scrollTo({ left: left, behavior: reduce ? 'auto' : 'smooth' });
      mark(i); lockUntil = Date.now() + 600; // ボタン・インジケーター操作時は即座に反映
    }
    function mark(i) {
      cur = i;
      dots.forEach(function (b, k) { b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
      slides.forEach(function (s, k) { s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
      if (prev) prev.disabled = i === 0;
      if (next) next.disabled = i === slides.length - 1;
      if (count) count.textContent = ('0' + (i + 1)).slice(-2) + ' / ' + ('0' + slides.length).slice(-2);
    }
    dots.forEach(function (b, k) { b.addEventListener('click', function () { go(k); }); });
    if (prev) prev.addEventListener('click', function () { go(cur - 1); });
    if (next) next.addEventListener('click', function () { go(cur + 1); });
    // スクロール位置から現在のスライドを判定（スワイプ・ボタンの両方に追従）
    var t = null;
    track.addEventListener('scrollend', function () { lockUntil = 0; track.dispatchEvent(new Event('scroll')); });
    track.addEventListener('scroll', function () {
      if (t) return;
      t = requestAnimationFrame(function () {
        t = null;
        if (Date.now() < lockUntil) return;
        var x = track.scrollLeft, best = 0, d = Infinity;
        // 右端まで達したら最後のスライド（最後の1枚は左端まで寄らないため）
        if (x >= track.scrollWidth - track.clientWidth - 4) { if (cur !== slides.length - 1) mark(slides.length - 1); return; }
        slides.forEach(function (s, k) {
          var dd = Math.abs(s.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).scrollPaddingLeft || 0) - x);
          if (dd < d) { d = dd; best = k; }
        });
        if (best !== cur) mark(best);
      });
    }, { passive: true });
    // 非表示スライド内のリンクにフォーカスが来たら、そのスライドを表示
    track.addEventListener('focusin', function (e) {
      var s = e.target.closest('.pds-case'); var k = slides.indexOf(s); if (k > -1 && k !== cur) go(k);
    });
    mark(0);
  });

  /* ---------- 4. 追従CTA ---------- */
  var sticky = root.querySelector('.pds-sticky');
  var watch = { fv: false, end: false };
  function updateSticky() {
    if (!sticky) return;
    var menuOpen = burger && burger.getAttribute('aria-expanded') === 'true';
    var show = !watch.fv && !watch.end && !menuOpen;
    sticky.classList.toggle('is-shown', show);
    sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
    if (show) sticky.removeAttribute('inert'); else sticky.setAttribute('inert', '');
  }
  if (sticky && hasIO) {
    var fvCta = root.querySelector('[data-pds-fv-cta]');
    var ends = root.querySelectorAll('[data-pds-sticky-hide]');
    var endState = new Map();
    watch.fv = true; // 初期表示ではFVのCTAが見えている前提
    var fvIO = new IntersectionObserver(function (en) {
      en.forEach(function (e) { watch.fv = e.isIntersecting || e.boundingClientRect.top > 0; });
      updateSticky();
    }, { threshold: 0 });
    if (fvCta) fvIO.observe(fvCta);
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { endState.set(e.target, e.isIntersecting); });
      watch.end = Array.from(endState.values()).some(Boolean);
      updateSticky();
    }, { threshold: 0, rootMargin: '0px 0px -40px 0px' });
    ends.forEach(function (el) { io.observe(el); });
  }
  updateSticky();

  /* ---------- 5. スクロール時のフェードイン（見出し・理由のみ／初期表示範囲外の要素だけ） ---------- */
  if (!reduce && hasIO) {
    var targets = root.querySelectorAll('[data-pds-reveal]');
    var vh = window.innerHeight;
    var rio = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); rio.unobserve(e.target); } });
    }, { threshold: 0.15 });
    targets.forEach(function (el) {
      if (el.getBoundingClientRect().top < vh) return; // 最初から見えている要素は動かさない
      el.classList.add('pds-reveal');
      rio.observe(el);
    });
    // 印刷時は未表示の要素もすべて表示する
    window.addEventListener('beforeprint', function () { targets.forEach(function (el) { el.classList.add('is-in'); }); });
  }

  /* ---------- 6. タブ切り替え（サービス） ---------- */
  root.querySelectorAll('[data-pds-tabs]').forEach(function (box) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    function select(i, focus) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        panels[k].hidden = !on;
        panels[k].classList.remove('is-entering');
      });
      if (!reduce) { void panels[i].offsetWidth; panels[i].classList.add('is-entering'); }
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { if (t.getAttribute('aria-selected') !== 'true') select(k, false); });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? k + 1 : e.key === 'ArrowLeft' ? k - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
        if (n === null) return;
        e.preventDefault(); select((n + tabs.length) % tabs.length, true);
      });
    });
    // 初期状態：1つ目を表示（JSが無効な場合は2つとも縦に表示される）
    tabs.forEach(function (t, k) { panels[k].hidden = k !== 0; });
  });

  /* ---------- 7. スクロール連動：ステッカーの回転 ---------- */
  var spins = Array.prototype.slice.call(root.querySelectorAll('[data-pds-spin]'));
  var ticking = false;
  function onScroll() {
    ticking = false;
    var vh = window.innerHeight;
    spins.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var base = parseFloat(el.getAttribute('data-pds-spin')) || 0;
      // 基準位置（読み込み時に画面内なら読み込み時の位置、画面外なら画面の35%の高さ）で元の角度になり、スクロール量に応じて回転
      var ref = el.__pdsRef;
      el.style.transform = 'rotate(' + (base + (ref - r.top) * 0.18).toFixed(1) + 'deg)';
    });
  }
  spins.forEach(function (el) {
    var t = el.getBoundingClientRect().top;
    el.__pdsRef = t < window.innerHeight ? t : window.innerHeight * 0.35;
  });
  if (!reduce && spins.length) {
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 8. 表示されたときの動き（マーカー・手描き線・スライドイン） ---------- */
  if (!reduce && hasIO) {
    var waits = root.querySelectorAll('[data-pds-draw],[data-pds-slide],[data-pds-stagger]');
    var vh2 = window.innerHeight;
    var wio = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.remove('pds-wait'); e.target.classList.add('is-in'); wio.unobserve(e.target);
      });
    }, { threshold: 0.4 });
    var d = 0;
    waits.forEach(function (el) {
      if (el.getBoundingClientRect().top < vh2) return; // 最初から見えている要素は動かさない
      if (el.hasAttribute('data-pds-slide')) el.style.setProperty('--d', d++ % 4);
      el.classList.add('pds-wait');
      wio.observe(el);
    });
    window.addEventListener('beforeprint', function () { waits.forEach(function (el) { el.classList.remove('pds-wait'); el.classList.add('is-in'); }); });
  }
  /* ---------- 9. タブレット・PC：写真のマスクリビール／控えめなスライドイン ---------- */
  var mqWide = window.matchMedia('(min-width:768px)');
  var mqLg = window.matchMedia('(min-width:1024px)');
  if (!reduce && hasIO && mqWide.matches) {
    var lgs = root.querySelectorAll('[data-pds-lg]');
    var vh3 = window.innerHeight;
    var reveal = function (el) { el.classList.remove('pds-lgw'); el.classList.add('is-in'); };
    var lio = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        var t = e.target; lio.unobserve(t);
        // 写真は読み込み完了を待ってから開く（読み込み前に動きが終わらないように）
        var img = t.getAttribute('data-pds-lg') === 'mask' && t.querySelector('img');
        if (img && !img.complete) {
          img.addEventListener('load', function () { reveal(t); }, { once: true });
          img.addEventListener('error', function () { reveal(t); }, { once: true });
        } else { reveal(t); }
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
    // 隠した画像はブラウザの遅延読み込みが働かないため、画面に入る800px手前で読み込みを開始する
    var pre = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        var img = e.target.querySelector('img'); if (img) img.loading = 'eager';
        pre.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px 800px 0px' });
    lgs.forEach(function (el) {
      if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') return; // 非表示の要素は対象外
      if (el.getBoundingClientRect().top < vh3 * 0.9) return;                   // 最初から見えている要素は動かさない
      el.classList.add('pds-lgw');
      if (el.getAttribute('data-pds-lg') === 'mask') pre.observe(el);
      lio.observe(el);
    });
    window.addEventListener('beforeprint', function () { lgs.forEach(function (el) { el.classList.remove('pds-lgw'); el.classList.add('is-in'); }); });
  }

  /* ---------- 10. タブレット・PC：背景の英字のスクロール連動（わずかな視差） ---------- */
  var pars = Array.prototype.slice.call(root.querySelectorAll('[data-pds-parallax]'));
  if (!reduce && pars.length) {
    var pTick = false;
    var runPar = function () {
      pTick = false;
      if (!mqWide.matches) return;
      var vh = window.innerHeight;
      pars.forEach(function (el) {
        var box = el.parentElement.getBoundingClientRect();
        if (box.bottom < 0 || box.top > vh) return;
        var k = parseFloat(el.getAttribute('data-pds-parallax')) || 0;
        el.style.transform = 'translate3d(0,' + ((box.top + box.height / 2 - vh / 2) * k).toFixed(1) + 'px,0)';
      });
    };
    window.addEventListener('scroll', function () { if (!pTick) { pTick = true; requestAnimationFrame(runPar); } }, { passive: true });
    window.addEventListener('resize', runPar, { passive: true });
    runPar();
  }

  /* ---------- 11. PC：FAQの1問目を開いた状態で表示（Figma最終版どおり。SPはすべて閉じる） ---------- */
  var faqFirst = root.querySelector('[data-pds-faq] details');
  if (faqFirst && mqLg.matches) faqFirst.open = true;

  /* ---------- 12. 画面幅がPCに広がったらメニューを閉じる（PCではメニューを使わない） ---------- */
  var onLg = function (e) { if (e.matches && burger && burger.getAttribute('aria-expanded') === 'true') setMenu(false, false); };
  if (mqLg.addEventListener) mqLg.addEventListener('change', onLg); else if (mqLg.addListener) mqLg.addListener(onLg);
  /* ---------- 13. タブレット・PC：常時動く装飾の再生制御
     - 画面内にあるセクションだけ再生（.pds-run）。画面外は停止して負荷を抑える
     - 「背景の動きを止める」ボタン：html.pds-still で停止。選択はこのブラウザに保存
     - 動きを減らす設定では、ボタンも動きも出さない ---------- */
  var loops = root.querySelectorAll('[data-pds-loop]');
  var motionBtn = root.querySelector('[data-pds-motion]');
  if (!reduce && hasIO && loops.length) {
    var loopIO = new IntersectionObserver(function (en) {
      en.forEach(function (e) { e.target.classList.toggle('pds-run', e.isIntersecting); });
    }, { threshold: 0 });
    loops.forEach(function (el) { loopIO.observe(el); });
    if (motionBtn) {
      var setStill = function (on) {
        document.documentElement.classList.toggle('pds-still', on);
        motionBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        motionBtn.querySelector('.pds-motion__txt').textContent = on ? '背景の動きを再開する' : '背景の動きを止める';
        try { localStorage.setItem('pds-motion', on ? 'off' : 'on'); } catch (err) { /* 保存できない環境では無視 */ }
      };
      var saved = null;
      try { saved = localStorage.getItem('pds-motion'); } catch (err) { /* 無視 */ }
      motionBtn.hidden = false;
      setStill(saved === 'off');
      motionBtn.addEventListener('click', function () { setStill(!document.documentElement.classList.contains('pds-still')); });
    }
  }
  /* ---------- 14. タブレット・PC：背景英字のマーキー速度
     トラックの半分（＝1ループの移動量）÷ 毎秒20px で所要時間を設定。フォント読み込み後と画面幅変更時に再計算 ---------- */
  var marqs = root.querySelectorAll('[data-pds-marq]');
  if (marqs.length) {
    var MARQ_SPEED = 20; // px/秒
    var setMarq = function () {
      marqs.forEach(function (tr) {
        var vertical = tr.parentElement.classList.contains('pds-marq--y');
        var half = (vertical ? tr.scrollHeight : tr.scrollWidth) / 2;
        if (half > 0) tr.style.setProperty('--marq-dur', (half / MARQ_SPEED).toFixed(1) + 's');
      });
    };
    setMarq();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(setMarq);
    var mqT;
    window.addEventListener('resize', function () { clearTimeout(mqT); mqT = setTimeout(setMarq, 200); }, { passive: true });
  }
})();
