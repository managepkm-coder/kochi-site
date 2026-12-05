/* KOCHI — 제품 구성 페이지(products.html)
   제품 목록은 따로 갖고 있지 않고, 화면에 있는 선택지(label.opt)를 읽어
   구성표와 저장용 이미지를 만듭니다. 제품 추가·삭제는 HTML 만 고치면 됩니다. */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const { t, toast, reduced } = window.KOCHI;

  const tabs = $$('.cfg-tab');
  const note = $('#cfgNote');
  const saveBtn = $('#cfgSave');
  const mailBtn = $('#cfgMail');
  const status = $('#cfgStatus');
  const result = $('#cfgResult');
  const rowsEl = $('#sheetRows');
  const supportMail = window.KOCHI_CONTACT.email; // 비어 있으면 메일 버튼은 숨겨져 있다
  let sys = '48v';

  /* ---------------------------------------------------------
     지금 고른 내용 읽기
  --------------------------------------------------------- */
  const read = () => {
    const groups = $$('.cfg-group', $(`#panel-${sys}`)).map((el) => ({
      el,
      label: $('.cfg-group-title', el).textContent.trim(),
      required: el.dataset.kind !== 'opt',
      items: $$('.opt-input:checked', el).map((input) => {
        const card = input.closest('.opt');
        return { name: $('.opt-name', card).textContent.trim(), tag: $('.p-tag', card).textContent.trim(), img: $('img', card) };
      }),
    }));
    return {
      title: t('sheet.title', { v: sys.toUpperCase() }),
      groups,
      missing: groups.filter((g) => g.required && !g.items.length),
      note: note.value.trim(),
    };
  };

  const today = () => {
    const d = new Date();
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0'));
  };

  const join = (names) => names.join(document.documentElement.lang === 'zh-CN' ? '、' : ', ');
  const missingText = (missing) => t('cfg.missing', { list: join(missing.map((g) => g.label)) });

  /* ---------------------------------------------------------
     구성표 그리기
  --------------------------------------------------------- */
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };

  const render = () => {
    const cfg = read();
    $('#sheetTitle').textContent = cfg.title;
    $('#sheetDate').textContent = today().join('.');

    rowsEl.replaceChildren(...cfg.groups.map((g) => {
      const li = el('li', `sheet-row${g.items.length ? ' is-set' : ''}`);
      const thumb = el('span', 'sheet-thumb');
      if (g.items.length) {
        const img = el('img');
        img.src = g.items[0].img.getAttribute('src');
        img.alt = '';
        thumb.append(img);
        if (g.items.length > 1) thumb.append(el('b', '', String(g.items.length)));
      }
      const body = el('span', 'sheet-text');
      body.append(el('small', '', g.label));
      if (g.items.length) g.items.forEach((it) => body.append(el('strong', '', it.name)));
      else body.append(el('em', '', t(g.required ? 'sheet.none' : 'sheet.noneOpt')));
      li.append(thumb, body);
      return li;
    }));
    if (cfg.note) {
      const li = el('li', 'sheet-row sheet-row--note');
      const body = el('span', 'sheet-text');
      body.append(el('small', '', t('cfg.note')), el('span', '', cfg.note));
      li.append(body);
      rowsEl.append(li);
    }

    cfg.groups.forEach((g) => g.el.classList.toggle('is-done', g.items.length > 0));
    const ready = !cfg.missing.length;
    status.textContent = ready ? t('cfg.ready') : missingText(cfg.missing);
    status.classList.toggle('is-ready', ready);
    [saveBtn, mailBtn].forEach((b) => b.setAttribute('aria-disabled', String(!ready)));

    result.hidden = true; // 내용이 바뀌면 앞서 만든 이미지는 감춘다

    if (!supportMail) return;
    const lines = [
      cfg.title,
      ...cfg.groups.map((g) => `- ${g.label}: ${join(g.items.map((i) => i.name)) || t('sheet.noneOpt')}`),
      ...(cfg.note ? ['', `${t('cfg.note')}: ${cfg.note}`] : []),
    ];
    mailBtn.href = `mailto:${supportMail}?subject=${encodeURIComponent(`[KOCHI] ${cfg.title}`)}&body=${encodeURIComponent(lines.join('\r\n'))}`;
  };

  /* 필수 항목이 비어 있으면 그 자리로 데려간다 */
  const guard = () => {
    const { missing } = read();
    if (!missing.length) return true;
    missing[0].el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    $('.opt-input', missing[0].el).focus({ preventScroll: true });
    toast(missingText(missing));
    return false;
  };

  /* ---------------------------------------------------------
     이미지 만들기 (canvas)
  --------------------------------------------------------- */
  const FONT = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "PingFang SC", "Microsoft YaHei", "Malgun Gothic", sans-serif';
  const font = (weight, size) => `${weight} ${size}px ${FONT}`;

  // 낱말 단위로 줄을 바꾸고, 한 줄보다 긴 낱말(중국어 문장, 긴 주소)은 글자 단위로 자른다
  const wrap = (ctx, text, max) => {
    const out = [];
    text.split('\n').forEach((para) => {
      let line = '';
      para.split(/(\s+)/).forEach((word) => {
        if (ctx.measureText(line + word).width <= max) { line += word; return; }
        if (line.trim()) out.push(line.trimEnd());
        line = word.trimStart();
        while (ctx.measureText(line).width > max) {
          let n = line.length;
          while (n > 1 && ctx.measureText(line.slice(0, n)).width > max) n -= 1;
          out.push(line.slice(0, n));
          line = line.slice(n);
        }
      });
      out.push(line.trimEnd());
    });
    return out;
  };

  const loadFonts = (text) => Promise.race([
    Promise.all([500, 700, 800].map((w) => document.fonts.load(font(w, 20), text))),
    new Promise((r) => { setTimeout(r, 3000); }),
  ]).catch(() => { /* 글꼴을 못 받아도 기본 글꼴로 그린다 */ });

  const imgFoot = () => t(supportMail ? 'sheet.imgFoot' : 'sheet.foot');

  const draw = (cfg, withPics) => {
    const W = 1080, PAD = 64, SCALE = 2, HEAD = 236, TEXT_X = PAD + 176;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    // 높이를 먼저 잰다
    ctx.font = font(500, 26);
    const noteLines = cfg.note ? wrap(ctx, cfg.note, W - PAD * 2) : [];
    const rows = cfg.groups.map((g) => ({ ...g, h: Math.max(148, 62 + Math.max(1, g.items.length) * 44) }));
    ctx.font = font(500, 23);
    const footLines = wrap(ctx, imgFoot(), W - PAD * 2);
    const noteH = noteLines.length ? 84 + noteLines.length * 40 : 0;
    const H = HEAD + 20 + rows.reduce((s, r) => s + r.h, 0) + noteH + 64 + footLines.length * 36 + 14;

    canvas.width = W * SCALE;
    canvas.height = H * SCALE;
    ctx.scale(SCALE, SCALE);
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, W, H);

    // 머리
    ctx.fillStyle = '#0b0c0e';
    ctx.fillRect(0, 0, W, HEAD);
    ctx.save();
    ctx.translate(PAD, 50);
    ctx.scale(1.5, 1.5);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(9.5, 1.5); ctx.arcTo(30.5, 1.5, 30.5, 30.5, 8); ctx.arcTo(30.5, 30.5, 1.5, 30.5, 8);
    ctx.arcTo(1.5, 30.5, 1.5, 1.5, 8); ctx.arcTo(1.5, 1.5, 30.5, 1.5, 8); ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#3bf0a6';
    ctx.fill(new Path2D('M18 6.5 10 18h5.5l-1.8 7.5L22 14h-5.6l1.6-7.5Z'));
    ctx.restore();
    ctx.fillStyle = '#fff';
    ctx.font = font(800, 34);
    let x = PAD + 66;
    [...'KOCHI'].forEach((c) => { ctx.fillText(c, x, 86); x += ctx.measureText(c).width + 8; });
    ctx.textAlign = 'right';
    ctx.font = font(500, 24);
    ctx.fillStyle = 'rgba(255,255,255,.66)';
    ctx.fillText(today().join('.'), W - PAD, 84);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff';
    ctx.font = font(800, 48);
    ctx.fillText(cfg.title, PAD, 184);

    // 항목
    let y = HEAD + 20;
    rows.forEach((r) => {
      const mid = y + r.h / 2;
      ctx.fillStyle = '#f4f5f7';
      ctx.fillRect(PAD, mid - 54, 144, 108);
      if (withPics && r.items.length) ctx.drawImage(r.items[0].img, PAD + 2, mid - 52.5, 140, 105);
      const n = Math.max(1, r.items.length);
      let ty = mid - (30 + n * 44) / 2 + 22;
      ctx.fillStyle = '#6b717b';
      ctx.font = font(500, 23);
      ctx.fillText(r.label, TEXT_X, ty);
      ctx.font = font(r.items.length ? 700 : 500, 31);
      ctx.fillStyle = r.items.length ? '#15171b' : '#a5abb3';
      (r.items.length ? r.items.map((i) => i.name) : [t('sheet.noneOpt')]).forEach((name) => { ty += 44; ctx.fillText(name, TEXT_X, ty); });
      y += r.h;
      ctx.fillStyle = '#e6e8eb';
      ctx.fillRect(PAD, y - 1, W - PAD * 2, 1);
    });

    if (noteLines.length) {
      ctx.fillStyle = '#6b717b';
      ctx.font = font(500, 23);
      ctx.fillText(t('cfg.note'), PAD, y + 46);
      ctx.fillStyle = '#15171b';
      ctx.font = font(500, 26);
      noteLines.forEach((l, i) => ctx.fillText(l, PAD, y + 88 + i * 40));
      y += noteH;
    }

    // 바닥 안내
    const footH = H - (y + 20);
    ctx.fillStyle = '#f4f5f7';
    ctx.fillRect(0, y + 20, W, footH);
    ctx.fillStyle = '#4b5058';
    ctx.font = font(500, 23);
    footLines.forEach((l, i) => ctx.fillText(l, PAD, y + 72 + i * 36));
    return canvas;
  };

  const save = async () => {
    const cfg = read();
    await loadFonts([cfg.title, cfg.note, t('cfg.note'), imgFoot(), t('sheet.noneOpt'), 'KOCHI', ...cfg.groups.flatMap((g) => [g.label, ...g.items.map((i) => i.name)])].join(''));
    await Promise.all(cfg.groups.flatMap((g) => g.items).map((i) => i.img.decode().catch(() => { /* 그림이 없어도 글은 저장한다 */ })));
    let canvas;
    let url;
    try {
      canvas = draw(cfg, true);
      url = canvas.toDataURL('image/png');
    } catch (e) { // 파일을 더블클릭해 연 경우(file://)에는 그림을 함께 저장할 수 없다
      canvas = draw(cfg, false);
      url = canvas.toDataURL('image/png');
    }
    const blob = await new Promise((r) => { canvas.toBlob(r, 'image/png'); });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `KOCHI-${sys.toUpperCase()}-${today().join('')}.png`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    const img = $('img', result);
    img.src = url;
    img.alt = cfg.title;
    result.hidden = false; // 휴대폰에서만 보인다(CSS)
    toast(t('cfg.saved'));
  };

  let saving = false;
  saveBtn.addEventListener('click', async () => {
    if (saving || !guard()) return;
    saving = true;
    try { await save(); } catch (e) { console.error(e); toast(t('cfg.failed')); }
    saving = false;
  });
  mailBtn.addEventListener('click', (e) => { if (!guard()) e.preventDefault(); });

  /* ---------------------------------------------------------
     48V / 36V / 24V / 12V 탭
  --------------------------------------------------------- */
  const setSys = (next) => {
    sys = next;
    tabs.forEach((b) => {
      const on = b.dataset.sys === sys;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      $(`#panel-${b.dataset.sys}`).hidden = !on;
    });
    render();
  };
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => setSys(b.dataset.sys));
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const to = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      setSys(to.dataset.sys);
      to.focus();
    });
  });

  /* ---------------------------------------------------------
     주소로 바로 열기: #48v · #36v · #24v · #12v 는 탭, #p1 ~ #p23 은 그 제품을 고른 상태
  --------------------------------------------------------- */
  const openHash = (hash, smooth) => {
    const key = hash.slice(1);
    const behavior = smooth && !reduced ? 'smooth' : 'instant'; // 'auto' 는 css 의 scroll-behavior: smooth 를 따라가 느리다
    if (tabs.some((b) => b.dataset.sys === key)) {
      setSys(key);
      $('.cfg-tabs').scrollIntoView({ behavior, block: 'start' });
      return;
    }
    const input = /^p\d+$/.test(key) && $(`.opt-input[value="${key}"]`);
    if (!input) return;
    input.checked = true;
    setSys(input.closest('.cfg-panel').id.replace('panel-', ''));
    input.closest('.cfg-group').scrollIntoView({ behavior, block: 'start' });
  };
  $$('a[href^="#"]').filter((a) => tabs.some((b) => `#${b.dataset.sys}` === a.getAttribute('href'))).forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    history.replaceState(null, '', a.getAttribute('href'));
    openHash(a.getAttribute('href'), true);
  }));
  window.addEventListener('hashchange', () => openHash(location.hash, true));

  $('#cfgForm').addEventListener('change', render);
  note.addEventListener('input', render);
  document.addEventListener('kochi:lang', render);

  render();
  if (location.hash) openHash(location.hash, false);
})();
