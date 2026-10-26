(function () {
    var U = window.XHUI;

    function tool(icon, grad, name, hint, route, badge) {
        return (
            '<div class="wb-tool" data-go="' + route + '">' +
            '<div class="tile ' + grad + '"><img src="assets/ui/' + icon + '-w.png" alt=""></div>' +
            '<div class="n">' + name + '</div>' +
            '<div class="h">' + hint + '</div>' +
            (badge ? '<span class="badge">' + badge + '</span>' : '') +
            '</div>'
        );
    }

    window.XHViews = window.XHViews || {};

    window.XHViews.workbench = {
        tab: 'workbench',
        title: '个人工作台',

        render: function () {
            var d = XHApi.wb();
            var m = XHApi.motivation();
            var c = d.counts;

            var maxWeek = Math.max.apply(
                null,
                d.week.map(function (w) {
                    return w.count + w.done;
                }).concat([1])
            );

            return (
                '<div class="pg">' +
                '<div class="wb-hero">' +
                '<div class="blob b1"></div><div class="blob b2"></div>' +
                '<div class="wb-top">' +
                '<div>' +
                '<div class="wb-date">' + d.todayText + '</div>' +
                '<div class="wb-hi">' + d.greeting + '，' + U.esc(XHApi.me().user.name) + '</div>' +
                '</div>' +
                '<div class="wb-avatar">' + U.esc(XHApi.me().user.avatarText) + '</div>' +
                '</div>' +
                '<div class="wb-quote">' +
                '<div class="mark">“</div>' +
                '<div class="text" id="quote-text">' + U.esc(m.quote.text) + '</div>' +
                '<div class="foot"><span class="from" id="quote-from">' + U.esc(m.quote.from) + '</span>' +
                '<span class="next" id="quote-next">换一句</span></div>' +
                '</div>' +
                '</div>' +

                '<div class="wb-overview">' +
                '<div class="wb-ov" data-go="calendar"><div class="v">' + c.scheduleLeft + '<small>项</small></div><div class="l">今日待办日程</div></div>' +
                '<div class="wb-ov" data-go="tasks"><div class="v">' + c.doing + '<small>个</small></div><div class="l">进行中任务</div></div>' +
                '<div class="wb-ov" data-go="todos"><div class="v">' + c.todo + '<small>项</small></div><div class="l">待办事项</div></div>' +
                '<div class="wb-ov" data-go="focus"><div class="v">' + c.focusMinutes + '<small>分</small></div><div class="l">今日专注</div></div>' +
                '</div>' +

                (d.next
                    ? '<div class="wb-next" data-go="calendar">' +
                      '<div class="flex1"><div class="k">接下来</div><div class="t">' + U.esc(d.next.title) + '</div></div>' +
                      '<div class="time">' + d.next.start + '</div>' +
                      '<div class="task-next"><i></i></div>' +
                      '</div>'
                    : '') +

                '<div class="me-sec"><div class="t">我的工具</div><div class="more" data-go="calendar">全部日程 →</div></div>' +
                '<div class="wb-tools">' +
                tool('calendar', 'g1', '日程表', c.schedule + ' 项今日', 'calendar') +
                tool('trophy', 'g6', '目标制定', c.goalDoing + ' 个进行中', 'goals') +
                tool('chart', 'g5', '任务管理', c.doing + ' 个进行中', 'tasks') +
                tool('check', 'g4', '待办事项', c.todo + ' 项待完成', 'todos', c.todo) +
                tool('doc', 'g7', '收藏夹', c.favorites + ' 条收藏', 'favorites') +
                tool('clock', 'g2', '番茄钟', '今日 ' + c.focusMinutes + ' 分钟', 'focus') +
                '</div>' +

                '<div class="me-sec"><div class="t">本周节奏</div><div class="more">日程 + 完成任务</div></div>' +
                '<div class="wb-week">' +
                d.week
                    .map(function (w) {
                        var h = Math.max(4, Math.round(((w.count + w.done) / maxWeek) * 46));
                        var isToday = w.date === d.today;
                        return (
                            '<div class="wb-day ' + (isToday ? 'today' : '') + '">' +
                            '<div class="wb-bar"><i style="height:' + h + 'px"></i></div>' +
                            '<div class="k">' + w.label + '</div>' +
                            '</div>'
                        );
                    })
                    .join('') +
                '</div>' +

                '<div class="me-sec"><div class="t">星海 · 关怀</div><div class="more">不定期更新</div></div>' +
                '<div class="care-scroll">' +
                m.care
                    .map(function (care) {
                        return (
                            '<div class="care-card ' + care.grad + '">' +
                            '<img class="wm" src="assets/ui/' + care.icon + '-w.png" alt="">' +
                            '<div class="ct">' + U.esc(care.title) + '</div>' +
                            '<div class="cd">' + U.esc(care.desc) + '</div>' +
                            '</div>'
                        );
                    })
                    .join('') +
                '</div>' +

                '<div class="foot-note">工作台数据保存在本机 · 可在设置中重置</div>' +
                '</div>'
            );
        },

        mount: function (root) {
            var next = root.querySelector('#quote-next');
            if (!next) return;
            next.addEventListener('click', function (e) {
                e.stopPropagation();
                var m = XHApi.nextQuote();
                U.haptic();
                var text = root.querySelector('#quote-text');
                var from = root.querySelector('#quote-from');
                text.style.opacity = '0';
                setTimeout(function () {
                    text.textContent = m.quote.text;
                    from.textContent = m.quote.from;
                    text.style.transition = 'opacity .24s';
                    text.style.opacity = '1';
                }, 120);
            });
        },
    };
})();
