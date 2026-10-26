/**
 * 由 H5 设计系统生成小程序 app.wxss
 * ------------------------------------------------------------------
 * 为什么不用 @import：微信的 WXSS 编译器对 @import 的位置很敏感
 * （文件开头有注释时可能被静默忽略），一旦失效整站样式全丢。
 * 这里直接把 CSS 内联成单文件，不依赖任何导入行为。
 *
 * 用法：node tools/gen-wxss.js
 * 建议流程：改 h5/css/*.css → 跑本脚本 → 小程序与 H5 视觉保持一致
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

// 390px 设计稿 -> 750rpx
function pxToRpx(css) {
    return css.replace(/(-?\d*\.?\d+)px/g, (m, n) => {
        const v = parseFloat(n) * 2;
        return (Number.isInteger(v) ? v : +v.toFixed(2)) + 'rpx';
    });
}

// ---------- 1. 变量与基础排版 ----------
const app = read('h5/css/app.css');
const marker = '/* ---------------- 通用排版 ---------------- */';
const idx = app.indexOf(marker);
if (idx < 0) throw new Error('未找到通用排版分界');
const base = app.slice(idx);

const rootVars = app.match(/:root \{([\s\S]*?)\n\}/);
if (!rootVars) throw new Error('未找到 :root');

// ---------- 2. 页面样式（去掉 H5 外壳） ----------
const NL = String.fromCharCode(10);
let pages = read('h5/css/pages.css');
pages = pages.replace(/\/\* ---------------- 响应式 ---------------- \*\/[\s\S]*$/, '');
pages = pages.replace(/#toast-layer \{[\s\S]*?\n\}\n\n/, '');
pages = pages.replace(/#sheet-layer \{[\s\S]*?\n\}\n\n/, '');
pages = pages.replace(/#fx-layer \{[\s\S]*?\n\}\n\n/, '');
pages = pages.replace(/\/\* 悬浮导航[\s\S]*?\/\* ---------------- 活动详情/, '/* ---------------- 活动详情');

// workbench.css 单独处理后再拼进来（它不在 pages.css 的响应式块之后）
pages = pages + NL + read('h5/css/workbench.css');
// .view 是 H5 的滚动容器，小程序每个页面本身就是滚动容器
pages = pages.replace(/\.view \{[\s\S]*?\n\}\n\n/, '');

// ---------- 3. 小程序差异 ----------
const MP = `
/* ==================== 小程序差异（生成器追加） ==================== */
.page,
.pg {
    min-height: 100vh;
    animation: none;
}

/* 弹层：小程序里相对视口固定 */
.sheet-mask {
    position: fixed;
    z-index: 800;
}

.sheet {
    position: fixed;
    z-index: 810;
}

#toast-layer,
#sheet-layer,
#fx-layer {
    display: none;
}

/* 点击反馈：小程序用 hover-class="tap" */
.tap {
    opacity: 0.72;
}

.press {
    transition: opacity 0.15s ease;
}

/* H5 里用 ::after 拼的「积分」小字，小程序改成真实节点 */
.act-pts-u {
    font-size: 18rpx;
    font-weight: 500;
    opacity: 0.8;
}

/* WXML 没有 p / h3 / li，正文样式由 article-detail.wxss 里的 class 承担 */
`;

// ---------- 4. 基础重置 ----------
const RESET = `
/* ==================== 基础重置 ==================== */
view,
text,
scroll-view,
swiper,
swiper-item,
image {
    box-sizing: border-box;
}

image {
    display: block;
}

button {
    margin: 0;
    padding: 0;
    border-radius: 999rpx;
    background: transparent;
    font-size: 28rpx;
    line-height: normal;
}

button::after {
    border: none;
}
`;

const out = `/* ============================================================
   星海 · 员工成长中心 —— 小程序全局样式（单文件，勿手工改）
   由 tools/gen-wxss.js 从 h5/css/*.css 生成，px ×2 → rpx
   换肤：改 h5/css/app.css 的 :root 变量后重新生成
   手工补充的小程序样式请写在 gen-wxss.js 的 MP 段落里
   ============================================================ */

page {${pxToRpx(rootVars[1])}
    min-height: 100%;
    background: #f6f4ff;
    color: #1a1630;
    font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", "Microsoft YaHei", sans-serif;
    font-size: 28rpx;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
}
${RESET}${pxToRpx(base)}

${pxToRpx(pages)}
${MP}`;

fs.writeFileSync(path.join(root, 'miniprogram/app.wxss'), out, 'utf8');

// 清掉旧的拆件，避免有人误以为还要 @import
const legacy = path.join(root, 'miniprogram/styles');
if (fs.existsSync(legacy)) fs.rmSync(legacy, { recursive: true, force: true });

console.log('generated miniprogram/app.wxss', (out.length / 1024).toFixed(1) + 'KB');
