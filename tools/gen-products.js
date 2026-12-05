// 제품 일러스트(실제 제품 사진이 나오기 전 임시 그림)를 만든다.
// 사용: node tools/gen-products.js assets/products
const fs = require('fs');
const path = require('path');
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });

const FONT = 'Helvetica, Arial, sans-serif';
const P = (pts) => pts.map((p) => p.map((n) => +n.toFixed(2)).join(',')).join(' ');
const D = 100; // virtual depth for face transforms

const THEMES = {
  dark: { f1: '#2c2f35', f2: '#16181b', t1: '#4a4f58', t2: '#2b2f35', s1: '#15161a', s2: '#0b0c0e', edge: 'rgba(255,255,255,.16)' },
  light: { f1: '#f6f7f9', f2: '#d3d7dd', t1: '#ffffff', t2: '#e4e7eb', s1: '#c2c7ce', s2: '#a7adb6', edge: 'rgba(255,255,255,.95)' },
};

function box(b, theme) {
  const th = THEMES[theme];
  const { x, y, w, h, dx, dy } = b;
  const tp = (u, v) => [x + u * w + v * dx, y - v * dy];
  const topG = (c) => `<g transform="matrix(1 0 ${dx / D} ${-dy / D} ${x} ${y})">${c}</g>`;
  const sideG = (c) => `<g transform="matrix(${dx / D} ${-dy / D} 0 1 ${x + w} ${y})">${c}</g>`;
  const svg = `
  <defs>
    <linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${th.f1}"/><stop offset="1" stop-color="${th.f2}"/></linearGradient>
    <linearGradient id="gt" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${th.t2}"/><stop offset="1" stop-color="${th.t1}"/></linearGradient>
    <linearGradient id="gs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${th.s1}"/><stop offset="1" stop-color="${th.s2}"/></linearGradient>
  </defs>
  <ellipse cx="${x + w / 2 + dx / 2}" cy="${y + h + 2}" rx="${(w + dx) * 0.55}" ry="13" fill="#000" opacity=".28" filter="url(#sh)"/>
  <polygon points="${P([[x, y], [x + dx, y - dy], [x + w + dx, y - dy], [x + w, y]])}" fill="url(#gt)"/>
  <polygon points="${P([[x + w, y], [x + w + dx, y - dy], [x + w + dx, y + h - dy], [x + w, y + h]])}" fill="url(#gs)"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#gf)"/>
  <path d="M${x} ${y} H${x + w} L${x + w + dx} ${y - dy}" stroke="${th.edge}" stroke-width="1.2" fill="none"/>
  <path d="M${x + w} ${y} V${y + h}" stroke="${th.edge}" stroke-width=".8" opacity=".5" fill="none"/>`;
  return { svg, tp, topG, sideG, ...b };
}

const doc = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">
<defs>
  <filter id="sh" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
  <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="lcd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1d17"/><stop offset="1" stop-color="#06110d"/></linearGradient>
</defs>${body}</svg>`;

const t = (x, y, s, fill, str, extra = '') => `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${s}" fill="${fill}" ${extra}>${str}</text>`;
const brand = (x, y, fill = '#e9ebee', s = 10, anchor = 'start') => t(x, y, s, fill, 'KOCHI', `font-weight="700" letter-spacing="3" text-anchor="${anchor}"`);
const lcd = (x, y, w, h, big, small) => `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="url(#lcd)" stroke="#050607" stroke-width="1.5"/>
  <rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="2" fill="none" stroke="#3bf0a6" stroke-opacity=".12"/>
  ${t(x + 9, y + h * 0.52, Math.min(15, h * 0.32), '#4cf2b0', big, 'font-weight="700"')}
  ${small ? t(x + 9, y + h * 0.82, 8, '#2fbf86', small) : ''}
  <rect x="${x + w - 16}" y="${y + h * 0.3}" width="3" height="${h * 0.45}" fill="#3bf0a6" opacity=".7"/>
  <rect x="${x + w - 11}" y="${y + h * 0.42}" width="3" height="${h * 0.33}" fill="#3bf0a6" opacity=".5"/>`;
