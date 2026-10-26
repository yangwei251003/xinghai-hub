const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        tab: 'logs',
        me: {},
        logs: [],
        redemptions: [],
        spent: 0,
    },

    onLoad() {
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
        this.load();
    },

    onShow() {
        this.load();
    },

    load() {
        Promise.all([api.me(), api.records()]).then(([meRes, d]) => {
            this.setData({
                me: meRes.user,
                logs: d.logs.map((l) => Object.assign({}, l, { plus: l.delta > 0 })),
                redemptions: d.redemptions,
                spent: meRes.user.history - meRes.user.available,
            });
        });
    },

    switchTab(e) {
        util.vibrate();
        this.setData({ tab: e.currentTarget.dataset.tab });
    },

    copyCode(e) {
        wx.setClipboardData({
            data: e.currentTarget.dataset.code,
            success: () => util.toast('已复制兑换码'),
        });
    },
});
