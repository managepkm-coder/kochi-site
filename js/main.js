/* KOCHI — 모든 페이지가 함께 쓰는 스크립트 (vanilla JS, no dependencies)
   히어로와 제품 레일은 메인(index.html)에만 있으므로, 없으면 건너뜁니다.
   제품 구성 페이지(products.html) 전용 코드는 js/configurator.js 에 있습니다. */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = $('#header');

  /* ---------------------------------------------------------
     Toast
  --------------------------------------------------------- */
  const toastEl = $('.toast');
  let toastTimer;
  const toast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2600);
  };

  /* ---------------------------------------------------------
     연락처 채우기 (값은 js/contact.js)
  --------------------------------------------------------- */
  const { email, partnerEmail, tel } = window.KOCHI_CONTACT;
  const mailto = (addr) => (addr ? `mailto:${addr}` : '');
  const telto = tel ? `tel:${tel.replace(/[^+\d]/g, '')}` : '';
  if (email) $$('[data-contact="email"]').forEach((a) => { a.href = mailto(email); a.textContent = email; });
  if (tel) $$('[data-contact="tel"]').forEach((a) => { a.href = telto; a.textContent = tel; });
  $$('[data-contact-link]').forEach((a) => {
    const to = mailto((a.dataset.contactLink === 'partner' && partnerEmail) || email) || telto;
    if (to) a.href = to;
  });

  /* ---------------------------------------------------------
     누른 자리 바로 옆에 뜨는 말풍선
  --------------------------------------------------------- */
  const tip = document.createElement('div');
  tip.className = 'tip';
  tip.setAttribute('role', 'status');
  document.body.append(tip);
  let tipTimer;
  const hideTip = () => tip.classList.remove('is-show');
  const showTip = (el, msg) => {
    tip.textContent = msg;
    tip.classList.remove('is-show');
    const r = el.getBoundingClientRect();
    const { offsetWidth: w, offsetHeight: h } = tip;
    const up = r.bottom + 12 + h > innerHeight - 8; // 아래 자리가 모자라면 위에
    const cx = r.left + r.width / 2;
    const x = Math.min(Math.max(cx - w / 2, 10), innerWidth - w - 10);
    tip.style.left = `${x}px`;
    tip.style.top = `${up ? r.top - 12 - h : r.bottom + 12}px`;
    tip.style.setProperty('--ax', `${Math.min(Math.max(cx - x, 18), w - 18)}px`);
    tip.classList.toggle('is-up', up);
    void tip.offsetWidth;
    tip.classList.add('is-show');
    clearTimeout(tipTimer);
    tipTimer = setTimeout(hideTip, 2600);
  };
  window.addEventListener('scroll', hideTip, { passive: true });
  window.addEventListener('resize', hideTip);

  // 연락처가 없는 동안 고객센터·문의하기는 그 자리에 안내만 띄운다 (휴대폰 메뉴도 닫지 않는다)
  if (!email && !tel) $$('[data-support]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    showTip(a, t('support.soon'));
  }));

  /* ---------------------------------------------------------
     i18n (KR / EN / CN)
  --------------------------------------------------------- */
  const DICT = window.KOCHI_I18N || {};
  const textNodes = $$('[data-i18n]');
  const phNodes = $$('[data-i18n-ph]');
  const ko = { ...(DICT.ko || {}) };
  textNodes.forEach((n) => { if (!(n.dataset.i18n in ko)) ko[n.dataset.i18n] = n.innerHTML; });
  phNodes.forEach((n) => { ko[n.dataset.i18nPh] = n.placeholder; });
  DICT.ko = ko;

  const HTML_LANG = { ko: 'ko', en: 'en', zh: 'zh-CN' };
  let lang = 'ko';
  const t = (key, vars) => {
    let s = (DICT[lang] && DICT[lang][key]) ?? ko[key] ?? key;
    if (vars) Object.entries(vars).forEach(([k, v]) => { s = s.replace(`{${k}}`, v); });
    return s;
  };

  const setLang = (next) => {
    lang = DICT[next] ? next : 'ko';
    textNodes.forEach((n) => { n.innerHTML = t(n.dataset.i18n); });
    phNodes.forEach((n) => { n.placeholder = t(n.dataset.i18nPh); });
    document.title = t(document.documentElement.dataset.title || 'meta.title');
    document.documentElement.lang = HTML_LANG[lang];
    $$('[data-lang]').forEach((b) => {
      const on = b.dataset.lang === lang;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    try { localStorage.setItem('kochi-lang', lang); } catch (e) { /* storage blocked */ }
    rail?.update();
    document.dispatchEvent(new Event('kochi:lang'));
  };

  $$('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));

  /* ---------------------------------------------------------
     Header: solid on scroll, hide on scroll-down
  --------------------------------------------------------- */
  let lastY = window.scrollY;
  const toTop = $('.to-top');
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    const locked = document.body.classList.contains('is-locked') || !$('#searchPanel').hidden;
    if (!locked && y > 560 && y > lastY + 4) header.classList.add('is-hidden');
    else if (y < lastY - 4 || y <= 560) header.classList.remove('is-hidden');
    lastY = y;
    toTop.classList.toggle('is-show', y > 900);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  /* ---------------------------------------------------------
     Mobile drawer
  --------------------------------------------------------- */
  const drawer = $('#drawer');
  const menuBtn = $('.menu-toggle');
  const setDrawer = (open) => {
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    document.body.classList.toggle('is-locked', open);
    header.classList.toggle('is-solid', open);
    if (open) { header.classList.remove('is-hidden'); setSearch(false); }
  };
  menuBtn.addEventListener('click', () => setDrawer(!drawer.classList.contains('is-open')));
  drawer.addEventListener('click', (e) => {
    if (e.target === drawer || e.target.closest('a')) setDrawer(false);
  });
  $$('.drawer-acc').forEach((btn) => btn.addEventListener('click', () => {
    btn.setAttribute('aria-expanded', String(btn.getAttribute('aria-expanded') !== 'true'));
  }));
  window.matchMedia('(min-width: 1101px)').addEventListener('change', (e) => { if (e.matches) setDrawer(false); });

  /* ---------------------------------------------------------
     Search panel (filters the product lineup)
  --------------------------------------------------------- */
  const searchPanel = $('#searchPanel');
  const searchBtn = $('.search-toggle');
  const searchInput = $('input', searchPanel);
  function setSearch(open) {
    searchPanel.hidden = !open;
    searchBtn.setAttribute('aria-expanded', String(open));
    header.classList.toggle('is-solid', open || drawer.classList.contains('is-open'));
    if (open) { header.classList.remove('is-hidden'); setTimeout(() => searchInput.focus(), 50); }
  }
  searchBtn.addEventListener('click', () => {
    if (drawer.classList.contains('is-open')) setDrawer(false);
    setSearch(searchPanel.hidden);
  });
  $('.search-close').addEventListener('click', () => setSearch(false));
  const runSearch = (q) => {
    q = q.trim().toLowerCase();
    if (!q) return;
    if (!rail) { location.href = `index.html?q=${encodeURIComponent(q)}#products`; return; }
    const n = rail.search(q);
    setSearch(false);
    $('#products').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    toast(n ? t('search.found', { n }) : t('search.empty'));
  };
  $('.search-form').addEventListener('submit', (e) => { e.preventDefault(); runSearch(searchInput.value); });
  $$('.search-tags button').forEach((b) => b.addEventListener('click', () => { searchInput.value = b.dataset.q; runSearch(b.dataset.q); }));

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!searchPanel.hidden) setSearch(false);
    if (drawer.classList.contains('is-open')) { setDrawer(false); menuBtn.focus(); }
  });

  /* ---------------------------------------------------------
     Hero slider
  --------------------------------------------------------- */
  (() => {
    const hero = $('.hero');
    if (!hero) return;
    const slides = $$('.hero-slide', hero);
    const dots = $$('.hero-dot', hero);
    const counter = $('.hero-current', hero);
    let idx = 0;

    const goTo = (i) => {
      const next = (i + slides.length) % slides.length;
      slides[idx].classList.remove('is-active');
      idx = next;
      slides[idx].classList.add('is-active');
      slides.forEach((s, k) => s.setAttribute('aria-hidden', String(k !== idx)));
      dots.forEach((d, k) => {
        d.classList.remove('is-active');
        d.classList.toggle('is-done', k < idx);
        d.setAttribute('aria-selected', String(k === idx));
      });
      void dots[idx].offsetWidth; // restart CSS progress animation
      dots[idx].classList.add('is-active');
      counter.textContent = String(idx + 1).padStart(2, '0');
    };

    // autoplay is driven by the dot's CSS progress animation (pausable)
    hero.addEventListener('animationend', (e) => {
      if (e.animationName === 'dot-fill' && !reduced) goTo(idx + 1);
    });
    if (reduced) hero.classList.add('is-paused');

    $('.hero-arrow--prev').addEventListener('click', () => goTo(idx - 1));
    $('.hero-arrow--next').addEventListener('click', () => goTo(idx + 1));
    dots.forEach((d, k) => d.addEventListener('click', () => goTo(k)));
    hero.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') goTo(idx - 1);
      if (e.key === 'ArrowRight') goTo(idx + 1);
    });

    // swipe (touch)
    let touchX = null;
    hero.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) goTo(idx + (dx < 0 ? 1 : -1));
      touchX = null;
    });

    // pause while hero is off-screen or tab is hidden
    const setHeroPaused = (p) => { if (!reduced) hero.classList.toggle('is-paused', p); };
    new IntersectionObserver(([en]) => setHeroPaused(!en.isIntersecting), { threshold: 0.2 }).observe(hero);
    document.addEventListener('visibilitychange', () => setHeroPaused(document.hidden));
    goTo(0);
  })();

  /* ---------------------------------------------------------
     Product lineup rail: arrows, drag, progress, filter
  --------------------------------------------------------- */
  const rail = (() => {
    const track = $('#lineupTrack');
    if (!track) return null;
    const cards = $$('.p-card', track);
    const prev = $('.rail-arrow--prev');
    const next = $('.rail-arrow--next');
    const bar = $('.rail-progress span');
    const chips = $$('.chip');

    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      const ratio = Math.min(1, track.clientWidth / track.scrollWidth);
      const pos = max > 0 ? track.scrollLeft / max : 0;
      bar.style.width = `${ratio * 100}%`;
      bar.style.transform = `translateX(${pos * (100 / ratio - 100)}%)`;
      prev.disabled = track.scrollLeft <= 4;
      next.disabled = track.scrollLeft >= max - 4;
    };

    const step = (dir) => {
      const card = cards.find((c) => !c.classList.contains('is-hidden'));
      const w = card ? card.getBoundingClientRect().width + 18 : 240;
      const n = Math.max(1, Math.floor((track.clientWidth * 0.8) / w));
      track.scrollBy({ left: dir * n * w, behavior: reduced ? 'auto' : 'smooth' });
    };
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);

    // mouse drag-to-scroll
    let down = false; let startX = 0; let startLeft = 0; let dragged = false;
    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; dragged = false; startX = e.clientX; startLeft = track.scrollLeft;
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!dragged && Math.abs(dx) > 6) { dragged = true; track.classList.add('is-dragging'); }
      if (dragged) track.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      if (dragged) {
        track.classList.remove('is-dragging');
        // snap to nearest card after drag
        const card = cards.find((c) => !c.classList.contains('is-hidden'));
        if (card) {
          const w = card.getBoundingClientRect().width + 18;
          track.scrollTo({ left: Math.round(track.scrollLeft / w) * w, behavior: 'smooth' });
        }
      }
    });
    track.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); dragged = false; } }, true);
    track.addEventListener('dragstart', (e) => e.preventDefault());

    const show = (match) => {
      let n = 0;
      cards.forEach((c) => {
        const on = match(c);
        c.classList.toggle('is-hidden', !on);
        c.classList.remove('is-enter');
        if (on) {
          void c.offsetWidth;
          c.style.animationDelay = `${Math.min(n, 8) * 40}ms`;
          c.classList.add('is-enter');
          n += 1;
        }
      });
      track.scrollTo({ left: 0 });
      update();
      return n;
    };

    const filter = (cat) => {
      chips.forEach((c) => {
        const on = c.dataset.filter === cat;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-selected', String(on));
      });
      return show((c) => cat === 'all' || c.dataset.cat === cat);
    };

    const search = (q) => {
      chips.forEach((c) => { c.classList.remove('is-active'); c.setAttribute('aria-selected', 'false'); });
      const n = show((c) => c.textContent.toLowerCase().includes(q) || $('img', c).alt.toLowerCase().includes(q));
      if (!n) filter('all');
      return n;
    };

    chips.forEach((c) => c.addEventListener('click', () => filter(c.dataset.filter)));
    $$('[data-filter-link]').forEach((a) => a.addEventListener('click', () => filter(a.dataset.filterLink)));

    return { update, filter, search };
  })();

  /* ---------------------------------------------------------
     48V / 36V / 24V / 12V system slider: tabs, arrows, swipe
  --------------------------------------------------------- */
  (() => {
    const track = $('.sys-track');
    if (!track) return;
    const slides = $$('.sys-slide', track);
    const tabs = $$('.sys-tab');
    let idx = 0;
    let target = null; // 버튼으로 넘기는 동안의 목적지. 도착할 때까지 스크롤 위치로 탭을 바꾸지 않는다

    const mark = (i) => {
      idx = i;
      slides.forEach((s, k) => { s.inert = k !== i; });
      tabs.forEach((b, k) => {
        b.classList.toggle('is-active', k === i);
        b.setAttribute('aria-selected', String(k === i));
        b.tabIndex = k === i ? 0 : -1;
      });
    };
    const goTo = (i) => {
      target = (i + slides.length) % slides.length;
      mark(target);
      track.scrollTo({ left: target * track.clientWidth, behavior: reduced ? 'auto' : 'smooth' });
    };

    tabs.forEach((b, k) => {
      b.addEventListener('click', () => goTo(k));
      b.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        goTo(k + (e.key === 'ArrowRight' ? 1 : -1));
        tabs[idx].focus();
      });
    });
    $$('.sys-arrow').forEach((b) => b.addEventListener('click', () => goTo(idx + Number(b.dataset.step))));

    ['touchstart', 'wheel'].forEach((ev) => track.addEventListener(ev, () => { target = null; }, { passive: true }));
    track.addEventListener('scroll', () => {
      const at = Math.round(track.scrollLeft / track.clientWidth);
      if (target !== null && at !== target) return;
      if (at !== idx) mark(at);
    }, { passive: true });
    mark(0);
  })();

  /* ---------------------------------------------------------
     Reveal on scroll (staggered within groups)
  --------------------------------------------------------- */
  const reveals = $$('.reveal');
  reveals.forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
    const i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty('--d', `${i * 0.1}s`);
  });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------------------------------------------------------
     Current section → GNB highlight
  --------------------------------------------------------- */
  const navLinks = $$('.gnb-link');
  const NAV_MAP = { system: 'products', advantages: 'products' }; // sections without their own menu item
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const target = NAV_MAP[en.target.id] || en.target.id;
      navLinks.forEach((a) => a.classList.toggle('is-current', (a.dataset.spy || a.getAttribute('href').slice(1)) === target));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  if (rail) $$('main > section[id]').forEach((s) => spy.observe(s)); // 메인에서만. 다른 페이지는 HTML 에 현재 메뉴를 표시해 둔다

  /* ---------------------------------------------------------
     Cookie preferences
  --------------------------------------------------------- */
  const dialog = $('#cookieDialog');
  const COOKIE_KEY = 'kochi-cookie-prefs';
  $$('.cookie-open').forEach((b) => b.addEventListener('click', () => {
    try {
      const saved = JSON.parse(localStorage.getItem(COOKIE_KEY) || '{}');
      dialog.querySelector('[name="analytics"]').checked = !!saved.analytics;
      dialog.querySelector('[name="marketing"]').checked = !!saved.marketing;
    } catch (e) { /* ignore */ }
    dialog.returnValue = '';
    if (typeof dialog.showModal === 'function') dialog.showModal();
  }));
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close('cancel'); });
  dialog.addEventListener('close', () => {
    if (dialog.returnValue !== 'save') return;
    const prefs = {
      analytics: dialog.querySelector('[name="analytics"]').checked,
      marketing: dialog.querySelector('[name="marketing"]').checked,
      savedAt: new Date().toISOString(),
    };
    try { localStorage.setItem(COOKIE_KEY, JSON.stringify(prefs)); } catch (e) { /* ignore */ }
    toast(t('cookie.saved'));
  });

  /* ---------------------------------------------------------
     Init language (stored preference)
  --------------------------------------------------------- */
  let stored = null;
  try { stored = localStorage.getItem('kochi-lang'); } catch (e) { /* ignore */ }
  if (stored && stored !== 'ko') setLang(stored); else rail?.update();

  /* ---------------------------------------------------------
     다른 페이지에서 넘어온 경우: index.html?cat=bat#products · ?q=48V#products
  --------------------------------------------------------- */
  if (rail) {
    const params = new URLSearchParams(location.search);
    const cat = params.get('cat');
    if (cat && $$('.chip').some((c) => c.dataset.filter === cat)) rail.filter(cat);
    if (params.get('q')) runSearch(params.get('q'));
  }

  window.KOCHI = { t, toast, tip: showTip, reduced };
})();
