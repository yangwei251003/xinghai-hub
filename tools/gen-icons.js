/**
 * 图标生成器（零依赖）
 * 用 24×24 网格上的描边路径绘制线性图标，输出多种配色/尺寸的 PNG。
 * 二次开发时：换掉 ICONS 里的路径即可换成企业自有图标，或直接用设计稿导出的 PNG 覆盖 assets/ 下同名文件。
 *
 * 用法：node tools/gen-icons.js
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const SS = 4; // 超采样倍数

/* ---------------- 基础几何 ---------------- */
const TAU = Math.PI * 2;

function arc(cx, cy, r, a0, a1, steps = 24) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return pts;
}

function rrect(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  return [
    ...arc(x + w - r, y + r, r, -Math.PI / 2, 0),
    ...arc(x + w - r, y + h - r, r, 0, Math.PI / 2),
    ...arc(x + r, y + h - r, r, Math.PI / 2, Math.PI),
    ...arc(x + r, y + r, r, Math.PI, Math.PI * 1.5),
  ];
}

/* ---------------- 光栅化 ---------------- */
function createCanvas(size) {
  const n = size * SS;
  const buf = new Float32Array(n * n * 4); // r,g,b,a 0..1 预乘不需要
  return { n, buf, size };
}

function blend(cv, x, y, color, alpha) {
  if (x < 0 || y < 0 || x >= cv.n || y >= cv.n || alpha <= 0) return;
  const i = (y * cv.n + x) * 4;
  const a = Math.min(1, alpha);
  const inv = 1 - a;
  cv.buf[i] = color[0] * a + cv.buf[i] * inv;
  cv.buf[i + 1] = color[1] * a + cv.buf[i + 1] * inv;
  cv.buf[i + 2] = color[2] * a + cv.buf[i + 2] * inv;
  cv.buf[i + 3] = a + cv.buf[i + 3] * inv;
}

// 以胶囊（圆头线段）描边一条折线
function strokePath(cv, pts, width, color) {
  const s = (cv.size / 24) * SS;
  const hw = (width * s) / 2;
  for (let k = 0; k < pts.length - 1; k++) {
    const [x1, y1] = [pts[k][0] * s, pts[k][1] * s];
    const [x2, y2] = [pts[k + 1][0] * s, pts[k + 1][1] * s];
    const minX = Math.floor(Math.min(x1, x2) - hw - 1);
    const maxX = Math.ceil(Math.max(x1, x2) + hw + 1);
    const minY = Math.floor(Math.min(y1, y2) - hw - 1);
    const maxY = Math.ceil(Math.max(y1, y2) + hw + 1);
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len2 = dx * dx + dy * dy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5;
        const py = y + 0.5;
        let t = ((px - x1) * dx + (py - y1) * dy) / len2;
        t = Math.max(0, Math.min(1, t));
        const cx = x1 + dx * t;
        const cy = y1 + dy * t;
        const d = Math.hypot(px - cx, py - cy);
        const cov = Math.max(0, Math.min(1, hw + 0.5 - d));
        if (cov > 0) blend(cv, x, y, color, cov);
      }
    }
  }
}

