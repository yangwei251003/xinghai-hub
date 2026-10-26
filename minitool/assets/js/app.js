(function () {
    var U = window.XHUI;

    var TABS = [
        { route: 'hall', label: '活动', icon: 'home' },
        { route: 'notice', label: '通知', icon: 'chat' },
        { route: 'reward', label: '奖品', icon: 'gift' },
        { route: 'workbench', label: '工作台', icon: 'grid' },
        { route: 'me', label: '我的', icon: 'user' },
    ];

    var TAB_ROUTES = { hall: 1, notice: 1, reward: 1, workbench: 1, me: 1 };

    // 每个子页面的上一级（返回栈为空时兜底，保证返回永远有落点）
    var PARENT = {
        activity: 'hall',
        article: 'notice',
        rewardDetail: 'reward',
        records: 'me',
        leaderboard: 'me',
        messages: 'me',
        user: 'me',
        profileEdit: 'me',
        honors: 'me',
        support: 'me',
        settings: 'me',
        admin: 'settings',
        calendar: 'workbench',
        goals: 'workbench',
        tasks: 'workbench',
        todos: 'workbench',
        favorites: 'workbench',
        focus: 'workbench',
    };

    var stack = [];
    var fromBack = false;

    var views = [document.getElementById('view-a'), document.getElementById('view-b')];
    var active = 0;
    var tabEl = document.getElementById('tabbar');

    function parse() {
        var raw = location.hash.replace(/^#\/?/, '');
        var seg = raw.split('?');
        var route = seg[0] || 'hall';
        var params = {};
        if (seg[1]) {
            seg[1].split('&').forEach(function (kv) {
                var p = kv.split('=');
                params[p[0]] = decodeURIComponent(p[1] || '');
            });
        }
        if (!window.XHViews[route]) route = 'hall';
        return { route: route, params: params };
    }

    function buildTabs() {
        var data = XHApi.me();
        tabEl.innerHTML = TABS.map(function (t) {
            var badge = t.route === 'me' && data.unread ? '<span class="badge">' + data.unread + '</span>' : '';
            return (
                '<div class="tab-item" data-tab="' + t.route + '">' +
                '<img src="assets/tab/' + t.icon + '-off.png" data-on="assets/tab/' + t.icon + '-on.png" data-off="assets/tab/' + t.icon + '-off.png" alt="">' +
                '<span>' + t.label + '</span>' + badge +
                '</div>'
            );
        }).join('');

        Array.prototype.forEach.call(tabEl.querySelectorAll('[data-tab]'), function (el) {
            el.addEventListener('click', function () {
                U.haptic();
                XH.go(el.dataset.tab);
            });
        });
    }

    function syncTabs(route) {
        Array.prototype.forEach.call(tabEl.querySelectorAll('[data-tab]'), function (el) {
            var on = el.dataset.tab === route;
            el.classList.toggle('on', on);
            var img = el.querySelector('img');
            img.src = on ? img.dataset.on : img.dataset.off;
        });
    }

    var current = { route: 'hall', params: {} };

    /**
     * 渲染
     * inPlace = true：同一路由刷新，原地替换并保持滚动位置（不闪、不跳）
     * inPlace = false：路由切换，双缓冲交叉淡入
     */
    function render(inPlace) {
        if (U.closeSheet) U.closeSheet();

        var r = parse();
        current = r;
        var def = window.XHViews[r.route];
        if (!def) return;

        var html = def.render(r.params) || '';
        var el = views[active];

        if (inPlace) {
            var keep = el.scrollTop;
            el.innerHTML = html;
            if (def.mount) def.mount(el, r.params);
            el.scrollTop = keep;
        } else {
            var next = views[1 - active];

            // 离开旧页面：先执行清理，避免定时器/监听器残留
            if (el._cleanup) {
                try {
                    el._cleanup();
                } catch (e) {
                    /* ignore */
                }
                el._cleanup = null;
            }

            next.innerHTML = html;
            next.scrollTop = 0;
            if (def.mount) def.mount(next, r.params);

            next.classList.add('active');
            el.classList.remove('active');
            el.classList.add('leaving');

            active = 1 - active;

            (function (old) {
                setTimeout(function () {
                    // 期间可能又有新渲染复用了这一层，只有它确实不再活跃时才清空
                    if (!old.classList.contains('active')) {
                        old.innerHTML = '';
                        old.classList.remove('leaving');
                    }
                }, 320);
            })(el);
        }

        var isTab = !!TAB_ROUTES[r.route];
        tabEl.classList.toggle('hide', !isTab);
        if (isTab) syncTabs(r.route);

        document.title = (def.title || '星海 · 员工成长中心') + ' | 企业活动与积分系统模板';
    }

    var XH = {
        go: function (route, params) {
            var qs = [];
            Object.keys(params || {}).forEach(function (k) {
                if (params[k] !== undefined && params[k] !== '') {
                    qs.push(k + '=' + encodeURIComponent(params[k]));
                }
            });
            var next = '#/' + route + (qs.length ? '?' + qs.join('&') : '');

            if (!fromBack) {
                if (TAB_ROUTES[route]) {
                    stack.length = 0;
                } else if (current.route && current.route !== route) {
                    stack.push(current.route);
                }
            }
            fromBack = false;

            if (location.hash === next) {
                render(false);
            } else {
                location.hash = next;
            }
        },
        back: function () {
            var target = stack.pop();
            if (!target) target = PARENT[current.route] || 'hall';
            fromBack = true;
            XH.go(target);
        },
        // 数据变化后的原地刷新：保持滚动位置，不触发转场
        refresh: function () {
            render(true);
        },
        // 需要回到顶部的刷新（切页签、切筛选）
        rerenderTop: function () {
            var el = views[active];
            var keep = el.scrollTop;
            el.scrollTop = 0;
            render(true);
            el.scrollTop = 0;
        },
        current: function () {
            return current;
        },
        reloadTabs: function () {
            buildTabs();
            syncTabs(current.route);
        },
    };

    window.XH = XH;

    // 全局返回 / 跳转
    document.addEventListener('click', function (e) {
        var back = e.target.closest('[data-back]');
        if (back) {
            XH.back();
            return;
        }
        var el = e.target.closest('[data-go]');
        if (el && el.dataset.go) {
            XH.go(el.dataset.go, { id: el.dataset.id, tab: el.dataset.tab });
        }
    });

    window.addEventListener('hashchange', function () {
        render(false);
        XH.reloadTabs();
    });

    buildTabs();
    if (!location.hash) {
        history.replaceState(null, '', '#/hall');
    }
    render(false);
    syncTabs(current.route);
})();
