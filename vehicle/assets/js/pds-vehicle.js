/*!
 * PAL 配送サービスサイト PAGE 02「配送車両・委託先確保」固有のインタラクション（スマートフォン・タブレット・PC共通）
 * - 共通の pds.js（PAGE 01と同じファイル・変更なし）の後に読み込む
 *   （タブ＝data-pds-tabs、横スワイプ＝data-pds-carousel、アコーディオン、追従CTA、ステッカー回転、手描き線、
 *     PCの写真リビール＝data-pds-lg、常時動く装飾の再生制御と停止ボタン＝data-pds-loop／data-pds-motion、
 *     背景英字のマーキー＝data-pds-marq は pds.js が担当）
 * - このファイルの担当：
 *   1. FVの4項目タイル → 配送条件の該当箇所へ移動して強調
 *   2. 目次ボトムシート（SP・タブレットの追従CTA）＋表示中のセクションの印
 *   3. GROWTHの横棒グラフ（表示時に1回だけ伸びる）
 *   4. FLOWの道路タイムライン（SP・タブレット：縦／PC：横。スクロール量に応じて進む）
 *   5. 768px以上での切り替え：タブ・横スワイプ・アコーディオンを、Figmaどおりの「すべて表示」に
 * - 依存ライブラリなし／グローバル変数なし／JSが動かない場合も全内容を閲覧可能
 */
