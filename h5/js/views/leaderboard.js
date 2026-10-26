(function () {
    var U = window.XHUI;
    var scope = 'quarter';

    function podiumItem(b, pos) {
        return (
            '<div class="podium-item p' + b.rank + '" data-go="user" data-id="' + b.id + '">' +
            (b.rank === 1 ? '<div class="podium-crown">👑</div>' : '') +
            U.avatar({ avatarText: b.avatarText, avatarGrad: b.avatarGrad, name: b.name }, '') +
            '<div class="podium-name">' + U.esc(b.name) + '</div>' +
            '<div class="podium-pts">' + U.fmtNum(b.points) + '</div>' +
            '<div class="podium-base">NO.' + b.rank + '</div>' +
            '</div>'
        );
    }

    window.XHViews = window.XHViews || {};

    window.XHViews.leaderboard = {
        title: '积分排行榜',

        render: function () {
            var d = XHApi.leaderboard(scope);
            var top = d.list.slice(0, 3);
            var rest = d.list.slice(3);
            var order = top.length >= 3 ? [top[1], top[0], top[2]] : top;

            return (
                '<div class="pg">' +
                '<div class="navbar solid"><div class="back" data-back><i></i></div><div class="nav-title">积分排行榜</div>' +
                '<div class="nav-right" data-go="records">积分明细</div></div>' +

                '<div class="seg" style="margin:2px 16px 0">' +
                '<div class="seg-item ' + (scope === 'quarter' ? 'on' : '') + '" data-scope="quarter">本季度</div>' +
                '<div class="seg-item ' + (scope === 'month' ? 'on' : '') + '" data-scope="month">本月</div>' +
                '</div>' +

                '<div class="my-rank">' +
                '<span class="rank-num ' + (d.mine.rank <= 3 ? 'r' + d.mine.rank : '') + '">' + d.mine.rank + '</span>' +
                U.avatar({ avatarText: d.mine.avatarText, avatarGrad: d.mine.avatarGrad, name: d.mine.name }, 'sm') +
                '<div class="flex1"><div class="board-name">我的' + d.scopeLabel + '排名</div>' +
                '<div class="board-dept">' + (d.inTop ? '已进入前 30%，继续冲榜' : '距离前 30% 还差一点') + '</div></div>' +
                '<div style="text-align:right"><div class="board-pts">' + U.fmtNum(d.mine.points) + '</div>' +
                '<div class="t-xs">共 ' + d.total + ' 人参与</div></div>' +
                '</div>' +

                '<div class="podium">' + order.map(function (b) { return podiumItem(b); }).join('') + '</div>' +

                '<div class="card" style="margin:8px 16px 0;padding:4px 16px 12px">' +
                rest
                    .map(function (b) {
                        return (
                            '<div class="board-row" data-go="user" data-id="' + b.id + '">' +
                            '<span class="rank-num">' + b.rank + '</span>' +
                            U.avatar({ avatarText: b.avatarText, avatarGrad: b.avatarGrad, name: b.name }, 'xs') +
                            '<div class="flex1"><div class="board-name">' + U.esc(b.name) + '</div>' +
                            '<div class="board-dept">' + U.esc(b.dept) + ' · ' + U.esc(b.title) + '</div></div>' +
                            '<div class="board-pts">' + U.fmtNum(b.points) + '</div>' +
                            '</div>'
                        );
                    })
                    .join('') +
                '</div>' +

                '<div class="card-flat" style="margin:12px 16px;padding:12px 14px">' +
                '<div class="row gap6" style="font-size:12px;font-weight:600;margin-bottom:5px">' + U.icon('shield', 'brand', 'ico-xs') + '关于榜单</div>' +
                '<div class="t-xs" style="line-height:1.8">仅展示公司' + d.scopeLabel + '积分排名前 ' + d.percent + '%（共 ' + d.cutoff + ' 人）。' +
                d.scopeHint + '；榜单只展示排名积分，不展示任何人的可用积分余额。</div>' +
                '</div>' +
                '<div class="foot-note">' + d.scopeLabel + '统计口径：' + (scope === 'month' ? '自然月' : '自然季度') + '内新增积分</div>' +
                '</div>'
            );
        },

        mount: function (root) {
            Array.prototype.forEach.call(root.querySelectorAll('[data-scope]'), function (el) {
                el.addEventListener('click', function () {
                    scope = el.dataset.scope;
                    U.haptic();
                    XH.rerenderTop();
                });
            });
        },
    };
})();
