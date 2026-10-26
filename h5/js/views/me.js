(function () {
    var U = window.XHUI;

    function quick(icon, label, grad, route, badge, tab) {
        return (
            '<div class="quick" data-go="' + route + '"' + (tab ? ' data-tab="' + tab + '"' : '') + '>' +
            '<div class="tile sm ' + grad + '"><img src="assets/ui/' + icon + '-w.png" alt=""></div>' +
            '<span class="lb">' + label + '</span>' +
            (badge ? '<span class="n-badge">' + badge + '</span>' : '') +
            '</div>'
        );
    }

    window.XHViews = window.XHViews || {};

    window.XHViews.me = {
        tab: 'me',
        title: '我的工位',

        render: function () {
            var d = XHApi.me();
            var u = d.user;
            var g = d.growth;
            var t = d.tenure;
            var titles = d.profile.honors.filter(function (h) { return h.kind === 'title'; });
            var certs = d.profile.honors.filter(function (h) { return h.kind === 'cert'; });

            var daysLeft = (function () {
                var now = new Date();
                var end = new Date(now.getFullYear(), 11, 31);
                return Math.max(0, Math.ceil((end - now) / 86400000));
            })();

            var board = d.leaderboard.list.slice(0, 3);

            return (
                '<div class="pg">' +
                '<div class="me-hero">' +
                '<div class="blob b1"></div><div class="blob b2"></div>' +
                '<div class="me-top">' +
                U.avatar({ avatarText: u.avatarText, avatarGrad: u.avatarGrad, name: u.name }) +
                '<div class="flex1">' +
                '<div class="me-name">' + U.esc(u.name) + '</div>' +
                '<div class="me-sub">' + U.esc(u.dept) + ' · ' + U.esc(u.title) + '<span class="tenure-badge">' + t.badge + '</span></div>' +
                '</div>' +
                '<div class="me-icon-btn" data-go="settings">' + U.icon('settings', 'w') + '</div>' +
                '<div class="me-icon-btn" data-go="messages" style="margin-left:6px;position:relative">' + U.icon('bell', 'w') + '</div>' +
                '</div>' +
                '<div class="me-stats">' +
                '<div class="me-stat"><div class="v num">' + U.fmtNum(u.available) + '</div><div class="l">可用积分</div></div>' +
                '<div class="me-stat"><div class="v num">' + U.fmtNum(u.year) + '</div><div class="l">本年度累计</div></div>' +
                '<div class="me-stat"><div class="v num">' + U.fmtNum(u.history) + '</div><div class="l">历史总积分</div></div>' +
                '<div class="me-stat"><div class="v num">' + d.records.redemptions.length + '</div><div class="l">兑换次数</div></div>' +
                '</div>' +
                '</div>' +

                '<div class="growth-card">' +
                '<div class="growth-top">' +
                '<div><div class="growth-label">2026 年度成长里程</div><div class="growth-val num">' + g.km.toFixed(1) + '<small>km</small></div></div>' +
                '<div class="lvl-chip"><span class="lvl-dot">' + g.level.name.slice(1) + '</span>' + g.level.name + '</div>' +
                '</div>' +
                '<div class="growth-bar"><div class="bar"><div class="bar-in" style="width:' + g.progress + '%"></div></div></div>' +
                '<div class="growth-foot">' +
                '<span>' + (g.next ? '距离「' + g.next.name + '」还差 ' + g.remain + ' 公里' : '已达最高等级') + '</span>' +
                '<span>年度积分每年 12.31 刷新 · 还有 ' + daysLeft + ' 天</span>' +
                '</div>' +
                '</div>' +

                '<div class="quick-grid">' +
                quick('doc', '积分明细', 'g1', 'records') +
                quick('giftCard', '兑换记录', 'g4', 'records', d.badges.redemptions || '', 'redemptions') +
                quick('bell', '我的消息', 'g2', 'messages', d.unread || '') +
                quick('trophy', '排行榜', 'g7', 'leaderboard') +
                quick('medal', '我的称号', 'g6', 'honors') +
                quick('briefcase', '基本信息', 'g5', 'profileEdit') +
                quick('chat', '联系管理员', 'g8', 'support') +
                quick('settings', '设置', 'g3', 'settings') +
                '</div>' +

                '<div class="me-sec"><div class="t">公司积分排行榜</div><div class="more" data-go="leaderboard">本季度前 30% →</div></div>' +
                '<div class="board-preview">' +
                board
                    .map(function (b) {
                        return (
                            '<div class="board-row" data-go="user" data-id="' + b.id + '">' +
                            '<span class="rank-num ' + (b.rank <= 3 ? 'r' + b.rank : '') + '">' + b.rank + '</span>' +
                            U.avatar({ avatarText: b.avatarText, avatarGrad: b.avatarGrad, name: b.name }, 'sm') +
                            '<div class="flex1"><div class="board-name">' + U.esc(b.name) + (b.isMe ? ' · 我' : '') + '</div><div class="board-dept">' + U.esc(b.dept) + '</div></div>' +
                            '<div class="board-pts">' + U.fmtNum(b.points) + '</div>' +
                            '</div>'
                        );
                    })
                    .join('') +
                '<div class="board-row" style="border-top:1px dashed var(--line);padding:9px 0">' +
                '<span class="rank-num">' + d.leaderboard.mine.rank + '</span>' +
                U.avatar({ avatarText: u.avatarText, avatarGrad: u.avatarGrad, name: u.name }, 'sm') +
                '<div class="flex1"><div class="board-name">我的排名</div><div class="board-dept">' + (d.leaderboard.inTop ? '已进入前 30%' : '继续加油，进入前 30% 可上榜') + '</div></div>' +
                '<div class="board-pts">' + U.fmtNum(d.leaderboard.mine.points) + '</div>' +
                '</div>' +
                '</div>' +

                '<div class="me-sec"><div class="t">我的称号与证书</div><div class="more" data-go="honors">' + titles.length + ' 个称号 · ' + certs.length + ' 张证书 →</div></div>' +
                '<div class="honor-strip">' +
                (d.profile.honors.length
                    ? d.profile.honors
                          .slice(0, 4)
                          .map(function (h) {
                              return (
                                  '<div class="honor-mini ' + h.grad + '" data-go="honors">' +
                                  '<img class="wm" src="assets/ui/' + (h.kind === 'cert' ? 'medal' : 'trophy') + '-w.png" alt="">' +
                                  '<div class="kind">' + (h.kind === 'cert' ? '证书' : '称号') + ' · ' + U.esc(h.level) + '</div>' +
                                  '<div class="nm">' + U.esc(h.name) + '</div>' +
                                  '<div class="iss">' + U.esc(h.issuer) + '</div>' +
                                  '</div>'
                              );
                          })
                          .join('')
                    : '<div class="card-flat flex1" style="text-align:center;color:var(--ink-3);font-size:12px">还没有称号，参加活动就能获得</div>') +
                '</div>' +

                '<div class="me-sec"><div class="t">更多</div></div>' +
                '<div class="menu-list">' +
                '<div class="menu-item" data-go="profileEdit">' + U.icon('user', 'soft') + '<span class="lb">完善个人信息</span><span class="hint">' + (u.bio ? '已完善' : '待完善') + '</span><i class="chev"></i></div>' +
                '<div class="menu-item" data-go="user" data-id="' + u.id + '">' + U.icon('users', 'soft') + '<span class="lb">他人眼中的我</span><span class="hint">公开主页</span><i class="chev"></i></div>' +
                '<div class="menu-item" data-go="support">' + U.icon('shield', 'soft') + '<span class="lb">意见反馈与投诉</span><span class="hint">2 个工作日内回复</span><i class="chev"></i></div>' +
                '<div class="menu-item" data-go="settings">' + U.icon('settings', 'soft') + '<span class="lb">设置</span><i class="chev"></i></div>' +
                '</div>' +

                '<div class="foot-note">星海科技 · 员工成长中心<br>模板版本 v1.0 · 全部数据保存在本机，可在设置中重置</div>' +
                '</div>'
            );
        },

        mount: function () {},
    };
})();
