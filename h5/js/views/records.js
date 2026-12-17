(function () {
    var U = window.XHUI;
    var tab = 'logs';

    function logItem(l) {
        var plus = l.delta > 0;
        return (
            '<div class="log-item">' +
            '<div class="tile sm ' + (plus ? 'g4' : 'g2') + '"><img src="assets/ui/' + (plus ? 'sparkle' : 'giftCard') + '-w.png" alt=""></div>' +
            '<div class="log-main"><div class="log-reason">' + U.esc(l.reason) + '</div><div class="log-time">' + U.rel(l.time) + '</div></div>' +
            '<div><div class="log-delta ' + (plus ? 'plus' : 'minus') + '">' + (plus ? '+' : '') + l.delta + '</div>' +
            '<div class="log-balance">余额 ' + U.fmtNum(l.balance) + '</div></div>' +
            '</div>'
        );
    }

    function redeemCard(r) {
        return (
            '<div class="redeem-card">' +
            '<div class="redeem-top">' +
            '<div class="tile ' + r.grad + '"><img src="assets/ui/gift-w.png" alt=""></div>' +
            '<div class="flex1"><div style="font-size:14px;font-weight:650">' + U.esc(r.name) + '</div>' +
            '<div class="t-xs" style="margin-top:3px">' + U.date(r.time) + ' · 消耗 ' + r.points + ' 积分</div></div>' +
            '<span class="status-pill ' + r.status + '">' + r.statusText + '</span>' +
            '</div>' +
            (r.status === 'pending'
                ? '<div class="redeem-code"><div class="v">' + r.code + '</div>' +
                  '<div class="h"><span>有效期至 ' + U.date(r.expire) + ' · ' + U.esc(r.pickup) + '</span>' +
                  '<button class="copy-btn" data-copy="' + r.code + '">复制</button></div></div>'
                : '<div class="t-xs" style="margin-top:10px">已于 ' + U.date(r.usedAt || r.time) + ' 在' + U.esc(r.pickup) + '完成领取</div>') +
            '</div>'
        );
    }

    window.XHViews = window.XHViews || {};

    window.XHViews.records = {
        title: '积分与兑换',

        render: function (params) {
            tab = (params && params.tab) || 'logs';
            var d = XHApi.records();
            var me = XHApi.me().user;
            var entries = XHApi.raw().participation || [];
            var trail = '<section aria-label="事件账单" class="card" style="margin:0 16px 16px;padding:16px;color:#252145"><strong>事件账单 · 本机模拟</strong><p style="font-size:12px;margin:6px 0">从新版报名或兑换开始记录，最近事件在上。</p>' +
              entries.map(function(e){
                return '<div style="display:flex;align-items:center;gap:8px;border-top:1px solid #e0dded;padding:12px 0;font-size:13px"><div style="flex:1"><strong style="color:#4c34ac">'+U.esc(e.kind)+'</strong> · '+U.esc(e.title)+'<br><small>'+U.esc(new Date(e.time).toLocaleString())+'</small></div><div style="text-align:right"><b>'+(e.delta>0?'+':'')+e.delta+'</b><br>余额 '+e.balance+'</div></div>';
              }).join('') + (entries.length?'':'<p>在活动大厅报名后，回到详情模拟出席。</p>')+'</section>';
            var list = tab === 'logs' ? d.logs : d.redemptions;

            return (
                '<div class="pg">' +
                '<div class="navbar solid"><div class="back" data-back><i></i></div><div class="nav-title">积分与兑换</div></div>' +
                '<div class="card" style="margin:4px 16px 12px;background:linear-gradient(128deg,#5b39f0,#8b5cf6 58%,#f472b6 135%);color:#fff;box-shadow:0 12px 30px rgba(91,57,240,.24)">' +
                '<div class="between"><div><div style="color:rgba(255,255,255,.72);font-size:10.5px">当前可用积分</div>' +
                '<div class="num" style="font-size:30px;font-weight:700;letter-spacing:-.8px;margin-top:2px">' + U.fmtNum(me.available) + '</div></div>' +
                '<div style="text-align:right;font-size:10.5px;color:rgba(255,255,255,.7)">累计获得<br><b style="font-size:15px;color:#fff">' + U.fmtNum(me.history) + '</b></div></div>' +
                '<div class="row" style="margin-top:14px;gap:18px;font-size:10.5px;color:rgba(255,255,255,.72)">' +
                '<span>累计支出 <b style="color:#fff">' + U.fmtNum(me.history - me.available) + '</b></span>' +
                '<span>年度累计 <b style="color:#fff">' + U.fmtNum(me.year) + '</b></span>' +
                '</div>' +
                '</div>' +
                (tab==='logs'?trail:'') + '<div class="rec-tabs">' +
                '<div class="seg-item ' + (tab === 'logs' ? 'on' : '') + '" data-tab="logs">积分明细 ' + d.logs.length + '</div>' +
                '<div class="seg-item ' + (tab === 'redemptions' ? 'on' : '') + '" data-tab="redemptions">兑换记录 ' + d.redemptions.length + '</div>' +
                '</div>' +
                (tab === 'logs'
                    ? '<div class="card" style="margin:0 16px;padding:2px 16px">' +
                      (d.logs.length ? d.logs.map(logItem).join('') : U.empty('还没有积分记录')) +
                      '</div>'
                    : '<div style="padding:0 16px">' +
                      (d.redemptions.length ? d.redemptions.map(redeemCard).join('') : U.empty('还没有兑换记录，去奖品仓库看看')) +
                      '</div>') +
                '<div class="foot-note">积分不清零 · 年度积分每年 12.31 换算为成长里程</div>' +
                '</div>'
            );
        },

        mount: function (root) {
            Array.prototype.forEach.call(root.querySelectorAll('[data-tab]'), function (el) {
                el.addEventListener('click', function () {
                    U.haptic();
                    // 页签写进 URL，刷新/返回后仍停在同一页签
                    history.replaceState(null, '', '#/records?tab=' + el.dataset.tab);
                    XH.rerenderTop();
                });
            });
            Array.prototype.forEach.call(root.querySelectorAll('[data-copy]'), function (el) {
                el.addEventListener('click', function () {
                    U.copy(el.dataset.copy);
                });
            });
        },
    };
})();
