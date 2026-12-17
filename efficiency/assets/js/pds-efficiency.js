/*!
 * PAL 配送サービスサイト PAGE 03「配送業務効率化」固有のインタラクション（スマートフォン）
 * - 共通の pds.js（PAGE 01・02と同じファイル・変更なし）の後に読み込む
 *   （横スワイプ＝data-pds-carousel、アコーディオン＝data-pds-acc、追従CTA＝data-pds-fv-cta／data-pds-sticky-hide、
 *     ステッカー回転＝data-pds-spin、手描き線＝data-pds-draw、スライドイン＝data-pds-slide は pds.js が担当）
 * - このファイルの担当：
 *   1. お悩みの課題タグ → 対応する改善支援のカードへ移動して強調
 *   2. 目次ボトムシート＋表示中のセクションの印（PAGE 02の pds-vehicle.js から移植）
 *   3. BEFORE／AFTERのポイント別ビューア（切り替え・課題の選択・番号ピン連動・拡大）
 *   4. ご相談から業務改善までの点線タイムライン（スクロール量に応じて進む。PAGE 02の道路タイムラインを移植）
 *   5. 改善事例の数値（表示時に1回だけ短く数え上げ）
 *   6. DTS & DATA：画面イメージの表示時の動き・点線の伸び・画像の拡大表示
 *   7. 768px以上：改善支援のカードを並べて表示、「取り組みの内容」・FAQの残りを開いた状態に、FAQは閉じた状態で開始
 *   - BEFORE／AFTERは1024px以上で2枚並び（拡大なし・説明は4列）。767px以下・タブレットは切り替え＋拡大
 * - 依存ライブラリなし／グローバル変数なし／JSが動かない場合も全内容を閲覧可能
 */