(function () {
  'use strict';
  var root = document.querySelector('.pds--vehicle');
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
  function selectTab(id) {
    var t = document.getElementById(id);
    if (t && t.getAttribute('aria-selected') !== 'true') t.click();
  }
  function flash(el) {
    if (!el) return;
    el.classList.add('is-flash');
    setTimeout(function () { el.classList.remove('is-flash'); }, 1200);
  }

  /* ---------- 5. 768px以上：タブ・横スワイプ・アコーディオンを「すべて表示」に ---------- */
  // タブ：パネルをすべて表示し、タブの役割（role）を外す（タブ自体はCSSで非表示）
  var tabBoxes = Array.prototype.slice.call(root.querySelectorAll('.pds--vehicle [data-pds-tabs]'));
  function staticTabs(on) {
    tabBoxes.forEach(function (box) {
      box.querySelectorAll('[role="tabpanel"],[data-pds-role="tabpanel"]').forEach(function (p) {
        if (on) {
          p.setAttribute('data-pds-role', 'tabpanel'); p.removeAttribute('role');
          p.setAttribute('data-pds-was-hidden', p.hidden ? '1' : '0'); p.hidden = false; p.removeAttribute('tabindex');
        } else if (p.hasAttribute('data-pds-role')) {
          p.setAttribute('role', 'tabpanel'); p.removeAttribute('data-pds-role'); p.setAttribute('tabindex', '0');
          var tab = document.getElementById(p.getAttribute('aria-labelledby'));
          p.hidden = !(tab && tab.getAttribute('aria-selected') === 'true');
        }
      });
    });
  }
  // 開いた状態で見せるアコーディオン（拠点・お困りごと・配送内容・FAQの残り）
  var openWide = Array.prototype.slice.call(root.querySelectorAll('details[data-pds-open-wide]'));
  function openDetails(on) {
    openWide.forEach(function (d) {
      var s = d.querySelector('summary');
      d.open = on;
      if (on) { s.setAttribute('tabindex', '-1'); s.setAttribute('aria-disabled', 'true'); }
      else { s.removeAttribute('tabindex'); s.removeAttribute('aria-disabled'); }
    });
  }
  // PCでは、開いた状態のアコーディオンをクリックで閉じない
  openWide.forEach(function (d) {
    d.querySelector('summary').addEventListener('click', function (e) {
      if (mqWide.matches) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  });
  // 4つのサービス：PCはカードを並べて表示。番号の目次はページ内のカードへ移動
  var car = root.querySelector('.pds-tcar');
  var slides = car ? Array.prototype.slice.call(car.querySelectorAll('.pds-car__track > *')) : [];
  var tnav = car ? Array.prototype.slice.call(car.querySelectorAll('.pds-tnav button')) : [];
  if (car) {
    car.addEventListener('click', function (e) {
      if (!mqWide.matches) return;
      var b = e.target.closest('.pds-tnav button');
      if (!b) return;
      e.stopPropagation(); // pds.js の横スクロール処理を止める（PCは横スクロールしない）
      var k = tnav.indexOf(b);
      if (slides[k]) scrollToEl(slides[k], 24);
    }, true);
  }
  function staticCarousel(on) {
    if (!car) return;
    if (on) { slides.forEach(function (s) { s.removeAttribute('aria-hidden'); }); }
    else {
      var cur = 0; tnav.forEach(function (b, k) { if (b.getAttribute('aria-current') === 'true') cur = k; });
      slides.forEach(function (s, k) { s.setAttribute('aria-hidden', k === cur ? 'false' : 'true'); });
    }
  }
  function applyWide() {
    var on = mqWide.matches;
    staticTabs(on); openDetails(on); staticCarousel(on);
  }
  applyWide();
  onMq(mqWide, applyWide);

  /* ---------- 1. FVの4項目タイル・同業タグ → 該当箇所へ ---------- */
  var jumps = {
    temp:  { tab: 'cond-tab-1', hl: '#cond-temp' },
    hours: { tab: 'cond-tab-1', hl: '#cond-hours' },
    area:  { tab: 'cond-tab-2', hl: '.pds-area' },
    fleet: { tab: 'cond-tab-3', hl: '.pds-fleet' },
    peer:  { tab: 'use-tab-2',  to: '#usecases' }
  };
  root.querySelectorAll('[data-pds-jump]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var j = jumps[a.getAttribute('data-pds-jump')];
      if (!j) return;
      e.preventDefault();
      var wide = mqWide.matches;
      if (!wide) selectTab(j.tab);
      var hl = j.hl && root.querySelector(j.hl);
      // SP：タブの位置へ（切り替えたパネルが見える位置）／768px以上：該当箇所そのものへ
      var to = j.to ? root.querySelector(j.to) : (wide ? hl : root.querySelector('.pds-seg'));
      if (to) scrollToEl(to, wide ? 96 : 12);
      if (hl) setTimeout(function () { flash(hl); }, reduce ? 0 : 450);
      var t = !wide && document.getElementById(j.tab);
      if (t) t.focus({ preventScroll: true });
      else if (to) { if (!to.hasAttribute('tabindex')) to.setAttribute('tabindex', '-1'); to.focus({ preventScroll: true }); }
    });
  });

  /* ---------- 2. 目次ボトムシート ---------- */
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
    toc.querySelector('.pds-toc__est').addEventListener('click', function () { setToc(false); });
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
    // PC幅に広がったら閉じる（PCでは追従CTA・目次を使わない）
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

  /* ---------- 3. GROWTHの横棒グラフ（表示時に1回だけ） ---------- */
  var bars = root.querySelector('[data-pds-bars]');
  if (bars) {
    bars.querySelectorAll('li').forEach(function (li, i) { li.style.setProperty('--i', i); });
    if (!reduce && hasIO && bars.getBoundingClientRect().top > window.innerHeight) {
      bars.classList.add('pds-wait');
      var bio = new IntersectionObserver(function (en) {
        en.forEach(function (e) {
          if (!e.isIntersecting) return;
          bars.classList.remove('pds-wait'); bars.classList.add('is-in'); bio.disconnect();
        });
      }, { threshold: 0.35 });
      bio.observe(bars);
      window.addEventListener('beforeprint', function () { bars.classList.remove('pds-wait'); });
    }
  }

  /* ---------- 4. FLOWの道路タイムライン ----------
     SP・タブレット（〜1023px）：縦の道路。画面の62%の高さを「現在地」とし、中央線が上から進む
     PC（1024px〜）：横の道路。セクションが画面に入るにつれて中央線が左から進み、番号が順に点灯 */
  var road = root.querySelector('[data-pds-road]');
  if (road) {
    var steps = Array.prototype.slice.call(road.querySelectorAll('.pds-road__steps li'));
    var tick = false;
    var update = function () {
      tick = false;
      var r = road.getBoundingClientRect(), vh = window.innerHeight, p;
      if (mqLg.matches) {
        p = Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (vh * 0.55)));
        road.style.setProperty('--pp', p.toFixed(3));
        steps.forEach(function (li, i) { li.classList.toggle('is-on', p >= (i / (steps.length - 1)) * 0.98); });
      } else {
        var line = vh * 0.62;
        p = Math.min(1, Math.max(0, (line - r.top) / r.height));
        road.style.setProperty('--p', p.toFixed(3));
        steps.forEach(function (li) {
          var n = li.querySelector('.pds-road__n').getBoundingClientRect();
          li.classList.toggle('is-on', n.top + n.height / 2 < line);
        });
      }
    };
    if (reduce) {
      road.style.setProperty('--p', '1'); road.style.setProperty('--pp', '1');
      steps.forEach(function (li) { li.classList.add('is-on'); });
    } else {
      window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
      window.addEventListener('resize', update, { passive: true });
      update();
    }
  }
})();