// 扫描线填充多边形（非零环绕）
function fillPolygon(cv, pts, color) {
  const s = (cv.size / 24) * SS;
  const P = pts.map((p) => [p[0] * s, p[1] * s]);
  let minY = Infinity;
  let maxY = -Infinity;
  P.forEach((p) => {
    minY = Math.min(minY, p[1]);
    maxY = Math.max(maxY, p[1]);
  });
  minY = Math.max(0, Math.floor(minY));
  maxY = Math.min(cv.n - 1, Math.ceil(maxY));
  const xs = [];
  for (let y = minY; y <= maxY; y++) {
    const py = y + 0.5;
    xs.length = 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[i];
      const b = P[(i + 1) % P.length];
      if (a[1] === b[1]) continue;
      if (py >= Math.min(a[1], b[1]) && py < Math.max(a[1], b[1])) {
        xs.push(a[0] + ((py - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      }
    }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const x0 = Math.max(0, Math.ceil(xs[i] - 0.5));
      const x1 = Math.min(cv.n - 1, Math.floor(xs[i + 1] - 0.5));
      for (let x = x0; x <= x1; x++) blend(cv, x, y, color, 1);
    }
  }
}

function drawOps(cv, ops, color) {
  for (const op of ops) {
    const kind = op[0];
    if (kind === 'p') strokePath(cv, op[1], op[2] == null ? 2 : op[2], color);
    else if (kind === 'f') fillPolygon(cv, op[1], color);
    else if (kind === 'c') strokePath(cv, arc(op[1], op[2], op[3], 0, TAU, 42), op[4] == null ? 2 : op[4], color);
    else if (kind === 'cf') fillPolygon(cv, arc(op[1], op[2], op[3], 0, TAU, 42), color);
    else if (kind === 'rr') {
      const pts = rrect(op[1], op[2], op[3], op[4], op[5] || 2);
      pts.push(pts[0]); // 闭合，避免顶边缺口
      strokePath(cv, pts, op[6] == null ? 2 : op[6], color);
    }
    else if (kind === 'rrf') fillPolygon(cv, rrect(op[1], op[2], op[3], op[4], op[5] || 2), color);
  }
}

/* ---------------- PNG 编码 ---------------- */
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePNG(cv) {
  const { n, buf } = cv;
  const raw = Buffer.alloc(n * (n * 4 + 1));
  let o = 0;
  for (let y = 0; y < n; y++) {
    raw[o++] = 0;
    for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4;
      const a = buf[i + 3];
      raw[o++] = Math.round((buf[i] / (a || 1)) * 255);
      raw[o++] = Math.round((buf[i + 1] / (a || 1)) * 255);
      raw[o++] = Math.round((buf[i + 2] / (a || 1)) * 255);
      raw[o++] = Math.round(a * 255);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(n, 0);
  ihdr.writeUInt32BE(n, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function downsample(cv, size) {
  const out = createCanvas(0);
  out.n = size;
  out.size = size;
  out.buf = new Float32Array(size * size * 4);
  const f = SS;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0; let g = 0; let b = 0; let a = 0;
      for (let dy = 0; dy < f; dy++) {
        for (let dx = 0; dx < f; dx++) {
          const i = ((y * f + dy) * cv.n + (x * f + dx)) * 4;
          r += cv.buf[i]; g += cv.buf[i + 1]; b += cv.buf[i + 2]; a += cv.buf[i + 3];
        }
      }
      const c = f * f;
      const j = (y * size + x) * 4;
      out.buf[j] = r / c; out.buf[j + 1] = g / c; out.buf[j + 2] = b / c; out.buf[j + 3] = a / c;
    }
  }
  return out;
}

/* ---------------- 图标定义（24 网格，2px 描边） ---------------- */
const I = {
  grid: [
    ['rr', 3.4, 3.4, 7.2, 7.2, 2],
    ['rr', 13.4, 3.4, 7.2, 7.2, 2],
    ['rr', 3.4, 13.4, 7.2, 7.2, 2],
    ['rr', 13.4, 13.4, 7.2, 7.2, 2],
  ],
  home: [
    ['p', [[3.6, 10.8], [12, 3.6], [20.4, 10.8]]],
    ['p', [[5.7, 9.9], [5.7, 20.4], [18.3, 20.4], [18.3, 9.9]]],
    ['p', [[9.9, 20.4], [9.9, 14.8], [14.1, 14.8], [14.1, 20.4]]],
  ],
  chat: [
    ['rr', 3, 4.4, 18, 12.6, 4],
    ['f', [[8.2, 16.2], [8.2, 21.2], [13.4, 16.2]]],
    ['cf', 8.4, 10.7, 1.05],
    ['cf', 12, 10.7, 1.05],
    ['cf', 15.6, 10.7, 1.05],
  ],
  gift: [
    ['rr', 3, 8.4, 18, 12.2, 2.6],
    ['rr', 2, 4.4, 20, 4, 1.8],
    ['p', [[12, 8.4], [12, 20.6]]],
    ['c', 9.1, 3, 1.9, 1.8],
    ['c', 14.9, 3, 1.9, 1.8],
  ],
  user: [
    ['c', 12, 7.9, 4.2],
    ['p', arc(12, 21.4, 8, Math.PI, TAU, 22)],
  ],
  bell: [
    ['p', [[6.6, 16.6], [6.6, 11.2]]],
    ['c', 12, 7.1, 5.4],
    ['p', [[17.4, 11.2], [17.4, 16.6]]],
    ['p', [[4.2, 16.8], [19.8, 16.8]]],
    ['c', 12, 20, 1.6, 1.8],
  ],
  search: [
    ['c', 10.6, 10.6, 6.4],
    ['p', [[15.4, 15.4], [20.4, 20.4]]],
  ],
  calendar: [
    ['rr', 3.4, 5.4, 17.2, 15.4, 3.2],
    ['p', [[3.4, 10.2], [20.6, 10.2]]],
    ['p', [[8, 3.4], [8, 7.2]]],
    ['p', [[16, 3.4], [16, 7.2]]],
    ['cf', 8.4, 14.4, 1.1],
    ['cf', 12, 14.4, 1.1],
    ['cf', 15.6, 14.4, 1.1],
  ],
  clock: [
    ['c', 12, 12, 8.6],
    ['p', [[12, 7.2], [12, 12.3], [15.6, 14.4]]],
  ],
  pin: [
    ['c', 12, 9.9, 5.3],
    ['p', [[8.3, 13.2], [12, 20.6], [15.7, 13.2]]],
    ['cf', 12, 9.9, 1.7],
  ],
  star: [
    ['f', [[12, 3], [14.7, 9.2], [21.3, 9.9], [16.3, 14.3], [17.8, 20.9], [12, 17.4], [6.2, 20.9], [7.7, 14.3], [2.7, 9.9], [9.3, 9.2]]],
  ],
  trophy: [
    ['p', [[7.2, 3.8], [7.2, 9.6], [8.4, 12.6], [15.6, 12.6], [16.8, 9.6], [16.8, 3.8]]],
    ['p', [[7.2, 3.8], [16.8, 3.8]]],
    ['p', [[12, 12.6], [12, 17.4]]],
    ['p', [[8.4, 19.4], [15.6, 19.4]]],
    ['p', [[12, 17.4], [12, 19.4]]],
    ['p', [[6.9, 6.2], [3.9, 6.6], [4.4, 9.4], [7.4, 10.4]], 1.7],
    ['p', [[17.1, 6.2], [20.1, 6.6], [19.6, 9.4], [16.6, 10.4]], 1.7],
  ],
  chart: [
    ['rrf', 4.2, 12.4, 3.6, 7.6, 1.4],
    ['rrf', 10.2, 6.4, 3.6, 13.6, 1.4],
    ['rrf', 16.2, 10.2, 3.6, 9.8, 1.4],
  ],
  check: [['p', [[5, 12.4], [10, 17.4], [19, 6.8]]]],
  plus: [['p', [[12, 4.6], [12, 19.4]]], ['p', [[4.6, 12], [19.4, 12]]]],
  arrow: [['p', [[9.4, 5], [16.2, 12], [9.4, 19]]]],
  close: [['p', [[5.8, 5.8], [18.2, 18.2]]], ['p', [[18.2, 5.8], [5.8, 18.2]]]],
  heart: [
    ['cf', 8.2, 9.1, 3.7],
    ['cf', 15.8, 9.1, 3.7],
    ['f', [[4.7, 10.4], [12, 20.2], [19.3, 10.4], [19.3, 9.2], [4.7, 9.2]]],
  ],
  comment: [
    ['rr', 3, 4.6, 18, 11.6, 4],
    ['f', [[11, 16], [11, 21], [15.8, 16]]],
    ['p', [[7.4, 10.4], [13.4, 10.4]], 1.6],
    ['p', [[7.4, 13.2], [11, 13.2]], 1.6],
  ],
  share: [
    ['cf', 17.4, 5.6, 2.6],
    ['cf', 6.2, 12, 2.6],
    ['cf', 17.4, 18.4, 2.6],
    ['p', [[8.6, 10.8], [15.2, 6.9]], 1.8],
    ['p', [[8.6, 13.2], [15.2, 17.1]], 1.8],
  ],
  settings: [
    ['c', 12, 12, 3.1],
    ['p', [[12, 2.9], [12, 5.4]]],
    ['p', [[12, 18.6], [12, 21.1]]],
    ['p', [[2.9, 12], [5.4, 12]]],
    ['p', [[18.6, 12], [21.1, 12]]],
    ['p', [[5.6, 5.6], [7.4, 7.4]]],
    ['p', [[16.6, 16.6], [18.4, 18.4]]],
    ['p', [[18.4, 5.6], [16.6, 7.4]]],
    ['p', [[7.4, 16.6], [5.6, 18.4]]],
  ],
  wallet: [
    ['rr', 3.2, 6, 17.6, 13, 3],
    ['p', [[3.2, 9.6], [16.6, 9.6]]],
    ['cf', 16.4, 13.6, 1.5],
  ],
  users: [
    ['c', 9.4, 8.6, 3.6],
    ['p', arc(9.4, 19.6, 6.6, Math.PI, TAU, 20)],
    ['c', 17.2, 9.8, 2.8, 1.7],
    ['p', arc(17.2, 19.4, 4.9, Math.PI, TAU * 0.94, 16), 1.7],
  ],
  doc: [
    ['p', [[6.2, 3.4], [14, 3.4], [18.2, 7.6], [18.2, 20.6], [6.2, 20.6], [6.2, 3.4]]],
    ['p', [[13.8, 3.6], [13.8, 8], [18, 8]]],
    ['p', [[9.2, 12.4], [15.2, 12.4]], 1.7],
    ['p', [[9.2, 16], [13.6, 16]], 1.7],
  ],
  download: [
    ['p', [[12, 3.8], [12, 14.8]]],
    ['p', [[7.4, 10.4], [12, 15], [16.6, 10.4]]],
    ['p', [[4.6, 20.2], [19.4, 20.2]]],
  ],
  edit: [
    ['p', [[4.4, 19.6], [5.4, 15.2], [15.6, 5], [19.2, 8.6], [9, 18.8], [4.4, 19.6]]],
    ['p', [[13.4, 7.2], [17, 10.8]], 1.6],
  ],
  qr: [
    ['rr', 3.4, 3.4, 6.6, 6.6, 1.6, 1.8],
    ['rr', 14, 3.4, 6.6, 6.6, 1.6, 1.8],
    ['rr', 3.4, 14, 6.6, 6.6, 1.6, 1.8],
    ['cf', 15.2, 15.2, 1.5],
    ['cf', 19.4, 15.2, 1.5],
    ['cf', 15.2, 19.4, 1.5],
    ['cf', 19.4, 19.4, 1.5],
  ],
  shield: [
    ['p', [[12, 3.2], [20, 6.6], [19.2, 13.8], [12, 21], [4.8, 13.8], [4, 6.6], [12, 3.2]]],
    ['p', [[8.8, 11.8], [11.2, 14.2], [15.6, 9.4]], 1.8],
  ],
  sparkle: [
    ['f', [[12, 2.6], [13.9, 9.4], [20.8, 11.4], [13.9, 13.4], [12, 20.4], [10.1, 13.4], [3.2, 11.4], [10.1, 9.4]]],
    ['f', [[19, 3], [19.8, 5.5], [22.2, 6.3], [19.8, 7.1], [19, 9.6], [18.2, 7.1], [15.8, 6.3], [18.2, 5.5]]],
  ],
  medal: [
    ['f', [[7.1, 2.4], [10.1, 2.4], [12.1, 8.2], [9.1, 8.2]]],
    ['f', [[16.9, 2.4], [13.9, 2.4], [11.9, 8.2], [14.9, 8.2]]],
    ['c', 12, 15, 6.1],
    ['p', [[9.7, 12.7], [12, 15.6], [14.3, 12.7]], 1.7],
  ],
  camera: [
    ['rr', 2.8, 6.6, 18.4, 13, 3.4],
    ['c', 12, 13.1, 3.5],
    ['p', [[8.6, 6.6], [9.8, 4.2], [14.2, 4.2], [15.4, 6.6]], 1.7],
  ],
  briefcase: [
    ['rr', 3.2, 7.4, 17.6, 12.4, 3],
    ['p', [[9, 7.4], [9, 5.2], [15, 5.2], [15, 7.4]]],
    ['p', [[3.2, 12.4], [20.8, 12.4]], 1.6],
  ],
  fire: [
    ['f', [[12, 2.6], [13.6, 7.4], [16.4, 8.6], [18.2, 12.6], [17.2, 17.6], [12, 21.4], [6.8, 17.6], [5.8, 12.6], [8, 9.4], [9.6, 11.2], [9.4, 6.4]]],
  ],
  filter: [
    ['p', [[3.6, 6.6], [20.4, 6.6]]],
    ['p', [[6.4, 12], [17.6, 12]]],
    ['p', [[9.4, 17.4], [14.6, 17.4]]],
  ],
  empty: [
    ['rr', 3.6, 7, 16.8, 12.4, 3],
    ['p', [[3.6, 12.4], [8.4, 12.4], [9.6, 14.4], [14.4, 14.4], [15.6, 12.4], [20.4, 12.4]], 1.7],
  ],
  giftCard: [
    ['rr', 2.6, 5.6, 18.8, 12.8, 3],
    ['p', [[6, 5.6], [6, 18.4]], 1.7],
    ['p', [[9.6, 10], [14.6, 10]], 1.7],
    ['p', [[9.6, 14], [13.2, 14]], 1.7],
  ],
};

/* ---------------- 输出 ---------------- */
const COLORS = {
  off: [0.604, 0.576, 0.722], // #9A93B8
  on: [0.427, 0.29, 1], // #6D4AFF
  w: [1, 1, 1],
  ink: [0.11, 0.098, 0.2], // #1C1933
  soft: [0.55, 0.51, 0.7],
};

const OUT = path.join(__dirname, '..', 'miniprogram', 'assets');
const tabSet = ['home', 'chat', 'gift', 'grid', 'user'];
// 页签图标同样需要 UI 尺寸的彩色变体
const uiSet = Object.keys(I);

function render(name, color, size) {
  const cv = createCanvas(size);
  drawOps(cv, I[name], color);
  return encodePNG(downsample(cv, size));
}

function ensure(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

ensure(path.join(OUT, 'tab'));
ensure(path.join(OUT, 'ui'));

let count = 0;
for (const name of tabSet) {
  fs.writeFileSync(path.join(OUT, 'tab', `${name}-off.png`), render(name, COLORS.off, 81));
  fs.writeFileSync(path.join(OUT, 'tab', `${name}-on.png`), render(name, COLORS.on, 81));
  count += 2;
}
for (const name of uiSet) {
  fs.writeFileSync(path.join(OUT, 'ui', `${name}-w.png`), render(name, COLORS.w, 96));
  fs.writeFileSync(path.join(OUT, 'ui', `${name}-ink.png`), render(name, COLORS.ink, 96));
  fs.writeFileSync(path.join(OUT, 'ui', `${name}-brand.png`), render(name, COLORS.on, 96));
  fs.writeFileSync(path.join(OUT, 'ui', `${name}-soft.png`), render(name, COLORS.soft, 96));
  count += 4;
}
console.log(`generated ${count} icons -> ${OUT}`);
