/* KOCHI — 자료실(support.html)·문의하기(contact.html)·뉴스·공지(news.html) 전용 스크립트
   main.js 가 먼저 읽혀 있어야 합니다 (window.KOCHI). 해당 요소가 없는 페이지에서는 건너뜁니다. */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const { t, tip } = window.KOCHI;
  const params = new URLSearchParams(location.search);

  /* ---------------------------------------------------------
     자료실: 분류·검색, 파일이 없는 자료는 "준비 중"
     자료를 올리려면 support.html 의 li.doc 에 data-file="assets/downloads/파일.pdf" 를 적습니다.
  --------------------------------------------------------- */
  (() => {
    const list = $('#docList');
    if (!list) return;
    const docs = $$('.doc', list);
    const chips = $$('[data-doc]');
    const input = $('#docQ');
    const empty = $('#docEmpty');
    let cat = 'all';

    docs.forEach((d) => {
      const file = d.dataset.file;
      d.classList.toggle('is-ready', !!file);
      $$('[data-act]', d).forEach((a) => {
        if (file) {
          a.href = file;
          if (a.dataset.act === 'get') a.setAttribute('download', '');
          else { a.target = '_blank'; a.rel = 'noopener'; }
        } else {
          a.setAttribute('aria-disabled', 'true');
          a.addEventListener('click', (e) => { e.preventDefault(); tip(a, t('sup.soonTip')); });
        }
      });
    });

    const apply = () => {
      const q = input.value.trim().toLowerCase();
      let n = 0;
      docs.forEach((d) => {
        const words = `${$('h3', d).textContent} ${$('.doc-meta span', d).textContent}`.toLowerCase();
        const on = (cat === 'all' || d.dataset.cat === cat) && (!q || words.includes(q));
        d.hidden = !on;
        if (on) n += 1;
      });
      empty.hidden = n > 0;
    };
    const pick = (next) => {
      cat = next;
      chips.forEach((c) => {
        const on = c.dataset.doc === next;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', String(on));
      });
      apply();
    };
    chips.forEach((c) => c.addEventListener('click', () => pick(c.dataset.doc)));
    input.addEventListener('input', apply);
    document.addEventListener('kochi:lang', apply);
    if (chips.some((c) => c.dataset.doc === params.get('cat'))) pick(params.get('cat'));
  })();

  /* ---------------------------------------------------------
     문의하기: 이메일이 있으면 메일 앱을 열고, 없으면 "준비 중" 안내
  --------------------------------------------------------- */
  (() => {
    const form = $('#askForm');
    if (!form) return;
    const { email } = window.KOCHI_CONTACT;
    const f = form.elements;
    const send = $('button[type="submit"]', form);
    if ([...f.topic.options].some((o) => o.value && o.value === params.get('topic'))) f.topic.value = params.get('topic');

    const clear = (e) => e.target.removeAttribute('aria-invalid');
    form.addEventListener('input', clear);
    form.addEventListener('change', clear);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!email) { tip(send, t('ct.soonTip')); return; }
      const need = [f.name, f.tel, f.topic];
      need.forEach((x) => (x.value.trim() ? x.removeAttribute('aria-invalid') : x.setAttribute('aria-invalid', 'true')));
      const missing = need.filter((x) => !x.value.trim());
      if (missing.length) { // 빠진 첫 칸으로 바로 옮긴 뒤 그 칸 옆에 알려 준다
        const el = missing[0];
        const r = el.getBoundingClientRect();
        const seen = r.top >= 90 && r.bottom <= innerHeight - 70; // 머리글에 가리지 않고 아래에 안내 자리가 있는지
        if (!seen) el.scrollIntoView({ block: 'center', behavior: 'instant' }); // 부드러운 스크롤 도중이면 말풍선이 바로 사라진다
        el.focus({ preventScroll: true });
        setTimeout(() => tip(el, t('ct.need')), seen ? 0 : 120); // 옮기며 생긴 스크롤 신호가 지나간 다음
        return;
      }

      const v = (x) => x.value.trim();
      const topic = f.topic.options[f.topic.selectedIndex].text;
      const lines = [
        [t('ct.name'), v(f.name)], [t('ct.company'), v(f.company)], [t('ct.tel'), v(f.tel)],
        [t('ct.email'), v(f.email)], [t('ct.topic'), topic],
      ].filter(([, x]) => x).map(([k, x]) => `${k}: ${x}`);
      if (v(f.message)) lines.push('', `${t('ct.msg')}:`, v(f.message));
      const subject = `[KOCHI] ${topic} - ${v(f.name)}`;
      location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\r\n'))}`;
      tip(send, t('ct.opened'));
    });
  })();

  /* ---------------------------------------------------------
     뉴스·공지: 분류·검색, 제목을 누르면 본문이 펼쳐짐
     news.html#n3 처럼 글 id 를 주소에 붙이면 그 글을 펼친 채로 엽니다.
  --------------------------------------------------------- */
  (() => {
    const list = $('#postList');
    if (!list) return;
    const posts = $$('.post', list);
    const chips = $$('[data-news]');
    const input = $('#newsQ');
    const empty = $('#newsEmpty');
    let cat = 'all';

    const setOpen = (post, open) => {
      $('.post-toggle', post).setAttribute('aria-expanded', String(open));
      $('.post-body', post).hidden = !open;
      post.classList.toggle('is-open', open);
    };
    posts.forEach((p) => $('.post-toggle', p).addEventListener('click', () => {
      const open = !p.classList.contains('is-open');
      setOpen(p, open);
      history.replaceState(null, '', open ? `#${p.id}` : location.pathname + location.search); // 열린 글의 주소를 그대로 복사해 보낼 수 있게
    }));

    const apply = () => {
      const q = input.value.trim().toLowerCase();
      let n = 0;
      posts.forEach((p) => {
        const on = (cat === 'all' || p.dataset.cat === cat) && (!q || p.textContent.toLowerCase().includes(q));
        p.hidden = !on;
        if (on) n += 1;
      });
      empty.hidden = n > 0;
    };
    const pick = (next) => {
      cat = next;
      chips.forEach((c) => {
        const on = c.dataset.news === next;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', String(on));
      });
      apply();
    };
    chips.forEach((c) => c.addEventListener('click', () => pick(c.dataset.news)));
    input.addEventListener('input', apply);
    document.addEventListener('kochi:lang', apply);
    if (chips.some((c) => c.dataset.news === params.get('cat'))) pick(params.get('cat'));

    const openFromHash = () => {
      const p = posts.find((x) => `#${x.id}` === location.hash);
      if (!p) return;
      if (p.hidden) { input.value = ''; pick('all'); }
      setOpen(p, true);
      p.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    openFromHash();
    addEventListener('hashchange', openFromHash);
  })();
})();
