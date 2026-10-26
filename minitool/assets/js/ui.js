/**
 * H5 UI 工具：图标、Toast、底部弹层、彩带、剪贴板
 */
(function () {
    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function fmtNum(n) {
        return String(n == null ? 0 : n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    function pad(n) {
        return n < 10 ? '0' + n : '' + n;
    }

    function rel(ts) {
        var diff = Date.now() - ts;
        if (diff < 60000) return '刚刚';
        if (diff < 3600000) return Math.floor(diff / 60000) + ' 分钟前';
        if (diff < 86400000) return Math.floor(diff / 3600000) + ' 小时前';
        var d = new Date(ts);
        var today = new Date();
        var y = new Date(today.getTime() - 86400000);
        if (d.toDateString() === y.toDateString()) return '昨天 ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
        if (d.getFullYear() === today.getFullYear()) return pad(d.getMonth() + 1) + '-' + pad(d.getDate());
        return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    }

    function date(ts) {
        var d = new Date(ts);
        return d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate());
    }

    function icon(name, variant, cls) {
        return '<img class="' + (cls || 'ico') + '" src="assets/ui/' + name + '-' + (variant || 'brand') + '.png" alt="">';
    }

    function avatar(user, size, ring) {
        var cls = 'avatar ' + (size || '') + (ring ? ' ring' : '');
        return '<div class="' + cls + ' ' + (user.avatarGrad || 'g1') + '">' + esc(user.avatarText || (user.name || '·').slice(0, 1)) + '</div>';
    }

    var toastTimer = null;

    function toast(msg, ms) {
        var layer = document.getElementById('toast-layer');
        layer.innerHTML = '<div class="toast">' + esc(msg) + '</div>';
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            layer.innerHTML = '';
        }, ms || 1700);
    }

    function haptic() {
        var mt = window.xhs && window.xhs.miniTool;
        if (mt && typeof mt.vibrateShort === 'function') {
            try {
                mt.vibrateShort({ type: 'light' });
                return;
            } catch (e) {
                /* 落到 Web 方案 */
            }
        }
        if (navigator.vibrate) {
            try {
                navigator.vibrate(8);
            } catch (e) {
                /* ignore */
            }
        }
    }

    var currentSheet = null;

    function closeSheet() {
        var layer = document.getElementById('sheet-layer');
        layer.classList.remove('open');
        layer.innerHTML = '';
        currentSheet = null;
    }

    /**
     * sheet({ title, sub, body, actions:[{label, primary, keep, onClick}] })
     */
    function sheet(opts) {
        var layer = document.getElementById('sheet-layer');
        var actions = (opts.actions || []).map(function (a, i) {
            return '<button class="btn ' + (a.primary ? 'btn-primary' : 'btn-soft') + '" data-act="' + i + '">' + esc(a.label) + '</button>';
        }).join('');

        layer.innerHTML =
            '<div class="sheet-mask"></div>' +
            '<div class="sheet">' +
            '<div class="sheet-grip"></div>' +
            (opts.title ? '<h4>' + esc(opts.title) + '</h4>' : '') +
            (opts.sub ? '<div class="sheet-sub">' + opts.sub + '</div>' : '') +
            (opts.body || '') +
            (actions ? '<div class="sheet-actions">' + actions + '</div>' : '') +
            '</div>';
        // 先让浏览器计算一次布局，确保 display:none -> block 时动画能立即开始
        void layer.offsetWidth;
        layer.classList.add('open');

        layer.querySelector('.sheet-mask').addEventListener('click', function () {
            if (opts.dismissible !== false) closeSheet();
        });

        Array.prototype.forEach.call(layer.querySelectorAll('[data-act]'), function (btn) {
            btn.addEventListener('click', function () {
                var a = opts.actions[Number(btn.dataset.act)];
                if (!a) return;
                if (a.onClick) {
                    var keep = a.onClick(btn);
                    if (keep === true || a.keep === true) return;
                }
                closeSheet();
            });
        });

        currentSheet = { close: closeSheet };
        return currentSheet;
    }

    function confirm(title, sub, okText, danger) {
        return new Promise(function (resolve) {
            sheet({
                title: title,
                sub: sub,
                actions: [
                    {
                        label: '取消',
                        onClick: function () {
                            resolve(false);
                        },
                    },
                    {
                        label: okText || '确定',
                        primary: !danger,
                        onClick: function () {
                            resolve(true);
                        },
                    },
                ],
            });
        });
    }

    var CONFETTI_COLORS = ['#6D4AFF', '#A855F7', '#F472B6', '#FFB347', '#34D399', '#60A5FA'];

    function confetti() {
        var layer = document.getElementById('fx-layer');
        for (var i = 0; i < 36; i++) {
            var d = document.createElement('div');
            d.className = 'confetti';
            d.style.left = 28 + Math.random() * 44 + '%';
            d.style.top = 30 + Math.random() * 12 + '%';
            d.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
            d.style.animationDelay = Math.random() * 0.25 + 's';
            d.style.animationDuration = 1.5 + Math.random() * 0.8 + 's';
            layer.appendChild(d);
            (function (node) {
                setTimeout(function () {
                    node.remove();
                }, 2600);
            })(d);
        }
    }

    // 容器禁用剪贴板 API：改为展示可长按选中的文本
    function modalText(text) {
        sheet({
            title: '复制内容',
            sub: '长按下面的文字，选择「全选」后复制。',
            body: '<textarea class="mt-copy" readonly>' + esc(text) + '</textarea>',
            actions: [{ label: '知道了', primary: true }],
        });
    }

    function copy(text) {
        // 网页版走原生复制（copy-web.js）；小工具容器禁用剪贴板，改为长按复制面板
        if (window.XHCopyWeb && !window.__MT__) {
            window.XHCopyWeb(text);
            return;
        }
        modalText(text);
    }

    function empty(text) {
        return '<div class="empty">' + icon('empty', 'soft', '') + '<p>' + esc(text) + '</p></div>';
    }

    window.XHUI = {
        esc: esc,
        fmtNum: fmtNum,
        rel: rel,
        date: date,
        icon: icon,
        avatar: avatar,
        toast: toast,
        haptic: haptic,
        sheet: sheet,
        closeSheet: closeSheet,
        confirm: confirm,
        confetti: confetti,
        copy: copy,
        modalText: modalText,
        empty: empty,
    };
})();
