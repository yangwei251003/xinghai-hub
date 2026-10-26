const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        wb: null,
        mot: null,
        user: {},
        tools: [],
        week: [],
    },

    onLoad() {
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
        this.load();
    },

    onShow() {
        this.load();
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().setData({ selected: 3 });
        }
    },

    onPullDownRefresh() {
        this.load().then(() => wx.stopPullDownRefresh());
    },

    load() {
        return Promise.all([api.workbench(), api.motivation(), api.me()]).then(([wb, mot, meRes]) => {
            var maxWeek = Math.max.apply(
                null,
                wb.week.map(function (w) {
                    return w.count + w.done;
                }).concat([1])
            );

            var tools = [
                { icon: 'calendar', grad: 'g1', name: '日程表', hint: wb.counts.schedule + ' 项今日', url: '/pages/calendar/calendar' },
                { icon: 'trophy', grad: 'g6', name: '目标制定', hint: wb.counts.goalDoing + ' 个进行中', url: '/pages/goals/goals' },
                { icon: 'chart', grad: 'g5', name: '任务管理', hint: wb.counts.doing + ' 个进行中', url: '/pages/tasks/tasks' },
                { icon: 'check', grad: 'g4', name: '待办事项', hint: wb.counts.todo + ' 项待完成', url: '/pages/todos/todos', badge: wb.counts.todo },
                { icon: 'doc', grad: 'g7', name: '收藏夹', hint: wb.counts.favorites + ' 条收藏', url: '/pages/favorites/favorites' },
                { icon: 'clock', grad: 'g2', name: '番茄钟', hint: '今日 ' + wb.counts.focusMinutes + ' 分钟', url: '/pages/focus/focus' },
            ];

            this.setData({
                wb: wb,
                mot: mot,
                user: meRes.user,
                tools: tools,
                week: wb.week.map(function (w) {
                    return {
                        label: w.label,
                        today: w.date === wb.today,
                        h: Math.max(4, Math.round(((w.count + w.done) / maxWeek) * 92)),
                    };
                }),
            });
        });
    },

    go(e) {
        util.go(e.currentTarget.dataset.url);
    },

    nextQuote() {
        util.vibrate();
        api.nextQuote().then((m) => {
            this.setData({ mot: m });
        });
    },
});
