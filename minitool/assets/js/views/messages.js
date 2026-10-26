(function () {
    var U = window.XHUI;

    var TARGET = {
        article: 'article',
        activity: 'activity',
        records: 'records',
        leaderboard: 'leaderboard',
        support: 'support',
    };

    window.XHViews = window.XHViews || {};

    window.XHViews.messages = {
        title: '我的消息',

        render: function () {
            var d = XHApi.messages();

            return (
                '<div class="pg">' +
                '<div class="navbar solid"><div class="back" data-back><i></i></div><div class="nav-title">我的消息</div>' +
                (d.unread ? '<div class="nav-right" id="read-all">全部已读</div>' : '<div class="nav-right" style="color:var(--ink-3)">无未读</div>') +
                '</div>' +
                '<div class="card" style="margin:0 16px;padding:2px 16px">' +
                (d.list.length
                    ? d.list
                          .map(function (m) {
                              return (
                                  '<div class="msg-item" data-msg="' + m.id + '" data-page="' + (m.link ? m.link.page : '') + '" data-id="' + (m.link ? m.link.id : '') + '">' +
                                  '<div class="tile sm ' + m.grad + '"><img src="assets/ui/' + m.icon + '-w.png" alt=""></div>' +
                                  '<div class="msg-main">' +
                                  '<div class="msg-title">' + (m.read ? '' : '<span class="msg-dot"></span>') + U.esc(m.title) + '</div>' +
                                  '<div class="msg-body ell-2">' + U.esc(m.body) + '</div>' +
                                  '</div>' +
                                  '<div class="msg-time">' + U.rel(m.time) + '</div>' +
                                  '</div>'
                              );
                          })
                          .join('')
                    : U.empty('暂时没有新消息')) +
                '</div>' +
                '<div class="card-flat" style="margin:12px 16px">' +
                '<div class="row gap6" style="font-size:12px;font-weight:600;margin-bottom:5px">' + U.icon('bell', 'brand', 'ico-xs') + '消息类型说明</div>' +
                '<div class="t-xs" style="line-height:1.9">' +
                '· 管理员消息：公告、积分发放、活动通知<br>' +
                '· 交流区回复：有人评论或回复了你的动态<br>' +
                '· 前台提醒：兑换码生成与核销结果<br>' +
                '· 系统消息：积分规则、年度结算等' +
                '</div></div>' +
                '</div>'
            );
        },

        mount: function (root) {
            var all = root.querySelector('#read-all');
            if (all) {
                all.addEventListener('click', function () {
                    XHApi.readAll();
                    U.toast('已全部标记为已读');
                    XH.refresh();
                    XH.reloadTabs();
                });
            }

            Array.prototype.forEach.call(root.querySelectorAll('[data-msg]'), function (el) {
                el.addEventListener('click', function () {
                    XHApi.readMessage(el.dataset.msg);
                    var page = TARGET[el.dataset.page];
                    if (page) XH.go(page, { id: el.dataset.id });
                    else {
                        XH.refresh();
                        XH.reloadTabs();
                    }
                });
            });
        },
    };
})();
