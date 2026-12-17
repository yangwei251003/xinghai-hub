/**
 * 生成小红书小工具离线包（zip 的源目录）
 * 规范来源：.skill/minitool-zip-builder（index.html 在根、脚本外置、资源全本地、Chrome 61 基线）
 *
 * 用法：node tools/build-minitool.js
 * 产物：minitool/（可直接压缩成 zip）+ dist/xinghai-minitool.zip
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const h5 = path.join(root, 'h5');
const out = path.join(root, 'minitool');

const read = (p) => fs.readFileSync(path.join(h5, p), 'utf8');
const readRaw = (p) => fs.readFileSync(path.join(h5, p));

/* ---------------- 1. 清理输出目录 ---------------- */
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'assets', 'js', 'views'), { recursive: true });

/* ---------------- 2. CSS 兼容处理 ---------------- */
// 逐条扫描顶层规则（跳过 at-rule 内部），为 flex gap 生成 margin 回退
function scanRules(css, cb) {
    let i = 0;
    const n = css.length;
    while (i < n) {
        const start = css.indexOf('{', i);
        if (start < 0) break;
        const sel = css.slice(i, start).replace(/\/\*[\s\S]*?\*\//g, '').trim();
        let depth = 0;
        let j = start;
        for (; j < n; j++) {
            if (css[j] === '{') depth++;
            else if (css[j] === '}') {
                depth--;
                if (depth === 0) break;
            }
        }
        const body = css.slice(start + 1, j);
        if (sel && sel.charAt(0) !== '@') cb(sel, body);
        i = j + 1;
    }
}

function buildGapFallback(css) {
    const extras = [];
    scanRules(css, (sel, body) => {
        const isFlex = /display\s*:\s*(inline-)?flex/.test(body);
        const isGrid = /display\s*:\s*grid/.test(body);
        const gapM = body.match(/(?:^|;)\s*gap\s*:\s*([^;]+)/);
        const colM = body.match(/(?:^|;)\s*column-gap\s*:\s*([^;]+)/);
        const rowM = body.match(/(?:^|;)\s*row-gap\s*:\s*([^;]+)/);
        if (!gapM && !colM && !rowM) return;

        const col = /flex-direction\s*:\s*column/.test(body);
        const one = gapM ? gapM[1].trim().split(/\s+/)[0] : null;

        if (isFlex) {
            // 默认方向 row：用 margin-left 作为基线；column：用 margin-top
            const v = one || (col ? (rowM ? rowM[1].trim() : null) : colM ? colM[1].trim() : null);
            if (v && v !== '0') {
                extras.push('.no-flex-gap ' + sel + ' > * + * { margin-' + (col ? 'top' : 'left') + ': ' + v + '; }');
            }
        }
        if (isGrid && gapM) {
            // Chrome 61 只认 grid-gap
            extras.push(sel + ' { grid-gap: ' + gapM[1].trim() + '; }');
        }
    });
    return extras.join('\n');
}

const baseCss = [read('css/app.css'), read('css/pages.css'), read('css/workbench.css')].join('\n\n');
const gapFallback = buildGapFallback(baseCss);

const MT_CSS = `
/* ==================== 小工具容器适配 ==================== */
/* 容器自带导航与状态栏，这里不再预留状态栏高度 */
:root {
    --sb: 0px;
}

html,
body {
    overflow: hidden;
    width: 100%;
    height: 100%;
    background: #f6f4ff;
}

body {
    display: block;
}

.screen {
    width: 100%;
    height: 100vh;
    height: var(--app-height, 100vh);
    border-radius: 0;
    box-shadow: none;
}

/* 小工具里不需要的展示外壳 */
.stage,
.intro,
.device,
.device-slot,
.device-scale {
    display: none !important;
}

/* 长按复制用的可选文本 */
.mt-copy {
    width: 100%;
    min-height: 96px;
    margin-top: 12px;
    padding: 12px 14px;
    border: 1px solid rgba(109, 74, 255, 0.16);
    border-radius: 12px;
    background: rgba(109, 74, 255, 0.04);
    color: var(--ink);
    font-family: inherit;
    font-size: 14px;
    line-height: 1.6;
    outline: none;
    resize: none;
    -webkit-user-select: text;
    user-select: text;
}
`;

const styleCss = [baseCss, '\n/* ===== Chrome 61 兼容补充（flex gap / grid-gap） ===== */\n', gapFallback, MT_CSS].join('\n');
fs.writeFileSync(path.join(out, 'assets', 'style.css'), styleCss, 'utf8');

/* ---------------- 3. JS ---------------- */
const scripts = [
    ['vendor/seed.js', 'seed.js'],
    ['vendor/core.js', 'core.js'],
    ['js/api.js', 'api.js'],
    ['js/ui.js', 'ui.js'],
    ['js/views/hall.js', 'views/hall.js'],
    ['js/views/notice.js', 'views/notice.js'],
    ['js/views/reward.js', 'views/reward.js'],
    ['js/views/me.js', 'views/me.js'],
    ['js/views/workbench.js', 'views/workbench.js'],
    ['js/views/wb-tools.js', 'views/wb-tools.js'],
    ['js/views/detail.js', 'views/detail.js'],
    ['js/views/records.js', 'views/records.js'],
    ['js/views/leaderboard.js', 'views/leaderboard.js'],
    ['js/views/messages.js', 'views/messages.js'],
    ['js/views/profile.js', 'views/profile.js'],
    ['js/views/admin.js', 'views/admin.js'],
    ['js/app.js', 'app.js'],
];

scripts.forEach(([src, dst]) => {
    fs.mkdirSync(path.dirname(path.join(out, 'assets', 'js', dst)), { recursive: true });
    fs.writeFileSync(path.join(out, 'assets', 'js', dst), readRaw(src));
});

// 启动脚本：标记环境 + flex gap 检测 + 可视高度
const boot = `/* 小工具启动脚本：环境标记、能力检测、可视高度 */
window.__MT__ = true;

(function () {
    // Flex gap 行为检测（语法支持不等于布局生效）
    function supportsFlexGap() {
        var box = document.createElement('div');
        box.style.cssText =
            'position:absolute;top:-9999px;left:-9999px;visibility:hidden;display:flex;flex-direction:column;row-gap:1px;';
        box.innerHTML = '<div style="height:10px"></div><div style="height:10px"></div>';
        document.body.appendChild(box);
        var ok = box.scrollHeight === 21;
        document.body.removeChild(box);
        return ok;
    }

    try {
        if (!supportsFlexGap()) {
            document.documentElement.className += ' no-flex-gap';
        }
    } catch (e) {
        document.documentElement.className += ' no-flex-gap';
    }

    // 容器高度可能随软键盘 / 旋转变化，用 CSS 变量跟随
    function setAppHeight() {
        document.documentElement.style.setProperty('--app-height', window.innerHeight + 'px');
    }
    setAppHeight();
    window.addEventListener('resize', setAppHeight);
    window.addEventListener('orientationchange', function () {
        setTimeout(setAppHeight, 120);
    });
})();
`;
fs.writeFileSync(path.join(out, 'assets', 'js', 'boot.js'), boot, 'utf8');

/* ---------------- 4. 图片资源 ---------------- */
function copyDir(from, to) {
    fs.mkdirSync(to, { recursive: true });
    fs.readdirSync(from).forEach((f) => {
        const s = path.join(from, f);
        if (fs.statSync(s).isFile()) fs.copyFileSync(s, path.join(to, f));
    });
}
copyDir(path.join(h5, 'assets', 'ui'), path.join(out, 'assets', 'ui'));
copyDir(path.join(h5, 'assets', 'tab'), path.join(out, 'assets', 'tab'));

/* ---------------- 5. index.html ---------------- */
const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport"
          content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>星海 · 员工成长中心</title>
    <link rel="stylesheet" href="./assets/style.css" />
</head>
<body data-compact>
<div class="screen">
    <div class="stack">
        <main class="view" id="view-a"></main>
        <main class="view" id="view-b"></main>
    </div>
    <nav id="tabbar" class="tabbar"></nav>
    <div id="toast-layer"></div>
    <div id="sheet-layer"></div>
    <div id="fx-layer"></div>
</div>

<script src="./assets/js/boot.js"></script>
${scripts.map(([, dst]) => `<script src="./assets/js/${dst}"></script>`).join('\n')}
</body>
</html>
`;
fs.writeFileSync(path.join(out, 'index.html'), html, 'utf8');

/* ---------------- 6. 汇总 ---------------- */
function walk(dir, list) {
    fs.readdirSync(dir).forEach((f) => {
        const p = path.join(dir, f);
        if (fs.statSync(p).isDirectory()) walk(p, list);
        else list.push(p);
    });
    return list;
}
const files = walk(out, []);
const total = files.reduce((s, f) => s + fs.statSync(f).size, 0);

console.log('✅ minitool/ 生成完成');
console.log('   文件数：' + files.length);
console.log('   体积：' + (total / 1024 / 1024).toFixed(2) + ' MB');
console.log('   入口：' + path.join(out, 'index.html'));

// Keep the independent compact preview inside the Pages artifact.
fs.cpSync(out,path.join(h5,'lite'),{recursive:true});