const leds = (x, y, colors, gap = 13) => colors.map((c, i) => `<circle cx="${x + i * gap}" cy="${y}" r="3.2" fill="${c}"/>${c !== '#33373d' ? `<circle cx="${x + i * gap}" cy="${y}" r="6" fill="${c}" opacity=".18"/>` : ''}`).join('');
const vents = (x, y, w, n, gap = 9, fill = '#0b0c0e') => Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${y + i * gap}" width="${w}" height="3.4" rx="1.7" fill="${fill}"/>`).join('');
const sideVents = (b, n, start, gap, stroke = '#08090a') => b.sideG(Array.from({ length: n }, (_, i) => `<line x1="20" y1="${start + i * gap}" x2="80" y2="${start + i * gap}" stroke="${stroke}" stroke-width="3.4" stroke-linecap="round"/>`).join(''));
const port = (cx, cy, ring = '#d0843a', r = 7.5) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#101113" stroke="${ring}" stroke-width="2.2"/><circle cx="${cx}" cy="${cy}" r="${r * 0.32}" fill="${ring}"/>`;
const post = (pt, color) => {
  const [px, py] = pt;
  return `<rect x="${px - 8}" y="${py - 11}" width="16" height="11" fill="${color}"/><ellipse cx="${px}" cy="${py}" rx="8" ry="3.5" fill="${color}"/><ellipse cx="${px}" cy="${py - 11}" rx="8" ry="3.5" fill="${color}" stroke="rgba(255,255,255,.35)" stroke-width="1"/><ellipse cx="${px}" cy="${py - 11}" rx="3" ry="1.3" fill="#d9d9d9"/>`;
};
const soc = (x, y, n, on) => Array.from({ length: n }, (_, i) => `<rect x="${x + i * 14}" y="${y}" width="10" height="6" rx="1.5" fill="${i < on ? '#3bf0a6' : '#33373d'}"/>`).join('');
const windowRect = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#1b1f25"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="none" stroke="#0c0e11" stroke-width="2"/>`;
const glassOver = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="url(#glass)"/>`;
const breakers = (x, y, w, h, n, toggleColor = '#1b1d21') => {
  const bw = w / n;
  return Array.from({ length: n }, (_, i) => {
    const bx = x + i * bw + 3;
    return `<rect x="${bx}" y="${y}" width="${bw - 6}" height="${h}" rx="2" fill="#f1f2f4"/><rect x="${bx}" y="${y}" width="${bw - 6}" height="5" rx="2" fill="#d6d9de"/><rect x="${bx + (bw - 6) / 2 - 3.5}" y="${y + h * 0.32}" width="7" height="${h * 0.34}" rx="1.5" fill="${toggleColor}"/>`;
  }).join('');
};
const fuses = (x, y, w, h, n, colors) => {
  const fw = w / n;
  return Array.from({ length: n }, (_, i) => {
    const fx = x + i * fw + fw * 0.2;
    const c = colors[i % colors.length];
    return `<rect x="${fx - 1}" y="${y + h * 0.45}" width="${fw * 0.6 + 2}" height="${h * 0.55}" rx="1.5" fill="#2a2e35"/><rect x="${fx}" y="${y}" width="${fw * 0.6}" height="${h * 0.6}" rx="2" fill="${c}" opacity=".92"/><rect x="${fx + 1.5}" y="${y + 2}" width="${fw * 0.6 - 3}" height="3" rx="1" fill="#fff" opacity=".35"/>`;
  }).join('');
};
const glands = (b, n) => Array.from({ length: n }, (_, i) => {
  const gx = b.x + 24 + i * ((b.w - 48) / (n - 1));
  return `<rect x="${gx - 7}" y="${b.y + b.h}" width="14" height="9" fill="#202328"/><ellipse cx="${gx}" cy="${b.y + b.h + 9}" rx="7" ry="2.6" fill="#16181c"/>`;
}).join('');

const products = {};

// 48V 6.2kW all-in-one
products['aio-48v-62'] = () => {
  const b = box({ x: 58, y: 110, w: 232, h: 142, dx: 52, dy: 36 }, 'dark');
  const { x, y, w, h } = b;
  return b.svg + lcd(x + 20, y + 20, 86, 50, '48.6V', '6.2kW · AC OUT') +
    leds(x + 126, y + 30, ['#3bf0a6', '#f5a524', '#33373d']) +
    t(x + 120, y + 56, 7, '#8a9099', 'ALL-IN-ONE · 48V', 'letter-spacing="1.4"') +
    vents(x + 150, y + 76, 64, 5) +
    port(x + 30, y + h - 26) + port(x + 54, y + h - 26) + port(x + 78, y + h - 26, '#9aa1aa') +
    `<rect x="${x + w - 36}" y="${y + h - 40}" width="16" height="22" rx="3" fill="#b92b2b"/><rect x="${x + w - 31}" y="${y + h - 35}" width="6" height="7" rx="1" fill="#e45a5a"/>` +
    brand(x + 120, y + h - 18) +
    sideVents(b, 6, 24, 14);
};

// 48V 3.6kW all-in-one (110V / 220V)
const aio36 = (volt) => () => {
  const b = box({ x: 94, y: 84, w: 184, h: 176, dx: 46, dy: 32 }, 'dark');
  const { x, y, w, h } = b;
  let hex = '';
  for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) {
    const cx = x + 26 + c * 16 + (r % 2 ? 8 : 0);
    if (cx > x + w - 18) continue;
    hex += `<circle cx="${cx}" cy="${y + 98 + r * 11}" r="3.4" fill="#0a0b0d"/>`;
  }
  return b.svg + lcd(x + 16, y + 18, w - 32, 44, '3.6kW', `${volt} AC OUTPUT`) +
    leds(x + 24, y + 78, ['#3bf0a6', '#3bf0a6', '#f5a524', '#33373d']) +
    `<rect x="${x + w - 62}" y="${y + 71}" width="46" height="15" rx="7.5" fill="#e9ebee"/>` + t(x + w - 39, y + 82, 9, '#16181b', volt, 'font-weight="700" text-anchor="middle"') +
    hex + brand(x + 18, y + h - 16) +
    port(x + w - 54, y + h - 22) + port(x + w - 30, y + h - 22, '#9aa1aa') +
    b.sideG(`<circle cx="50" cy="${h * 0.5}" r="30" fill="#0b0c0e"/><circle cx="50" cy="${h * 0.5}" r="22" fill="none" stroke="#24272c" stroke-width="3"/><circle cx="50" cy="${h * 0.5}" r="8" fill="#24272c"/>`);
};
products['aio-48v-36-110'] = aio36('110V');
products['aio-48v-36-220'] = aio36('220V');

// 12V / 24V / 36V 3kW all-in-one (띠 색: 12V 주황, 24V 파랑, 36V 보라)
const aio3k = (volt, reading, stripe, stripeSide) => () => {
  const b = box({ x: 46, y: 134, w: 264, h: 110, dx: 54, dy: 36 }, 'dark');
  const { x, y, w, h } = b;
  const cx = x + w - 58, cy = y + h / 2 + 4;
  const blades = Array.from({ length: 5 }, (_, i) => `<path transform="translate(${cx} ${cy}) rotate(${i * 72})" d="M0 0 C 8 -10, 22 -16, 30 -8 C 20 -7, 9 -3, 0 0Z" fill="#2f3339"/>`).join('');
  return b.svg + `<rect x="${x}" y="${y}" width="${w}" height="5" fill="${stripe}"/>` + b.sideG(`<rect x="0" y="0" width="${D}" height="5" fill="${stripeSide}"/>`) +
    lcd(x + 18, y + 22, 76, 44, reading, '3000W') +
    leds(x + 114, y + 32, ['#3bf0a6', '#f5a524', '#33373d']) +
    t(x + 108, y + 58, 8, '#8a9099', `${volt} · 3kW`, 'letter-spacing="1.2"') +
    `<circle cx="${cx}" cy="${cy}" r="38" fill="#0c0d0f" stroke="#2b2f35" stroke-width="3"/>` + blades + `<circle cx="${cx}" cy="${cy}" r="8" fill="#3a3f46"/>` +
    port(x + 120, y + h - 24) + port(x + 144, y + h - 24, '#9aa1aa') +
    brand(x + 18, y + h - 14) + sideVents(b, 4, 24, 16);
};
products['aio-12v-3k'] = aio3k('12V', '13.2V', '#e57a2e', '#a9561c');
products['aio-24v-3k'] = aio3k('24V', '26.4V', '#2f80ed', '#1d5bb0');
products['aio-36v-3k'] = aio3k('36V', '39.6V', '#8b5cf6', '#6338c9');

// 12V / 24V / 36V 3kW 3-in-1
const aio3in1 = (reading) => () => {
  const b = box({ x: 64, y: 124, w: 238, h: 118, dx: 50, dy: 34 }, 'light');
  const { x, y, w, h } = b;
  const terms = Array.from({ length: 6 }, (_, i) => `<rect x="${x + 112 + i * 17}" y="${y + 70}" width="13" height="16" rx="2" fill="#dfe2e6"/><circle cx="${x + 118.5 + i * 17}" cy="${y + 78}" r="3" fill="#8b929c"/>`).join('');
  return b.svg + `<rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="${h - 20}" rx="6" fill="#1b1d21"/>` +
    lcd(x + 22, y + 22, 74, 44, reading, '3kW') +
    t(x + 112, y + 38, 13, '#ffffff', '3-in-1', 'font-weight="700"') +
    t(x + 112, y + 53, 6.4, '#9aa1aa', 'INVERTER · CHARGER · MPPT', 'letter-spacing=".6"') +
    terms + brand(x + 24, y + h - 22) + leds(x + w - 50, y + h - 26, ['#3bf0a6', '#33373d'], 12) +
    b.topG(Array.from({ length: 8 }, (_, i) => `<rect x="${24 + i * 25}" y="22" width="11" height="56" rx="4" fill="#b9bec6"/>`).join('')) +
    b.sideG(`<rect x="18" y="26" width="64" height="40" rx="3" fill="#eef0f3"/><rect x="26" y="36" width="40" height="4" fill="#a7adb6"/><rect x="26" y="46" width="30" height="4" fill="#a7adb6"/>`);
};
products['aio-12v-3in1'] = aio3in1('12.8V');
products['aio-24v-3in1'] = aio3in1('25.6V');
products['aio-36v-3in1'] = aio3in1('38.4V');

// 7" smart control screen
products['screen-7'] = () => {
  const C = 2 * Math.PI * 40;
  const tile = (yy, label, value, color) => `<rect x="190" y="${yy}" width="138" height="31" rx="6" fill="#132029"/>${t(200, yy + 12, 6.5, '#7f8b96', label, 'letter-spacing="1"')}${t(200, yy + 25, 11, color, value, 'font-weight="700"')}`;
  const chart = [10, 16, 12, 20, 14, 24, 18].map((hh, i) => `<rect x="${268 + i * 8}" y="${222 - hh}" width="5" height="${hh}" rx="1.5" fill="#3bf0a6" opacity="${0.35 + i * 0.09}"/>`).join('');
  return `<ellipse cx="200" cy="268" rx="125" ry="11" fill="#000" opacity=".25" filter="url(#sh)"/>
  <path d="M168 236 L232 236 L248 264 L152 264 Z" fill="#1b1c1f"/>
  <rect x="44" y="40" width="312" height="200" rx="18" fill="#0b0c0e"/>
  <rect x="44" y="40" width="312" height="200" rx="18" fill="none" stroke="#2e3238" stroke-width="2"/>
  <defs><linearGradient id="scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#11212b"/><stop offset="1" stop-color="#0a1117"/></linearGradient></defs>
  <rect x="58" y="54" width="284" height="172" rx="8" fill="url(#scr)"/>
  ${t(70, 72, 8, '#a6b0ba', 'KOCHI', 'font-weight="700" letter-spacing="2"')}
  ${t(330, 72, 7.5, '#7f8b96', '12:45', 'text-anchor="end"')}
  <circle cx="128" cy="146" r="40" fill="none" stroke="#1d2a33" stroke-width="9"/>
  <circle cx="128" cy="146" r="40" fill="none" stroke="#3bf0a6" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(C * 0.78).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 128 146)"/>
  ${t(128, 150, 18, '#ffffff', '78%', 'font-weight="700" text-anchor="middle"')}
  ${t(128, 164, 7, '#7f8b96', 'BATTERY SOC', 'text-anchor="middle" letter-spacing="1"')}
  ${tile(84, 'SOLAR IN', '+1.4 kW', '#f5c542')}
  ${tile(121, 'AC LOAD', '3.2 kW', '#ffffff')}
  ${tile(158, 'DC BUS', '48.6 V', '#4cf2b0')}
  ${t(192, 214, 7, '#7f8b96', 'TODAY', 'letter-spacing="1"')}
  ${chart}
  <polygon points="58,54 230,54 120,226 58,226" fill="url(#glass)" opacity=".7"/>
  <circle cx="200" cy="233" r="2" fill="#2e3238"/>`;
};

// 48V 5kWh battery
products['bat-48v-5'] = () => {
  const b = box({ x: 76, y: 112, w: 226, h: 136, dx: 50, dy: 34 }, 'dark');
  const { x, y, w, h } = b;
  const handle = (u) => `<rect x="${w * u}" y="34" width="${w * 0.2}" height="30" rx="8" fill="#0b0c0e"/><rect x="${w * u + 6}" y="42" width="${w * 0.2 - 12}" height="14" rx="6" fill="#2a2e34"/>`;
  return b.svg + b.topG(handle(0.12) + handle(0.66)) +
    `<rect x="${x + 18}" y="${y + 18}" width="120" height="62" rx="5" fill="#1c1f23" stroke="#363a41"/>` +
    t(x + 28, y + 50, 24, '#ffffff', '48V', 'font-weight="700"') + t(x + 28, y + 68, 8, '#9aa1aa', '5 kWh · LiFePO4', 'letter-spacing=".8"') +
    brand(x + w - 18, y + 36, '#e9ebee', 10, 'end') +
    soc(x + 18, y + h - 28, 5, 4) +
    port(x + w - 64, y + h - 30, '#d63a3a', 9) + port(x + w - 34, y + h - 30, '#8b9097', 9) +
    sideVents(b, 5, 26, 16);
};

// 48V 11.8kWh battery (tower)
products['bat-48v-118'] = () => {
  const b = box({ x: 132, y: 62, w: 150, h: 204, dx: 44, dy: 30 }, 'dark');
  const { x, y, w, h } = b;
  const col = Array.from({ length: 6 }, (_, i) => `<rect x="${x + w - 26}" y="${y + 92 + i * 13}" width="10" height="9" rx="2" fill="${i >= 1 ? '#3bf0a6' : '#33373d'}"/>`).join('');
  return b.svg + lcd(x + 16, y + 18, w - 32, 42, '11.8 kWh', '48V · SOC 83%') +
    brand(x + 16, y + 82) + col + vents(x + 16, y + 98, w - 56, 8, 9) +
    t(x + 16, y + h - 16, 7.5, '#8a9099', '48V ESS TOWER', 'letter-spacing="1.2"') +
    `<rect x="${x + 8}" y="${y + h}" width="22" height="6" rx="1" fill="#0a0a0b"/><rect x="${x + w - 30}" y="${y + h}" width="22" height="6" rx="1" fill="#0a0a0b"/>` +
    b.topG(`<rect x="${w * 0.3}" y="36" width="${w * 0.4}" height="28" rx="8" fill="#0b0c0e"/>`) +
    sideVents(b, 9, 30, 18);
};

// 12V / 24V / 36V batteries (아래 띠 색: 12V 빨강, 24V 파랑, 36V 보라)
const batBlock = (volt, cap, geo, stripe = '#c0302f') => () => {
  const b = box(geo, 'dark');
  const { x, y, w, h } = b;
  return b.svg + post(b.tp(0.1, 0.5), '#c0302f') + post(b.tp(0.9, 0.5), '#1f2125') +
    `<rect x="${x}" y="${y + h - 7}" width="${w}" height="7" fill="${stripe}" opacity=".95"/>` +
    t(x + 20, y + 44, 26, '#ffffff', volt, 'font-weight="700"') +
    t(x + 22, y + 62, 9, '#9aa1aa', `${cap} · LiFePO4`, 'letter-spacing=".8"') +
    brand(x + w - 20, y + 30, '#e9ebee', 10, 'end') +
    soc(x + 22, y + h - 28, 5, 3) + leds(x + w - 26, y + h - 25, ['#3bf0a6']) +
    sideVents(b, 4, 24, 16);
};
const bat12 = (cap, geo) => batBlock('12V', cap, geo);
products['bat-12v-588'] = bat12('5.88 kWh', { x: 84, y: 136, w: 216, h: 108, dx: 48, dy: 32 });
products['bat-12v-8'] = bat12('8 kWh', { x: 70, y: 128, w: 242, h: 118, dx: 52, dy: 34 });
products['bat-12v-12'] = bat12('12 kWh', { x: 54, y: 114, w: 266, h: 134, dx: 56, dy: 38 });
products['bat-24v-5'] = batBlock('24V', '5 kWh', { x: 76, y: 132, w: 230, h: 112, dx: 50, dy: 33 }, '#2f80ed');
products['bat-24v-10'] = batBlock('24V', '10 kWh', { x: 58, y: 116, w: 262, h: 130, dx: 56, dy: 38 }, '#2f80ed');
products['bat-36v-4'] = batBlock('36V', '4 kWh', { x: 80, y: 134, w: 224, h: 110, dx: 50, dy: 33 }, '#8b5cf6');
products['bat-36v-8'] = batBlock('36V', '8 kWh', { x: 64, y: 122, w: 250, h: 124, dx: 54, dy: 36 }, '#8b5cf6');

// Distribution boxes
products['pdu-ac-6'] = () => {
  const b = box({ x: 94, y: 90, w: 206, h: 158, dx: 44, dy: 30 }, 'light');
  const { x, y, w, h } = b;
  return b.svg + t(x + 16, y + 22, 9, '#2b3038', 'AC 6CH', 'font-weight="700" letter-spacing="1"') + brand(x + w - 16, y + 22, '#8a9099', 8, 'end') +
    windowRect(x + 14, y + 32, w - 28, 74) + breakers(x + 22, y + 42, w - 44, 54, 6) + glassOver(x + 14, y + 32, w - 28, 74) +
    leds(x + 22, y + 126, ['#3bf0a6', '#f5a524']) + t(x + 48, y + 129, 7, '#6b7280', 'POWER · FAULT', 'letter-spacing=".8"') + glands(b, 4) +
    sideVents(b, 3, 40, 20, '#9aa1aa');
};
products['pdu-dc-8'] = () => {
  const b = box({ x: 82, y: 98, w: 226, h: 148, dx: 46, dy: 32 }, 'dark');
  const { x, y, w, h } = b;
  return b.svg + t(x + 16, y + 22, 9, '#e9ebee', 'DC 8CH', 'font-weight="700" letter-spacing="1"') + brand(x + w - 16, y + 22, '#8a9099', 8, 'end') +
    windowRect(x + 14, y + 32, w - 28, 70) + fuses(x + 22, y + 44, w - 44, 34, 8, ['#e53935', '#1e88e5', '#fdd835', '#43a047']) +
    `<rect x="${x + 22}" y="${y + 86}" width="${w - 44}" height="8" rx="2" fill="#c8813e"/>` + glassOver(x + 14, y + 32, w - 28, 70) +
    port(x + 30, y + h - 26, '#d63a3a', 8) + port(x + 56, y + h - 26, '#8b9097', 8) + leds(x + w - 50, y + h - 26, ['#3bf0a6', '#33373d'], 14) + glands(b, 4) +
    sideVents(b, 4, 30, 18);
};
products['pdu-4-16'] = () => {
  const b = box({ x: 88, y: 78, w: 218, h: 176, dx: 44, dy: 30 }, 'light');
  const { x, y, w, h } = b;
  return b.svg + t(x + 16, y + 22, 9, '#2b3038', '4+16CH', 'font-weight="700" letter-spacing="1"') + brand(x + w - 16, y + 22, '#8a9099', 8, 'end') +
    windowRect(x + 14, y + 32, w - 28, 60) + breakers(x + 22, y + 40, w - 44, 44, 4) + glassOver(x + 14, y + 32, w - 28, 60) +
    windowRect(x + 14, y + 100, w - 28, 62) +
    fuses(x + 22, y + 106, w - 44, 22, 8, ['#e53935', '#1e88e5', '#fdd835', '#43a047']) +
    fuses(x + 22, y + 134, w - 44, 22, 8, ['#fdd835', '#43a047', '#e53935', '#1e88e5']) + glassOver(x + 14, y + 100, w - 28, 62) +
    glands(b, 5) + sideVents(b, 4, 40, 22, '#9aa1aa');
};
products['pdu-6-6-6'] = () => {
  const b = box({ x: 100, y: 52, w: 196, h: 220, dx: 42, dy: 28 }, 'light');
  const { x, y, w, h } = b;
  let rows = '';
  [32, 94, 156].forEach((oy) => { rows += windowRect(x + 12, y + oy, w - 24, 54) + breakers(x + 18, y + oy + 7, w - 36, 40, 6) + glassOver(x + 12, y + oy, w - 24, 54); });
  return b.svg + t(x + 14, y + 22, 9, '#2b3038', '6+6+6CH', 'font-weight="700" letter-spacing="1"') + brand(x + w - 14, y + 22, '#8a9099', 8, 'end') +
    rows + glands(b, 5) + sideVents(b, 6, 40, 26, '#9aa1aa');
};

for (const [name, fn] of Object.entries(products)) {
  fs.writeFileSync(path.join(out, `${name}.svg`), doc(fn()).replace(/\n\s+/g, '\n'));
}
console.log('generated', Object.keys(products).length, 'files');
