(function () {
    var U = window.XHUI;
    var cat = '全部';
    var sort = 'hot';

    function card(r) {
        return (
            '<div class="rw-card ' + (r.soldOut ? 'sold' : '') + '" data-go="rewardDetail" data-id="' + r.id + '">' +
            '<div class="rw-thumb ' + r.grad + '">' +
            '<div class="thumb-tex"></div>' +
            '<img class="ico-w" src="assets/ui/' + r.icon + '-w.png" alt="">' +
            (r.hot && !r.soldOut ? '<span class="hot-flag">热门</span>' : '') +
            '<span class="left-flag">' + (r.soldOut ? '已兑完' : '剩 ' + r.stock) + '</span>' +
            (r.soldOut ? '<div class="sold-mask">已兑完</div>' : '') +
            '</div>' +
            '<div class="rw-body">' +
            '<div class="rw-name">' + U.esc(r.name) + '</div>' +
            '<div class="rw-row">' +
            '<div class="rw-pts num">' + U.fmtNum(r.points) + '<small>积分</small></div>' +
            '<button class="rw-btn" data-redeem="' + r.id + '" ' + (r.soldOut ? 'disabled' : '') + '>' + (r.soldOut ? '已兑完' : '兑换') + '</button>' +
            '</div>' +
            '</div>' +
            '</div>'
        );
    }

    function redeemFlow(id) {
        var r = XHApi.reward(id);
        if (!r) return;
        if (r.soldOut) return U.toast('这件奖品已经兑完了');
        var me = XHApi.me().user;
        if (me.available < r.points) return U.toast('积分还差 ' + (r.points - me.available) + ' 分');

        U.sheet({
            title: '确认兑换',
            sub:
                '<div class="row gap10" style="margin-top:12px">' +
                '<div class="tile ' + r.grad + '"><img src="assets/ui/' + r.icon + '-w.png"></div>' +
                '<div class="flex1"><div style="font-size:14px;font-weight:650">' + U.esc(r.name) + '</div>' +
                '<div class="t-sm" style="margin-top:2px">' + U.esc(r.pickup) + '领取 · ' + U.esc(r.valid) + '内有效</div></div>' +
                '<div class="rw-pts num">' + r.points + '<small>积分</small></div>' +
                '</div>' +
                '<div class="privacy-note" style="margin-top:12px">' + U.icon('shield', 'soft', 'ico-xs') +
                '兑换后将扣除 ' + r.points + ' 积分，剩余 ' + U.fmtNum(me.available - r.points) + ' 积分；兑换码会同时发送到「我的消息」。</div>',
            actions: [
                { label: '再想想' },
                {
                    label: '确认兑换',
                    primary: true,
                    onClick: function () {
                        doRedeem(id);
                    },
                },
            ],
        });
    }

    function doRedeem(id) {
        U.closeSheet();
        U.toast('正在生成兑换码…', 1200);
        XHApi.redeem(id).then(function (res) {
            if (!res.ok) {
                U.toast(res.msg || '兑换失败');
                return;
            }
            U.haptic();
            U.confetti();
            var r = res.redemption;
            XH.refresh();
            U.sheet({
                title: '',
                dismissible: false,
                body:
                    '<div class="redeem-success">' +
                    '<div class="success-ring">' + U.icon('check', 'w') + '</div>' +
                    '<div style="margin-top:12px;font-size:17px;font-weight:700">兑换成功</div>' +
                    '<div class="t-sm" style="margin-top:4px">' + U.esc(r.name) + ' · 已扣除 ' + r.points + ' 积分</div>' +
                    '<div class="code-box"><div class="code-val">' + r.code + '</div>' +
                    '<div class="code-hint">请到 ' + U.esc(r.pickup) + ' 出示此码领取</div></div>' +
                    '<div class="t-xs" style="margin-top:2px">兑换码已发送到「我的消息」，请勿泄露给他人</div>' +
                    '</div>',
                actions: [
                    {
                        label: '查看兑换记录',
                        primary: true,
                        onClick: function () {
                            XH.go('records', { tab: 'redemptions' });
                        },
                    },
                    { label: '继续逛逛' },
                ],
            });
        });
    }

    window.XHRedeem = redeemFlow;

    window.XHViews = window.XHViews || {};

    window.XHViews.reward = {
        tab: 'reward',
        title: '积分奖品仓库',

        render: function () {
            var data = XHApi.me();
            var list = XHApi.rewards(cat, sort);
            var cats = ['全部', '实物', '权益', '服务'];
            var sorts = [
                { k: 'hot', l: '推荐' },
                { k: 'points', l: '积分从低到高' },
                { k: 'stock', l: '库存充足' },
            ];

            return (
                '<div class="pg">' +
                '<div class="page-head" style="padding-bottom:8px">' +
                '<div class="between"><div><div class="eyebrow">REWARD STORE</div><h2>积分奖品仓库</h2></div>' +
                '<div class="bell" style="background:rgba(109,74,255,.08);border-color:rgba(109,74,255,.12)" data-go="records">' + U.icon('gift', 'brand') + '</div>' +
                '</div></div>' +
                '<div class="rw-hero">' +
                '<img class="wm" src="assets/ui/gift-w.png" alt="">' +
                '<div class="rule" id="rule-btn">积分规则</div>' +
                '<div class="label">我的可用积分</div>' +
                '<div class="val num">' + U.fmtNum(data.user.available) + '<small>分</small></div>' +
                '<div class="sub">' + U.icon('clock', 'w', 'ico-xs') + '本年度已累计 <b>' + U.fmtNum(data.user.year) + '</b> 分 · 已兑换 <b>' + data.records.redemptions.length + '</b> 次</div>' +
                '</div>' +
                '<div class="cats" style="padding-top:14px">' +
                cats.map(function (c) {
                    return '<div class="cat ' + (cat === c ? 'on' : '') + '" data-cat="' + c + '">' + c + '</div>';
                }).join('') +
                '<div style="flex:1"></div>' +
                '</div>' +
                '<div class="cats" style="padding-top:0;padding-bottom:8px">' +
                sorts.map(function (s) {
                    return '<div class="cat ' + (sort === s.k ? 'on' : '') + '" data-sort="' + s.k + '" style="height:26px;font-size:11px;padding:0 11px">' + s.l + '</div>';
                }).join('') +
                '</div>' +
                '<div class="rw-grid">' + list.map(card).join('') + '</div>' +
                '<div class="foot-note" style="padding-top:0">奖品由企业管理员维护 · 库存实时同步</div>' +
                '</div>'
            );
        },

        mount: function (root) {
            Array.prototype.forEach.call(root.querySelectorAll('[data-cat]'), function (el) {
                el.addEventListener('click', function () {
                    cat = el.dataset.cat;
                    U.haptic();
                    XH.rerenderTop();
                });
            });
            Array.prototype.forEach.call(root.querySelectorAll('[data-sort]'), function (el) {
                el.addEventListener('click', function () {
                    sort = el.dataset.sort;
                    U.haptic();
                    XH.rerenderTop();
                });
            });
            Array.prototype.forEach.call(root.querySelectorAll('[data-redeem]'), function (el) {
                el.addEventListener('click', function (e) {
                    e.stopPropagation();
                    redeemFlow(el.dataset.redeem);
                });
            });
            var rule = root.querySelector('#rule-btn');
            if (rule) {
                rule.addEventListener('click', function (e) {
                    e.stopPropagation();
                    U.sheet({
                        title: '积分规则',
                        sub: '积分是公司对你每一次参与的记录，不清零、不作废。',
                        body:
                            '<div style="margin-top:12px">' +
                            '<div class="listrow" style="display:flex;padding:10px 0;border-bottom:1px solid var(--line)"><div class="tile sm g1" style="margin-right:10px"><img src="assets/ui/calendar-w.png"></div><div class="flex1"><div style="font-size:13px;font-weight:600">报名活动获得</div><div class="t-xs">按活动标注积分发放，报名成功即到账</div></div></div>' +
                            '<div class="listrow" style="display:flex;padding:10px 0;border-bottom:1px solid var(--line)"><div class="tile sm g7" style="margin-right:10px"><img src="assets/ui/star-w.png"></div><div class="flex1"><div style="font-size:13px;font-weight:600">管理员发放</div><div class="t-xs">季度之星、专项奖励、临时表彰</div></div></div>' +
                            '<div class="listrow" style="display:flex;padding:10px 0"><div class="tile sm g4" style="margin-right:10px"><img src="assets/ui/chart-w.png"></div><div class="flex1"><div style="font-size:13px;font-weight:600">年度换算成长里程</div><div class="t-xs">每 10 积分 = 1 公里，用于年终大会颁奖</div></div></div>' +
                            '</div>',
                        actions: [{ label: '知道了', primary: true }],
                    });
                });
            }
        },
    };
})();
