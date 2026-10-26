/**
 * 把 h5/index.html 打包成单文件 standalone.html：
 * 内联 CSS / JS / 图片（base64），方便直接双击打开或发给评审。
 * 用法：node tools/build-standalone.js
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const h5 = path.join(root, 'h5');
const read = (p) => fs.readFileSync(p, 'utf8');

const MIME = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
};

function dataUri(file) {
    const ext = path.extname(file).toLowerCase();
    const buf = fs.readFileSync(file);
    return `data:${MIME[ext] || 'application/octet-stream'};base64,${buf.toString('base64')}`;
}

let html = read(path.join(h5, 'index.html'));

// 1. 内联样式表
html = html.replace(/<link rel="stylesheet" href="([^"?]+)(\?[^"]*)?">/g, (m, href) => {
    const css = read(path.join(h5, href))
        .replace(/url\((['"]?)(?!data:)([^)'"]+)\1\)/g, (mm, q, url) => {
            const f = path.join(h5, url);
            return fs.existsSync(f) ? `url(${dataUri(f)})` : mm;
        });
    return `<style>\n${css}\n</style>`;
});

// 2. 内联脚本（保持顺序）
const scripts = [];
html = html.replace(/<script src="([^"?]+)(\?[^"]*)?"><\/script>/g, (m, src) => {
    scripts.push(`<script>\n${read(path.join(h5, src))}\n</script>`);
    return '__SCRIPT_PLACEHOLDER__';
});
// 占位符替换回脚本，避免被后续图片替换干扰
html = html.replace(/__SCRIPT_PLACEHOLDER__/g, () => scripts.shift());

// 3. 图片转 base64（含模板字符串里的路径，如 assets/ui/bell-w.png）
const seen = new Set();
html = html.replace(/assets\/(?:ui|tab)\/[a-zA-Z0-9\-]+\.png/g, (p) => {
    if (seen.has(p)) return p;
    const file = path.join(h5, p);
    if (!fs.existsSync(file)) return p;
    seen.add(p);
    return dataUri(file);
});

// 4. 模板拼接的图标（a.icon + '-w.png'）在运行时才确定：
//    把全部图标注入成映射表，再用 MutationObserver 统一换成内联图
const iconMap = {};
['ui', 'tab'].forEach((dir) => {
    fs.readdirSync(path.join(h5, 'assets', dir)).forEach((f) => {
        const key = f.replace(/\.png$/, '');
        iconMap[key] = dataUri(path.join(h5, 'assets', dir, f));
    });
});

const shim = `<script>
(function () {
    var map = ${JSON.stringify(iconMap)};
    function fix(img) {
        var src = img.getAttribute('src') || '';
        var m = src.match(/assets\\/(?:ui|tab)\\/([a-zA-Z0-9\\-]+)\\.png/);
        if (m && map[m[1]]) img.setAttribute('src', map[m[1]]);
    }
    function sweep() {
        Array.prototype.forEach.call(document.querySelectorAll('img'), fix);
    }
    new MutationObserver(function (muts) {
        muts.forEach(function (mu) {
            Array.prototype.forEach.call(mu.addedNodes || [], function (n) {
                if (n.nodeType !== 1) return;
                if (n.tagName === 'IMG') fix(n);
                if (n.querySelectorAll) Array.prototype.forEach.call(n.querySelectorAll('img'), fix);
            });
        });
    }).observe(document.body, { childList: true, subtree: true });
    sweep();
    setTimeout(sweep, 60);
    setTimeout(sweep, 300);
})();
</script>`;

html = html.replace('</body>', shim + '\n</body>');

fs.writeFileSync(path.join(h5, 'standalone.html'), html, 'utf8');
console.log('built h5/standalone.html', (Buffer.byteLength(html) / 1024).toFixed(0) + 'KB');
