(function () {
    var U = window.XHUI;

    function navSolid(root) {
        var nav = root.querySelector('.float-nav');
        if (!nav) return;
        var onScroll = function () {
            nav.classList.toggle('solid', root.scrollTop > 92);
        };
        root.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    function prose(blocks) {
        return blocks
            .map(function (b) {
                if (b.type === 'h') return '<h3>' + U.esc(b.text) + '</h3>';
                if (b.type === 'quote') return '<div class="quote">' + U.esc(b.text) + '</div>';
                if (b.type === 'list') return '<ul>' + b.items.map(function (i) { return '<li>' + U.esc(i) + '</li>'; }).join('') + '</ul>';
                if (b.type === 'img')
                    return '<figure class="figure"><div class="ph ' + b.grad + '"><img class="ph-ico" src="assets/ui/camera-w.png" alt=""></div>' + (b.caption ? '<figcaption>' + U.esc(b.caption) + '</figcaption>' : '') + '</figure>';
                return '<p>' + U.esc(b.text) + '</p>';
            })
            .join('');
    }

    window.XHViews = window.XHViews || {};

    /* ==================== 活动详情 ==================== */
    window.XHViews.activity = {
        title: '活动详情',

        render: function (params) {
            var a = XHApi.activity(params.id);
            if (!a) return '<div class="pg">' + U.empty('活动不存在') + '</div>';
            var fill = Math.min(100, Math.round((a.joined / a.capacity) * 100));

            return (
                '<div class="pg">' +
                '<div class="ad-nav float-nav">' +
                '<div class="back" data-back><i></i></div><div style="flex:1"></div>' +
                '<div class="back" data-go="notice">' + U.icon('share', 'w') + '</div>' +
                '</div>' +
                '<div class="ad-hero under-nav ' + a.grad + '">' +
                '<img class="wm" src="assets/ui/' + a.icon + '-w.png" alt="">' +
                '<div class="ad-hero-text">' +
                '<span class="cat">' + a.cat + '</span>' +
                '<h3>' + U.esc(a.title) + '</h3>' +
                '<p>' + U.esc(a.subtitle) + '</p>' +
                '</div>' +
                '</div>' +

                '<div class="ad-body">' +
                '<div class="ad-info" style="margin-top:-18px;position:relative;z-index:2">' +
                '<div class="ad-info-row">' + U.icon('calendar', 'brand', 'ico') + '<span class="k">时间</span><span class="v">' + a.start + ' — ' + a.end + '</span></div>' +
                '<div class="ad-info-row">' + U.icon('pin', 'brand', 'ico') + '<span class="k">地点</span><span class="v">' + U.esc(a.place) + '</span><span class="extra">地图</span></div>' +
                '<div class="ad-info-row">' + U.icon('sparkle', 'brand', 'ico') + '<span class="k">积分</span><span class="v">模拟出席后得 +' + a.points + ' 积分</span></div>' +
                '<div class="ad-info-row">' + U.icon('users', 'brand', 'ico') + '<span class="k">名额</span><span class="v">' + a.joined + ' / ' + a.capacity + ' 人</span><span class="extra">' + (a.capacity - a.joined) + ' 个名额</span></div>' +
                '</div>' +

                '<div class="ad-sec"><div class="t">活动介绍</div><div class="ad-intro">' + U.esc(a.intro) + '</div></div>' +

                '<div class="ad-sec"><div class="t">活动日程</div><div class="timeline">' +
                a.agenda
                    .map(function (x) {
                        return '<div class="tl-item"><span class="tl-dot"></span><div><div class="tl-time">' + U.esc(x.time) + '</div><div class="tl-text">' + U.esc(x.text) + '</div></div></div>';
                    })
                    .join('') +
                '</div></div>' +

                '<div class="ad-sec"><div class="t">主办方</div>' +
                '<div class="host-row"><div class="tile g1"><img src="assets/ui/briefcase-w.png"></div>' +
                '<div class="flex1"><div style="font-size:13px;font-weight:600">' + U.esc(a.host) + '</div><div class="t-xs" style="margin-top:2px">如有疑问可在交流室 @ 主办方</div></div>' +
                '<span class="tag">已认证</span></div></div>' +

                '<div class="ad-sec"><div class="t">参与须知</div><div class="ad-intro" style="font-size:12.5px;color:var(--ink-2)">' +
                '<div style="display:flex;gap:8px;margin-bottom:6px">' + U.icon('check', 'brand', 'ico-xs') + '<span>本机演示不占用真实名额</span></div>' +
                '<div style="display:flex;gap:8px;margin-bottom:6px">' + U.icon('check', 'brand', 'ico-xs') + '<span>报名不加分，点模拟出席后一次到账</span></div>' +
                '<div style="display:flex;gap:8px">' + U.icon('check', 'brand', 'ico-xs') + '<span>无需定位，出席与积分仅用于流程演示</span></div>' +
                '</div></div>' +

                '<div class="ad-cta">' +
                '<div class="pts"><div class="v num">+' + a.points + '</div><div class="l">出席可得积分</div></div>' +
                (a.status !== 'open' && !a.joinedByMe
                    ? '<button class="btn btn-soft" style="flex:1" disabled>' + U.esc(a.statusLabel) + '</button>'
                    : a.webAttendance === 'pending'
                    ? '<button id="attend" class="btn btn-primary" style="flex:1">模拟出席</button>'
                    : a.webAttendance === 'done'
                    ? '<button data-go="records" class="btn btn-primary" style="flex:1">查看事件账单</button>'
                    : a.joinedByMe
                    ? '<button class="btn btn-soft" style="flex:1" disabled>已报名 · 历史记录</button>'
                    : '<button class="btn btn-primary" id="join-btn" style="flex:1">立即报名</button>') +
                '</div>' +
                '</div>' +
                '</div>'
            );
        },

        mount: function (root, params) {
            navSolid(root);
            var attend = root.querySelector('#attend');
            if(attend) attend.onclick=function(){
                attend.disabled=true;
                var r=XHApi.attend(params.id);
                U.toast(r.ok?'模拟出席 · +'+r.points+' 积分':r.msg);
                XH.refresh();
            };
            var btn = root.querySelector('#join-btn');
            if (!btn) return;
            btn.addEventListener('click', function () {
                var a = XHApi.activity(params.id);
                U.sheet({
                    title: '确认报名',
                    sub:
                        '<div style="margin-top:10px;font-size:13px;color:var(--ink)">' + U.esc(a.title) + '</div>' +
                        '<div class="t-sm" style="margin-top:4px">' + a.start + ' · ' + U.esc(a.place) + '</div>' +
                        '<div class="privacy-note" style="margin-top:12px">' + U.icon('sparkle', 'soft', 'ico-xs') +
                        '模拟出席后获得 <b style="color:var(--brand)">+' + a.points + '</b> 积分，报名后可直接演示。</div>',
                    actions: [
                        { label: '再看看' },
                        {
                            label: '确认报名',
                            primary: true,
                            onClick: function () {
                                U.closeSheet();
                                btn.textContent = '报名中…';
                                btn.disabled = true;
                                XHApi.joinActivity(params.id).then(function (res) {
                                    if (!res.ok) {
                                        U.toast(res.msg);
                                        btn.textContent = '立即报名';
                                        btn.disabled = false;
                                        return;
                                    }
                                    U.haptic();
                                    U.confetti();
                                    U.toast('报名成功，下一步模拟出席');
                                    XH.refresh();
                                });
                            },
                        },
                    ],
                });
            });
        },
    };

    /* ==================== 通知详情 ==================== */
    window.XHViews.article = {
        title: '通知详情',

        render: function (params) {
            var n = XHApi.notice(params.id);
            if (!n) return '<div class="pg">' + U.empty('内容不存在') + '</div>';

            var attach = n.attachments.length
                ? n.attachments
                      .map(function (f) {
                          return (
                              '<div class="attach-box"><span class="file-ext">' + U.esc(f.ext) + '</span>' +
                              '<div class="flex1"><div style="font-size:12.5px;font-weight:600">' + U.esc(f.name) + '</div>' +
                              '<div class="t-xs" style="margin-top:2px">' + U.esc(f.size) + ' · 点击预览</div></div>' +
                              U.icon('download', 'brand') + '</div>'
                          );
                      })
                      .join('')
                : '';

            var comments = n.comments.length
                ? n.comments
                      .map(function (c) {
                          return (
                              '<div class="comment-item">' +
                              U.avatar({ avatarText: c.user.avatarText, avatarGrad: c.user.avatarGrad, name: c.user.name }, 'sm') +
                              '<div class="comment-main">' +
                              '<div class="comment-name">' + U.esc(c.user.name) + (c.isMine ? '（我）' : '') + '<span style="color:var(--ink-3);font-weight:400;margin-left:6px">' + U.esc(c.user.dept) + '</span></div>' +
                              '<div class="comment-text">' + U.esc(c.text) + '</div>' +
                              '<div class="comment-foot"><span>' + U.rel(c.time) + '</span>' +
                              '<span class="comment-like ' + (c.liked ? 'on' : '') + '" data-clike="' + c.id + '">' + U.icon('heart', c.liked ? 'brand' : 'soft', 'ico-xs') + (c.likes || '点赞') + '</span>' +
                              '</div>' +
                              '</div>' +
                              '</div>'
                          );
                      })
                      .join('')
                : '<div class="t-sm" style="padding:14px 0 4px">还没有评论，来说第一句。</div>';

            return (
                '<div class="pg">' +
                '<div class="art-detail-nav float-nav">' +
                '<div class="back" data-back><i></i></div><div style="flex:1"></div>' +
                '<div class="back" data-go="messages">' + U.icon('bell', 'w') + '</div>' +
                '</div>' +
                '<div class="art-detail-cover under-nav ' + n.grad + '">' +
                '<img class="wm" src="assets/ui/' + (n.type === 'file' ? 'doc' : 'sparkle') + '-w.png" alt="">' +
                '</div>' +
                '<div class="art-detail-body">' +
                '<div class="art-detail-title">' + U.esc(n.title) + '</div>' +
                '<div class="art-detail-meta">' +
                U.avatar({ avatarText: n.author.avatarText, avatarGrad: n.author.avatarGrad, name: n.author.name }, 'xs') +
                '<span>' + U.esc(n.author.name) + ' · ' + U.esc(n.author.title) + '</span>' +
                '<span class="spacer"></span>' +
                '<span>' + U.rel(n.time) + '</span>' +
                '<span>' + n.views + ' 阅读</span>' +
                '</div>' +
                '<div class="prose">' + prose(n.body) + attach + '</div>' +
                '<div class="like-row">' +
                '<button class="like-btn ' + (n.liked ? 'on' : '') + '" id="like-btn">' + U.icon('heart', n.liked ? 'w' : 'brand', 'ico-sm') + '<span>' + (n.liked ? '已点赞' : '点赞') + ' ' + n.likes + '</span></button>' +
                '<button class="like-btn" id="share-btn">' + U.icon('share', 'brand', 'ico-sm') + '转发</button>' +
                '</div>' +
                '<div class="comment-head"><div class="t">评论 ' + n.comments.length + '</div><div class="t-xs">友善交流，实名可见</div></div>' +
                '<div>' + comments + '</div>' +
                '<div style="height:12px"></div>' +
                '</div>' +
                '<div class="comment-bar">' +
                '<input class="chat-input" id="comment-input" placeholder="写下你的想法…" maxlength="140">' +
                '<button class="send-btn" id="comment-send">' + U.icon('arrow', 'w', 'ico-sm') + '</button>' +
                '</div>' +
                '</div>'
            );
        },

        mount: function (root, params) {
            navSolid(root);

            var like = root.querySelector('#like-btn');
            if (like) {
                like.addEventListener('click', function () {
                    var r = XHApi.toggleLike(params.id);
                    if (r.ok) {
                        U.haptic();
                        XH.refresh();
                    }
                });
            }
            var share = root.querySelector('#share-btn');
            if (share) {
                share.addEventListener('click', function () {
                    U.toast('已生成转发卡片（模板演示）');
                });
            }

            Array.prototype.forEach.call(root.querySelectorAll('[data-clike]'), function (el) {
                el.addEventListener('click', function () {
                    XHApi.toggleCommentLike(params.id, el.dataset.clike);
                    U.haptic();
                    XH.refresh();
                });
            });

            var input = root.querySelector('#comment-input');
            var send = root.querySelector('#comment-send');
            function doSend() {
                var text = input.value.trim();
                if (!text) return U.toast('说点什么吧');
                input.value = '';
                XHApi.addComment(params.id, text).then(function (res) {
                    if (res.ok) {
                        U.haptic();
                        U.toast('评论已发布');
                        XH.refresh();
                    }
                });
            }
            send.addEventListener('click', doSend);
            input.addEventListener('keydown', function (e) {
                if (e.key === 'Enter') doSend();
            });
        },
    };

    /* ==================== 奖品详情 ==================== */
    window.XHViews.rewardDetail = {
        title: '奖品详情',

        render: function (params) {
            var r = XHApi.reward(params.id);
            if (!r) return '<div class="pg">' + U.empty('奖品不存在') + '</div>';
            var me = XHApi.me().user;

            return (
                '<div class="pg">' +
                '<div class="navbar solid"><div class="back" data-back><i></i></div><div class="nav-title">奖品详情</div></div>' +
                '<div style="margin:0 16px">' +
                '<div class="' + r.grad + '" style="position:relative;overflow:hidden;height:196px;border-radius:20px;display:flex;align-items:center;justify-content:center;box-shadow:0 14px 32px rgba(83,51,190,.2)">' +
                '<img src="assets/ui/' + r.icon + '-w.png" style="position:absolute;right:-24px;bottom:-30px;width:170px;height:170px;opacity:.14">' +
                '<img src="assets/ui/' + r.icon + '-w.png" style="width:76px;height:76px;filter:drop-shadow(0 10px 20px rgba(30,20,60,.2))">' +
                '<span class="tag tag-solid" style="position:absolute;top:14px;left:14px">' + r.cat + '</span>' +
                (r.hot ? '<span class="tag" style="position:absolute;top:14px;right:14px;background:rgba(255,255,255,.92);color:#d9761a">热门兑换</span>' : '') +
                '</div>' +
                '</div>' +

                '<div style="padding:18px 16px 0">' +
                '<div style="font-size:21px;font-weight:700;letter-spacing:-.4px;line-height:1.35">' + U.esc(r.name) + '</div>' +
                '<div class="between" style="margin-top:12px">' +
                '<div class="rw-pts num" style="font-size:26px">' + U.fmtNum(r.points) + '<small style="font-size:11px">积分</small></div>' +
                '<div class="t-sm">库存 <b style="color:' + (r.stock > 5 ? 'var(--ink)' : '#d9761a') + '">' + r.stock + '</b> / ' + r.total + ' 件</div>' +
                '</div>' +
                '<div class="bar" style="margin-top:10px"><div class="bar-in" style="width:' + r.percent + '%"></div></div>' +
                '<div class="t-xs" style="margin-top:5px">已兑换 ' + (r.total - r.stock) + ' 件 · 库存实时更新</div>' +
                '</div>' +

                '<div class="ad-sec"><div class="t">奖品说明</div><div class="ad-intro">' + U.esc(r.desc) + '</div></div>' +

                '<div class="ad-sec"><div class="t">兑换须知</div><div class="ad-intro" style="font-size:12.5px">' +
                r.rules.map(function (x) { return '<div style="display:flex;gap:8px;margin-bottom:6px">' + U.icon('check', 'brand', 'ico-xs') + '<span>' + U.esc(x) + '</span></div>'; }).join('') +
                '</div></div>' +

                '<div class="ad-sec"><div class="t">领取方式</div>' +
                '<div class="ad-info" style="margin:0">' +
                '<div class="ad-info-row"><span class="k">地点</span><span class="v">' + U.esc(r.pickup) + '</span></div>' +
                '<div class="ad-info-row"><span class="k">有效期</span><span class="v">兑换后 ' + U.esc(r.valid) + ' 内有效</span></div>' +
                '<div class="ad-info-row"><span class="k">凭证</span><span class="v">8 位兑换码，在「兑换记录」中查看</span></div>' +
                '</div></div>' +

                '<div class="ad-cta" style="margin-top:18px">' +
                '<div class="pts"><div class="v num">' + U.fmtNum(me.available) + '</div><div class="l">我的可用积分</div></div>' +
                '<button class="btn ' + (r.soldOut ? 'btn-soft' : 'btn-primary') + '" id="redeem-btn" style="flex:1" ' + (r.soldOut ? 'disabled' : '') + '>' +
                (r.soldOut ? '已兑完' : me.available < r.points ? '积分不足' : '立即兑换') +
                '</button></div>' +
                '</div>'
            );
        },

        mount: function (root, params) {
            var btn = root.querySelector('#redeem-btn');
            if (btn) {
                btn.addEventListener('click', function () {
                    window.XHRedeem(params.id);
                });
            }
        },
    };
})();
