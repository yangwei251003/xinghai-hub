/**
 * 把小程序端的共享内核（core.js / seed.js）和图标资源同步到 H5。
 * core.js 是唯一事实来源，改业务逻辑只改 miniprogram/utils/core.js，然后跑一次：
 *   node tools/sync-core.js
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const src = path.join(root, 'miniprogram');
const dest = path.join(root, 'h5');

function copy(from, to) {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
}

['utils/core.js', 'utils/seed.js'].forEach((f) => {
    copy(path.join(src, f), path.join(dest, 'vendor', path.basename(f)));
});

['tab', 'ui'].forEach((dir) => {
    const from = path.join(src, 'assets', dir);
    fs.readdirSync(from).forEach((f) => {
        copy(path.join(from, f), path.join(dest, 'assets', dir, f));
    });
});

console.log('synced core.js / seed.js / icons -> h5/');