(function () {
  'use strict';
  var root = document.querySelector('.pds--efficiency');
  if (!root) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var mqWide = window.matchMedia('(min-width:768px)');
  var mqLg = window.matchMedia('(min-width:1024px)');
  var hd = function () { var h = root.querySelector('.pds-hd'); return h ? h.offsetHeight : 60; };
  function onMq(mq, fn) { if (mq.addEventListener) mq.addEventListener('change', fn); else if (mq.addListener) mq.addListener(fn); }
  function scrollToEl(el, offset) {
    var y = el.getBoundingClientRect().top + window.pageYOffset - hd() - (offset || 8);
    window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
  }
  function flash(el) {
    if (!el) return;
    el.classList.add('is-flash');
    setTimeout(function () { el.classList.remove('is-flash'); }, 1200);
  }
  function once(el, fn, threshold) {
    if (!el) return;
    if (!hasIO) { fn(); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); fn(); } });
    }, { threshold: threshold || 0.4 });
    io.observe(el);
  }

  /* ---------- 1. お悩みの課題タグ → 対応する改善支援へ ----------
     課題1→01、課題2→03、課題3→02、課題4→03（設計書の暫定案） */
  var issueToService = { 1: 0, 2: 2, 3: 1, 4: 2 };
  var scar = root.querySelector('.pds-scar');
  var tnav = scar ? Array.prototype.slice.call(scar.querySelectorAll('.pds-tnav button')) : [];
  var cards = scar ? Array.prototype.slice.call(scar.querySelectorAll('.pds-car__track > .pds-scard')) : [];
  root.querySelectorAll('[data-eff-jump]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var k = issueToService[a.getAttribute('data-eff-jump')];
      if (k === undefined || !scar) return;
      e.preventDefault();
      if (mqWide.matches) { // タブレット・PC：カードを並べて表示しているため、カードそのものへ
        scrollToEl(cards[k], 24);
        setTimeout(function () { flash(cards[k]); }, reduce ? 0 : 450);
        cards[k].setAttribute('tabindex', '-1'); cards[k].focus({ preventScroll: true });
        return;
      }
      scrollToEl(scar, 12);
      // 縦スクロールが落ち着いてからカードを切り替える（番号タブのクリック＝pds.js の横スワイプ処理）
      setTimeout(function () {
        if (tnav[k]) tnav[k].click();
        setTimeout(function () { flash(cards[k]); }, reduce ? 0 : 350);
      }, reduce ? 0 : 450);
      if (tnav[k]) tnav[k].focus({ preventScroll: true });
    });
  });

  /* ---------- 2. 目次ボトムシート（PAGE 02から移植。最下段のボタンは無し） ---------- */
  var toc = root.querySelector('#pds-toc');
  var openBtn = root.querySelector('[data-pds-toc-open]');
  var sheet = toc && toc.querySelector('.pds-toc__sheet');
  var lastFocus = null;
  function blockTouch(e) { if (!e.target.closest('.pds-toc__sheet')) e.preventDefault(); }
  function setToc(open) {
    if (!toc) return;
    if (open) {
      lastFocus = document.activeElement;
      toc.hidden = false;
      document.documentElement.classList.add('pds-lock');
      document.addEventListener('touchmove', blockTouch, { passive: false });
      openBtn.setAttribute('aria-expanded', 'true');
      requestAnimationFrame(function () { requestAnimationFrame(function () { toc.classList.add('is-open'); }); });
      var cur = toc.querySelector('[aria-current="location"]') || toc.querySelector('a');
      (cur || sheet).focus({ preventScroll: true });
    } else {
      toc.classList.remove('is-open');
      document.documentElement.classList.remove('pds-lock');
      document.removeEventListener('touchmove', blockTouch, { passive: false });
      openBtn.setAttribute('aria-expanded', 'false');
      setTimeout(function () { if (!toc.classList.contains('is-open')) toc.hidden = true; }, reduce ? 0 : 300);
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
  }
  if (toc && openBtn && sheet) {
    openBtn.setAttribute('aria-expanded', 'false');
    openBtn.addEventListener('click', function () { setToc(true); });
    toc.querySelectorAll('[data-pds-toc-close]').forEach(function (b) { b.addEventListener('click', function () { setToc(false); }); });
    toc.querySelectorAll('.pds-toc__list a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var target = root.querySelector(a.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        lastFocus = null;
        setToc(false);
        scrollToEl(target, 0);
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        if (history.replaceState) history.replaceState(null, '', a.getAttribute('href'));
      });
    });
    document.addEventListener('keydown', function (e) {
      if (toc.hidden) return;
      if (e.key === 'Escape') { setToc(false); return; }
      if (e.key === 'Tab') {
        var f = Array.prototype.slice.call(sheet.querySelectorAll('a,button')).filter(function (el) { return el.offsetParent; });
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var y0 = null;
    sheet.addEventListener('touchstart', function (e) { y0 = sheet.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
    sheet.addEventListener('touchmove', function (e) {
      if (y0 === null) return;
      var dy = e.touches[0].clientY - y0;
      if (dy > 0) sheet.style.transform = 'translateY(' + dy + 'px)';
    }, { passive: true });
    sheet.addEventListener('touchend', function (e) {
      if (y0 === null) return;
      var dy = e.changedTouches[0].clientY - y0;
      sheet.style.transform = '';
      y0 = null;
      if (dy > 80) setToc(false);
    });
    onMq(mqLg, function (e) { if (e.matches && !toc.hidden) setToc(false); });
  }
  if (toc && hasIO) {
    var links = {};
    toc.querySelectorAll('.pds-toc__list a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var vis = new Map();
    var spy = new IntersectionObserver(function (en) {
      en.forEach(function (e) { vis.set(e.target.id, e.isIntersecting); });
      var cur = null;
      root.querySelectorAll('[data-pds-section]').forEach(function (s) { if (!cur && vis.get(s.id)) cur = s.id; });
      Object.keys(links).forEach(function (k) {
        if (k === cur) links[k].setAttribute('aria-current', 'location'); else links[k].removeAttribute('aria-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    root.querySelectorAll('[data-pds-section]').forEach(function (s) { spy.observe(s); });
  }

  /* ---------- 3. BEFORE／AFTERのポイント別ビューア ----------
     - 初期状態：BEFORE・課題1を選択（操作しなくても1の課題と改善後の一言が読める）
     - BEFORE／AFTERを切り替えても、選択中の課題と拡大の状態は維持
     - 番号ピンと「課題を選ぶ」ボタンは常に連動
     - 拡大（data-eff-zoom がある場合のみ）：初期は全体表示。「拡大」で選択中の課題の場所を1.8倍に。
       左上の縮小図に現在地の枠を表示し、全体の構図を見失わないようにする。ステージの外形は変わらない */
  var ba = root.querySelector('[data-eff-ba]');
  if (ba) {
    var stage = ba.querySelector('.pds-ba__stage');
    var canvas = ba.querySelector('.pds-ba__canvas');
    var stTabs = Array.prototype.slice.call(ba.querySelectorAll('[data-ba-state]'));
    var pins = Array.prototype.slice.call(ba.querySelectorAll('.pds-ba__pin'));
    var ptBtns = Array.prototype.slice.call(ba.querySelectorAll('.pds-ba__pts button'));
    var items = Array.prototype.slice.call(ba.querySelectorAll('.pds-ba__list li'));
    var zoomBtn = ba.querySelector('.pds-ba__zoom');
    var mini = ba.querySelector('.pds-ba__mini');
    var miniImg = mini && mini.querySelector('img');
    var miniBox = mini && mini.querySelector('i');
    var canZoom = ba.hasAttribute('data-eff-zoom');
    var SCALE = 1.8;
    var st = { state: 'before', pt: '1', zoom: false };
    var lgLoaded = false;

    var pos = {};
    pins.forEach(function (p) {
      pos[p.getAttribute('data-ba-pt')] = { x: parseFloat(p.style.getPropertyValue('--x')) / 100, y: parseFloat(p.style.getPropertyValue('--y')) / 100 };
    });
    function loadLarge() {
      // 拡大を初めて使ったときだけ高解像度版に差し替え（通常表示は幅780pxの画像）
      if (lgLoaded) return; lgLoaded = true;
      ba.querySelectorAll('.pds-ba__img img[data-lg]').forEach(function (img) {
        var hi = new Image();
        hi.onload = function () { img.src = hi.src; };
        hi.src = img.getAttribute('data-lg');
      });
    }
    function applyZoom() {
      if (mqLg.matches) st.zoom = false; // PC：2枚並びのため拡大しない
      var s = st.zoom ? SCALE : 1;
      var tx = 0, ty = 0;
      if (st.zoom) {
        var p = pos[st.pt];
        // 選択中の場所を中央に。画像の外が見えないよう端で止める（0〜1 − s の範囲）
        tx = Math.min(0, Math.max(1 - s, 0.5 - p.x * s));
        ty = Math.min(0, Math.max(1 - s, 0.5 - p.y * s));
      }
      canvas.style.transform = 'translate(' + (tx * 100) + '%,' + (ty * 100) + '%) scale(' + s + ')';
      canvas.style.setProperty('--inv', (1 / s).toFixed(4));
      ba.classList.toggle('is-zoom', st.zoom);
      if (miniBox) {
        miniBox.style.setProperty('--mx', (-tx / s * 100) + '%');
        miniBox.style.setProperty('--my', (-ty / s * 100) + '%');
        miniBox.style.setProperty('--mw', (100 / s) + '%');
        miniBox.style.setProperty('--mh', (100 / s) + '%');
      }
      if (zoomBtn) {
        zoomBtn.setAttribute('aria-pressed', st.zoom ? 'true' : 'false');
        zoomBtn.querySelector('span').textContent = st.zoom ? '全体' : '拡大';
        zoomBtn.setAttribute('aria-label', st.zoom ? '全体を表示する' : '選択中の課題の場所を拡大する');
      }
    }
    function render(opts) {
      opts = opts || {};
      stage.setAttribute('data-state', st.state);
      ba.setAttribute('data-state', st.state);
      stage.setAttribute('aria-labelledby', st.state === 'before' ? 'ba-tab-b' : 'ba-tab-a');
      stTabs.forEach(function (t) {
        var on = t.getAttribute('data-ba-state') === st.state;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
      pins.forEach(function (p) { p.setAttribute('aria-pressed', p.getAttribute('data-ba-pt') === st.pt ? 'true' : 'false'); });
      ptBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-ba-pt') === st.pt ? 'true' : 'false'); });
      ba.querySelectorAll('.pds-ba__ttl').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-ba-pt') === st.pt ? 'true' : 'false'); });
      items.forEach(function (li) { li.classList.toggle('is-cur', li.getAttribute('data-ba-pt') === st.pt); });
      if (miniImg) miniImg.src = ba.querySelector(st.state === 'before' ? '.pds-ba__img--b img' : '.pds-ba__img--a img').getAttribute('src');
      applyZoom();
      if (opts.pulse && !reduce) {
        visiblePins(st.pt).forEach(function (pin) { pin.classList.remove('is-pulse'); void pin.offsetWidth; pin.classList.add('is-pulse'); });
      }
    }
    // 見えているピン（SP・タブレット：表示中の1枚／PC：2枚とも）
    function visiblePins(pt) {
      var sel = '.pds-ba__pin[data-ba-pt="' + pt + '"]';
      if (mqLg.matches) return Array.prototype.slice.call(ba.querySelectorAll(sel));
      var p = ba.querySelector((st.state === 'before' ? '.pds-ba__img--b ' : '.pds-ba__img--a ') + sel);
      return p ? [p] : [];
    }
    function setPoint(pt) { if (pt === st.pt) return; st.pt = pt; render({ pulse: true }); }
    function setState(s, focus) {
      if (s !== st.state) { st.state = s; render(); }
      if (focus) { var t = ba.querySelector('[data-ba-state="' + s + '"]'); if (t) t.focus(); }
    }
    stTabs.forEach(function (t, k) {
      t.addEventListener('click', function () { setState(t.getAttribute('data-ba-state'), false); });
      t.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        setState(stTabs[(k + 1) % 2].getAttribute('data-ba-state'), true);
      });
    });
    pins.forEach(function (p) { p.addEventListener('click', function () { setPoint(p.getAttribute('data-ba-pt')); }); });
    ptBtns.forEach(function (b) { b.addEventListener('click', function () { setPoint(b.getAttribute('data-ba-pt')); }); });
    // PC：説明の各列（見出しボタン）でも選べる。マウスを乗せたときも選択を移す
    ba.querySelectorAll('.pds-ba__ttl').forEach(function (b) { b.addEventListener('click', function () { setPoint(b.getAttribute('data-ba-pt')); }); });
    items.forEach(function (li) { li.addEventListener('mouseenter', function () { if (mqLg.matches) setPoint(li.getAttribute('data-ba-pt')); }); });
    pins.forEach(function (p) { p.addEventListener('mouseenter', function () { if (mqLg.matches) setPoint(p.getAttribute('data-ba-pt')); }); });
    onMq(mqLg, function () { render(); });
    if (canZoom && zoomBtn) {
      zoomBtn.hidden = false;
      zoomBtn.addEventListener('click', function () { st.zoom = !st.zoom; if (st.zoom) loadLarge(); render(); });
      ba.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st.zoom) { st.zoom = false; render(); zoomBtn.focus(); } });
    } else if (mini) { mini.remove(); }
    // AFTERの画像は、セクションが近づいた時点で先に読み込む（切り替え時に待たせない）
    if (hasIO) {
      var pre = new IntersectionObserver(function (en) {
        en.forEach(function (e) {
          if (!e.isIntersecting) return;
          ba.querySelectorAll('.pds-ba__img img').forEach(function (img) { img.loading = 'eager'; });
          pre.disconnect();
        });
      }, { rootMargin: '0px 0px 600px 0px' });
      pre.observe(ba);
    }
    render();
    // 画面に入ったとき：選択中のピン（課題1）の位置を1回だけ知らせる
    once(stage, function () {
      if (reduce) return;
      visiblePins(st.pt).forEach(function (pin) { pin.classList.add('is-pulse'); });
    }, 0.6);
  }

  /* ---------- 4. 点線タイムライン（画面の62%の高さを現在地とし、点線が上から進む） ---------- */
  var pline = root.querySelector('[data-eff-pline]');
  if (pline) {
    var steps = Array.prototype.slice.call(pline.querySelectorAll('.pds-pline__steps li'));
    var tick = false;
    var update = function () {
      tick = false;
      var r = pline.getBoundingClientRect(), vh = window.innerHeight, line = vh * 0.62;
      if (mqLg.matches) { // PC：横のタイムライン。セクションが画面に入るにつれて左から順に点灯
        var pp = Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (vh * 0.5)));
        pline.style.setProperty('--pp', pp.toFixed(3));
        steps.forEach(function (li, i) { li.classList.toggle('is-on', pp >= (i / (steps.length - 1)) * 0.98); });
        return;
      }
      var p = Math.min(1, Math.max(0, (line - r.top) / r.height));
      pline.style.setProperty('--p', p.toFixed(3));
      steps.forEach(function (li) {
        var n = li.querySelector('.pds-pline__n').getBoundingClientRect();
        li.classList.toggle('is-on', n.top + n.height / 2 < line);
      });
    };
    if (reduce) {
      pline.style.setProperty('--p', '1'); pline.style.setProperty('--pp', '1');
      steps.forEach(function (li) { li.classList.add('is-on'); });
    } else {
      window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
      window.addEventListener('resize', update, { passive: true });
      update();
    }
  }

  /* ---------- 5. 改善事例の数値：表示時に1回だけ0.7秒で数え上げ（HTMLは最終値のまま） ---------- */
  var kpi = root.querySelector('[data-eff-count]');
  if (kpi && !reduce && hasIO && kpi.getBoundingClientRect().top > window.innerHeight) {
    var nums = Array.prototype.slice.call(kpi.querySelectorAll('[data-to]'));
    once(kpi, function () {
      var t0 = null, dur = 700;
      function step(t) {
        if (t0 === null) t0 = t;
        var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        nums.forEach(function (n) { n.textContent = String(Math.round(+n.getAttribute('data-to') * e)); });
        if (k < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }, 0.5);
  }

  /* ---------- 6. DTS & DATA（2026-12-17：旧マップのトラックの動きを削除し、画面イメージ用に置き換え） ----------
     - 画像：タブレット・PCは共通JSのマスクリビール（data-pds-lg="mask"）。SPは短いフェード（data-eff-fade）
     - 4項目：共通JSの段階表示（data-pds-stagger）／赤い下線：共通JSの手描き線（data-pds-draw）
     - 運行データ × 現場の知見：PCは左右から、SP・タブレットは下から。×は最後に表示（data-eff-mix）
     - ENVIRONMENT：カードのフェードとCO₂アイコンの表示（data-eff-env）
     - いずれも初回1回だけ。最初から見えている要素・動きを減らす設定では動かさない
     - 点線（STEP 01→02→ENVIRONMENT）：スクロール量に応じて伸びる（--lp／--lp2。JSなしは全部表示）
     - 画像の拡大表示：ダイアログ（閉じるボタン・Esc・背景のスクロール停止・フォーカスを戻す） */
  var dts = root.querySelector('#dts');
  if (dts) {
    var dEnv = dts.querySelector('[data-eff-env]');
    if (!reduce && hasIO) {
      var dvh = window.innerHeight;
      var waitIn = function (el, th) {
        if (!el || el.getBoundingClientRect().top < dvh * 0.9) return;
        el.classList.add('pds-wait');
        once(el, function () { el.classList.remove('pds-wait'); el.classList.add('is-in'); }, th);
      };
      if (!mqWide.matches) dts.querySelectorAll('[data-eff-fade]').forEach(function (el) { waitIn(el, 0.2); });
      waitIn(dts.querySelector('[data-eff-mix]'), 0.4);
      waitIn(dEnv, 0.3);
    }
    // 点線の伸び：画面の上から75%の位置まで描く
    var dFlow = dts.querySelector('[data-eff-dflow]');
    if (dFlow && !reduce) {
      var s1 = dFlow.querySelector('.pds-dflow__step');
      var s2 = dFlow.querySelector('.pds-dflow__step--2');
      var arw = dFlow.querySelector('.pds-dflow__arrow');
      var lTick = false;
      var clamp01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
      var runLine = function () {
        lTick = false;
        var at = window.innerHeight * 0.75, lg = mqLg.matches;
        var r2 = s2.getBoundingClientRect();
        var a0 = lg ? s1.getBoundingClientRect().top + 52 : arw.getBoundingClientRect().top;
        var a1 = lg ? r2.top : arw.getBoundingClientRect().bottom;
        dts.style.setProperty('--lp', clamp01((at - a0) / Math.max(1, a1 - a0)).toFixed(3));
        if (dEnv) {
          var e1 = dEnv.getBoundingClientRect().top;
          var e0 = lg ? r2.top + 52 : e1 - 24;
          dts.style.setProperty('--lp2', clamp01((at - e0) / Math.max(1, e1 - e0)).toFixed(3));
        }
      };
      window.addEventListener('scroll', function () { if (!lTick) { lTick = true; requestAnimationFrame(runLine); } }, { passive: true });
      window.addEventListener('resize', runLine, { passive: true });
      window.addEventListener('beforeprint', function () { dts.style.setProperty('--lp', '1'); dts.style.setProperty('--lp2', '1'); });
      runLine();
    }
    // 画像の拡大表示
    var zLinks = Array.prototype.slice.call(dts.querySelectorAll('[data-eff-zoom]'));
    var zDlg = null, zImg, zBody, zClose, zFrom = null;
    var buildZoom = function () {
      zDlg = document.createElement('div');
      zDlg.className = 'pds-dzoom'; zDlg.hidden = true;
      zDlg.setAttribute('role', 'dialog'); zDlg.setAttribute('aria-modal', 'true'); zDlg.setAttribute('aria-label', 'DTSの画面イメージ（拡大表示）');
      zDlg.innerHTML = '<div class="pds-dzoom__bar"><button type="button" class="pds-dzoom__close" aria-label="閉じる"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 2l14 14M16 2L2 16" stroke="currentColor" stroke-width="2"/></svg></button></div><div class="pds-dzoom__body" tabindex="0"><img alt="" decoding="async"></div>';
      root.appendChild(zDlg);
      zImg = zDlg.querySelector('img'); zBody = zDlg.querySelector('.pds-dzoom__body'); zClose = zDlg.querySelector('button');
      zClose.addEventListener('click', closeZoom);
      zBody.addEventListener('click', function (e) { if (e.target === zBody) closeZoom(); });
      zDlg.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { e.preventDefault(); closeZoom(); }
        else if (e.key === 'Tab') { // フォーカスはダイアログ内（閉じるボタン ⇔ 画像の表示領域）で循環
          var f = [zClose, zBody], i = f.indexOf(document.activeElement);
          e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
        }
      });
    };
    var openZoom = function (a) {
      if (!zDlg) buildZoom();
      zFrom = a;
      var src = a.querySelector('source'), im = a.querySelector('img');
      var nw = +src.getAttribute('width'), nh = +src.getAttribute('height');
      zImg.src = a.getAttribute('href'); zImg.alt = im.alt;
      zImg.width = nw; zImg.height = nh;
      if (mqWide.matches) { // タブレット・PC：画面内に収まる最大の大きさ
        zImg.style.width = 'min(' + nw + 'px, 96vw, calc((100vh - 96px) * ' + (nw / nh).toFixed(4) + '))';
      } else { // SP：文字が読める大きさで表示し、上下左右にスクロール（ピンチでも拡大可）
        zImg.style.width = Math.max(window.innerWidth, Math.round(nw * 0.62)) + 'px';
      }
      zDlg.hidden = false;
      document.documentElement.classList.add('pds-lock');
      requestAnimationFrame(function () { zDlg.classList.add('is-open'); });
      zBody.scrollLeft = 0; zBody.scrollTop = 0;
      zClose.focus();
    };
    function closeZoom() {
      if (!zDlg || zDlg.hidden) return;
      zDlg.classList.remove('is-open'); zDlg.hidden = true;
      document.documentElement.classList.remove('pds-lock');
      if (zFrom) zFrom.focus({ preventScroll: true });
    }
    zLinks.forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return; // 新しいタブで開く操作はそのまま
        e.preventDefault(); openZoom(a);
      });
    });
  }

  /* ---------- 7. 768px以上：並べて表示・開いた状態 ---------- */
  var openWide = Array.prototype.slice.call(root.querySelectorAll('details[data-pds-open-wide]'));
  openWide.forEach(function (d) {
    // タブレット・PCでは開いた状態のまま閉じない（見出しはCSSで非表示）
    d.querySelector('summary').addEventListener('click', function (e) {
      if (mqWide.matches) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  });
  if (scar) {
    // 並べて表示しているときは、共通JSの「フォーカスしたスライドへ横スクロール」を止める
    scar.addEventListener('focusin', function (e) { if (mqWide.matches) e.stopPropagation(); }, true);
  }
  function applyWide() {
    var on = mqWide.matches;
    openWide.forEach(function (d) {
      var s = d.querySelector('summary');
      d.open = on;
      if (on) { s.setAttribute('tabindex', '-1'); s.setAttribute('aria-disabled', 'true'); }
      else { s.removeAttribute('tabindex'); s.removeAttribute('aria-disabled'); }
    });
    if (scar) {
      var cur = 0; tnav.forEach(function (b, k) { if (b.getAttribute('aria-current') === 'true') cur = k; });
      cards.forEach(function (s, k) { if (on) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', k === cur ? 'false' : 'true'); });
    }
  }
  applyWide();
  onMq(mqWide, applyWide);

  /* ---------- 8. BEFORE／AFTER（PC）：吹き出しと該当箇所を引き出し線で結ぶ ----------
     吹き出しは文字の大きさで寸法が変わるため、表示後の実寸から線の端点を計算し、
     画面幅・文字の読み込みが変わるたびに引き直す（1024px未満では何もしない） */
  var notePics = Array.prototype.slice.call(root.querySelectorAll('.pds-ba__pic')).filter(function (p) { return p.querySelector('.pds-ba__notes'); });
  var SVGNS = 'http://www.w3.org/2000/svg';
  function drawLines() {
    if (!mqLg.matches) return;
    notePics.forEach(function (pic) {
      var svg = pic.querySelector('.pds-ba__lines');
      var box = pic.getBoundingClientRect();
      if (!box.width) return;
      svg.setAttribute('viewBox', '0 0 ' + box.width.toFixed(1) + ' ' + box.height.toFixed(1));
      var lines = svg.querySelectorAll('line');
      pic.querySelectorAll('.pds-ba__note').forEach(function (n, i) {
        var r = n.getBoundingClientRect();
        var ln = lines[i];
        if (!ln) { ln = document.createElementNS(SVGNS, 'line'); svg.appendChild(ln); }
        ln.setAttribute('x1', (parseFloat(n.getAttribute('data-x')) / 100 * box.width).toFixed(1));
        ln.setAttribute('y1', (parseFloat(n.getAttribute('data-y')) / 100 * box.height).toFixed(1));
        ln.setAttribute('x2', (r.left - box.left + parseFloat(n.getAttribute('data-ax')) * r.width).toFixed(1));
        ln.setAttribute('y2', (r.top - box.top + parseFloat(n.getAttribute('data-ay')) * r.height).toFixed(1));
      });
    });
  }
  if (notePics.length) {
    var drawQ = 0;
    var queueDraw = function () { if (drawQ) return; drawQ = requestAnimationFrame(function () { drawQ = 0; drawLines(); }); };
    if (window.ResizeObserver) notePics.forEach(function (p) { new ResizeObserver(queueDraw).observe(p); });
    window.addEventListener('resize', queueDraw);
    onMq(mqLg, queueDraw);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(queueDraw);
    window.addEventListener('load', queueDraw);
    queueDraw();
  }

  // FAQ：PAGE 03は画面幅によらず、すべて閉じた状態で開始（共通JSはPCで1問目を開くため、ここで閉じる）
  var faqFirst = root.querySelector('[data-pds-faq] > details:not(.pds-faq__rest)');
  if (faqFirst) faqFirst.open = false;
})();
