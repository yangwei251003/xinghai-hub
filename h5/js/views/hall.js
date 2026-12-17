(function () {
    var U = window.XHUI;
    var cat = '全部';
    var onlyMine = false;
    var marqueeTimer = null;
    var hotTimer = null;
    var cultureTimer = null;

    function greeting() {
        var h = new Date().getHours();
        return h < 6 ? '夜深了' : h < 11 ? '早上好' : h < 14 ? '中午好' : h < 18 ? '下午好' : '晚上好';
    }

    function statCard(label, value, sub, route) {
        return (
            '<div class="hs" data-go="' + route + '">' +
            '<div class="hs-num num">' + value + (sub ? '<small>' + sub + '</small>' : '') + '</div>' +
            '<div class="hs-label">' + label + '</div>' +
            '</div>'
        );
    }

    function activityCard(a, i) {
        return (
            '<div class="act" data-go="activity" data-id="' + a.id + '" style="animation-delay:' + Math.min(i * 40, 240) + 'ms">' +
            '<div class="act-cover ' + a.grad + '">' +
            '<div class="act-tex"></div>' +
            '<img class="act-icon" src="assets/ui/' + a.icon + '-w.png" alt="">' +
            '<div class="act-cover-top">' +
            '<span class="tag tag-solid">' + (a.status === 'open' ? '<i class="live-dot"></i>报名中' : U.esc(a.statusLabel)) + '</span>' +
            '<span class="act-pts">+' + a.points + '<small> 积分</small></span>' +
            '</div>' +
            '<div class="act-date">' + a.dateText + '</div>' +
            '</div>' +
            '<div class="act-body">' +
            '<div class="act-title ell-2">' + U.esc(a.title) + '</div>' +
            '<div class="act-meta">' + U.icon('pin', 'soft', 'ico-xs') + '<span class="ell">' + U.esc(a.place) + '</span></div>' +
            '<div class="act-foot">' +
            '<div class="act-bar">' +
            '<div class="bar"><div class="bar-in" style="width:' + a.percent + '%"></div></div>' +
            '<span class="act-bar-t">' + a.joined + '/' + a.capacity + ' 人已报名</span>' +
            '</div>' +
            '<div class="act-btn ' + (a.joinedByMe ? 'done' : '') + '">' + (a.status === 'open' ? '报名' : U.esc(a.statusLabel)) + '</div>' +
            '</div>' +
            '</div>' +
            '</div>'
        );
    }

    window.XHViews = window.XHViews || {};

    window.XHViews.hall = {
        tab: 'hall',

        render: function () {
            var d = XHApi.hall();
            var list = d.list.filter(function (a) {
                return (cat === '全部' || a.cat === cat) && (!onlyMine || a.joinedByMe);
            });

            var cats = ['全部', '培训', '团建', '公益', '竞赛', '福利'];

            var ann = d.announcements.length
                ? '<div class="ann" data-go="article" data-id="' + d.announcements[0].id + '">' +
                  '<div class="ann-badge">' + U.icon('bell', 'brand', 'ico-xs') + '公告</div>' +
                  '<div class="ann-swiper"><div class="ann-track">' +
                  d.announcements
                      .map(function (n) {
                          return '<div class="ann-item">' + U.esc(n.title) + '</div>';
                      })
                      .join('') +
                  '</div></div>' +
                  '<div class="ann-more">' + U.icon('arrow', 'soft', 'ico-xs') + '</div>' +
                  '</div>'
                : '';

            var mini=document.body.hasAttribute('data-compact');
            var next=XHApi.raw().activities.filter(function(a){return a.startTs>Date.now()&&(a.joinedByMe||XHApi.activity(a.id).status==='open');}).sort(function(a,b){return a.startTs-b.startTs;})[0];
            var pending=XHApi.raw().activities.filter(function(a){return a.webAttendance==='pending';})[0];
            var mot = XHApi.motivation();

            var hot = d.hot.length
                ? '<div class="sec"><div class="sec-t">热门活动</div><div class="sec-more">自动轮播 · 左右滑动</div></div>' +
                  '<div class="hot" id="hot">' +
                  '<div class="hot-track" id="hot-track">' +
                  d.hot
                      .map(function (a) {
                          return (
                              '<div class="hot-card ' + a.grad + '" data-go="activity" data-id="' + a.id + '">' +
                              '<div class="hot-tex"></div>' +
                              '<img class="hot-icon" src="assets/ui/' + a.icon + '-w.png" alt="">' +
                              '<div class="hot-top"><span class="tag tag-solid">' + a.cat + '</span><span class="hot-points">+' + a.points + ' 积分</span></div>' +
                              '<div class="hot-body">' +
                              '<div class="hot-title">' + U.esc(a.title) + '</div>' +
                              '<div class="hot-sub ell">' + U.esc(a.subtitle) + '</div>' +
                              '<div class="hot-meta">' + U.icon('calendar', 'w', 'ico-xs') + '<span>' + a.dateText + '</span><i class="dot-sep"></i><span>已报 ' + a.joined + '/' + a.capacity + '</span></div>' +
                              '</div>' +
                              '</div>'
                          );
                      })
                      .join('') +
                  '</div>' +
                  '</div>' +
                  '<div class="hot-dots" id="hot-dots">' +
                  d.hot
                      .map(function (_, i) {
                          return '<i class="' + (i === 0 ? 'on' : '') + '"></i>';
                      })
                      .join('') +
                  '</div>'
                : '';

            var culture =
                '<div class="culture" id="culture">' +
                '<div class="mark">星</div>' +
                '<div class="flex1"><div class="q" id="culture-q">' + U.esc(mot.quote.text) + '</div>' +
                '<div class="from" id="culture-from">' + U.esc(mot.quote.from) + '</div></div>' +
                '<div class="swap" id="culture-swap">换一句</div>' +
                '</div>';

            return (
                '<div class="pg">' +
                '<div class="hero">' +
                '<div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>' +
                '<div class="hero-top">' +
                '<div class="row gap8">' +
                '<div class="logo">' + U.esc(d.company.logoText) + '</div>' +
                '<div><div class="co">' + U.esc(d.company.name) + '</div><div class="co-sub">' + U.esc(d.company.sub) + ' · ' + d.company.quarter + '</div></div>' +
                '</div>' +
                '<div class="bell" data-go="messages">' + U.icon('bell', 'w') + (d.unread ? '<span class="dot"></span>' : '') + '</div>' +
                '</div>' +
                '<div class="greet"><div class="greet-hi">' + greeting() + '，' + U.esc(d.user.name) + '</div><div class="greet-sub">' + U.esc(d.company.slogan) + '</div></div>' +
                '<div class="hero-stats">' +
                statCard('可用积分', U.fmtNum(d.user.available), '', 'records') +
                '<div class="hs-line"></div>' +
                statCard('事件账单',(XHApi.raw().participation||[]).length,'','records') +
                '<div class="hs-line"></div>' +
                statCard('今日待办', XHApi.wb().counts.scheduleLeft, ' 项', 'calendar') +
                '</div>' +
                '</div>' +
                (pending?'<button class="btn btn-primary" style="width:90%;margin:12px 5%" data-go="activity" data-id="'+U.esc(pending.id)+'">待模拟出席 · '+U.esc(pending.title)+'</button>':'') +
                (mini?'<div class="card" style="margin:12px 16px;padding:16px"><strong>下一场活动</strong>'+(next?'<button class="btn btn-soft" style="width:100%;height:auto;padding:12px" data-go="activity" data-id="'+U.esc(next.id)+'">'+U.esc(next.start)+' · '+U.esc(next.title)+'</button>':'<p>暂无可参与的活动</p>')+'</div>':ann) +
                '<div class="cats">' +
                cats
                    .map(function (c) {
                        return '<div class="cat ' + (cat === c ? 'on' : '') + '" data-cat="' + c + '">' + c + '</div>';
                    })
                    .join('') +
                '<div class="cat ' + (onlyMine ? 'on' : '') + '" data-mine="1">' + U.icon(onlyMine ? 'check' : 'check', onlyMine ? 'w' : 'brand', 'ico-xs') + '我报名的</div>' +
                '</div>' +
                hot +
                culture +
                '<div class="sec"><div class="sec-t">' + (cat === '全部' ? '全部活动' : cat + '活动') + '</div><div class="sec-more">' + list.length + ' 个</div></div>' +
                '<div class="list">' +
                (list.length ? list.map(activityCard).join('') : U.empty('这个分类下暂时没有活动')) +
                '</div>' +
                '<div class="foot-note">' + U.esc(d.company.name) + ' · 员工成长中心　模板 v1.0</div>' +
                '</div>'
            );
        },

        mount: function (root) {
            clearInterval(marqueeTimer);
            var track = root.querySelector('.ann-track');
            if (track) {
                var items = track.children.length;
                if (items > 1) {
                    var i = 0;
                    var ann = root.querySelector('.ann');
                    marqueeTimer = setInterval(function () {
                        i = (i + 1) % items;
                        track.style.transform = 'translateY(-' + i * 46 + 'px)';
                        var ids = XHApi.hall().announcements;
                        if (ids[i]) ann.dataset.id = ids[i].id;
                    }, 3600);
                }
            }

            Array.prototype.forEach.call(root.querySelectorAll('[data-cat]'), function (el) {
                el.addEventListener('click', function () {
                    cat = el.dataset.cat;
                    U.haptic();
                    XH.refresh();
                });
            });

            var mine = root.querySelector('[data-mine]');
            if (mine) {
                mine.addEventListener('click', function () {
                    onlyMine = !onlyMine;
                    U.haptic();
                    XH.refresh();
                });
            }

            /* ---------- 热门活动轮播：自动播放 + 拖拽切换 ---------- */
            clearInterval(hotTimer);
            hotTimer = null;

            var hotEl = root.querySelector('#hot');
            var hotTrack = root.querySelector('#hot-track');
            var dots = root.querySelectorAll('#hot-dots i');

            if (hotEl && hotTrack && hotTrack.children.length > 1) {
                var index = 0;
                var step = 0;
                var startX = 0;
                var dx = 0;
                var dragging = false;
                var moved = false;

                var measure = function () {
                    var card = hotTrack.children[0];
                    step = card.offsetWidth + 12;
                };

                var apply = function (anim, offset) {
                    hotTrack.style.transition = anim ? 'transform .52s cubic-bezier(.22,1,.36,1)' : 'none';
                    hotTrack.style.transform = 'translateX(' + (-index * step + (offset || 0)) + 'px)';
                };

                var syncDots = function () {
                    Array.prototype.forEach.call(dots, function (d, i) {
                        d.classList.toggle('on', i === index);
                    });
                };

                var goTo = function (i, anim) {
                    var max = hotTrack.children.length - 1;
                    index = i < 0 ? max : i > max ? 0 : i;
                    dx = 0;
                    apply(anim !== false, 0);
                    syncDots();
                };

                var stopAuto = function () {
                    clearInterval(hotTimer);
                    hotTimer = null;
                };

                var startAuto = function () {
                    stopAuto();
                    hotTimer = setInterval(function () {
                        goTo(index + 1, true);
                    }, 4200);
                };

                measure();
                apply(false, 0);

                hotEl.addEventListener('pointerdown', function (e) {
                    if (e.pointerType === 'mouse' && e.button !== 0) return;
                    dragging = true;
                    moved = false;
                    startX = e.clientX;
                    dx = 0;
                    stopAuto();
                    apply(false, 0);
                });

                hotEl.addEventListener('pointermove', function (e) {
                    if (!dragging) return;
                    dx = e.clientX - startX;
                    if (Math.abs(dx) > 6) moved = true;
                    apply(false, dx);
                });

                var endDrag = function () {
                    if (!dragging) return;
                    dragging = false;
                    if (dx < -60) goTo(index + 1, true);
                    else if (dx > 60) goTo(index - 1, true);
                    else goTo(index, true);
                    startAuto();
                };

                hotEl.addEventListener('pointerup', endDrag);
                hotEl.addEventListener('pointercancel', endDrag);
                hotEl.addEventListener('pointerleave', function () {
                    if (dragging) endDrag();
                });

                // 拖拽结束后拦掉那一次 click，避免误跳转
                hotEl.addEventListener('click', function (e) {
                    if (moved) {
                        e.stopPropagation();
                        e.preventDefault();
                        moved = false;
                    }
                }, true);

                startAuto();

                root._hotResize = function () {
                    measure();
                    apply(false, 0);
                };
                window.addEventListener('resize', root._hotResize);
            }

            /* ---------- 每日一句轮换 ---------- */
            clearInterval(cultureTimer);
            var cq = root.querySelector('#culture-q');
            var cf = root.querySelector('#culture-from');
            var swap = root.querySelector('#culture-swap');

            var rotate = function () {
                if (!cq) return;
                cq.style.transition = 'opacity .26s ease';
                cf.style.transition = 'opacity .26s ease';
                cq.style.opacity = '0';
                cf.style.opacity = '0';
                setTimeout(function () {
                    var m = XHApi.nextQuote();
                    cq.textContent = m.quote.text;
                    cf.textContent = m.quote.from;
                    cq.style.opacity = '1';
                    cf.style.opacity = '1';
                }, 260);
            };

            if (swap) {
                swap.addEventListener('click', function (e) {
                    e.stopPropagation();
                    rotate();
                });
            }
            if (cq) cultureTimer = setInterval(rotate, 9000);
        },
    };
})();
