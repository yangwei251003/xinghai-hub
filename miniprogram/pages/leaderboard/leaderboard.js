const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        scope: 'quarter',
        d: null,
        podium: [],
        rest: [],
    },

    onLoad() {
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
        this.load();
    },

    load() {
        api.leaderboard(this.data.scope).then((d) => {
            const top = d.list.slice(0, 3);
            const podium = top.length >= 3 ? [top[1], top[0], top[2]] : top;
            this.setData({ d, podium, rest: d.list.slice(3) });
        });
    },

    switchScope(e) {
        util.vibrate();
        this.setData({ scope: e.currentTarget.dataset.scope }, () => this.load());
    },

    goUser(e) {
        util.go('/pages/user-view/user-view?id=' + e.currentTarget.dataset.id);
    },

    goRecords() {
        util.go('/pages/records/records');
    },
});
