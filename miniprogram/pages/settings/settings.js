const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        me: {},
        isAdmin: false,
        users: [],
        honorCount: 0,
    },

    onLoad() {
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
    },

    onShow() {
        this.load();
    },

    load() {
        const snap = api.snapshot();
        api.me().then((d) => {
            this.setData({
                me: d.user,
                isAdmin: d.isAdmin,
                users: snap.users.filter((u) => u.id === 'u_lin' || u.id === 'u_sun'),
                honorCount: d.profile.honors.length,
            });
        });
    },

    switchUser(e) {
        const id = e.currentTarget.dataset.id;
        api.switchUser(id).then(() => {
            util.vibrate();
            util.toast('已切换演示身份');
            this.load();
        });
    },

    goAdmin() {
        if (!this.data.isAdmin) return util.toast('请先切换为管理员身份');
        util.go('/pages/admin/admin');
    },

    goHonors() {
        util.go('/pages/honors/honors');
    },

    goSupport() {
        util.go('/pages/support/support');
    },

    reset() {
        util.confirm({
            title: '重置演示数据？',
            content: '所有报名、兑换、通知与个人资料都会恢复到初始状态。',
            confirmText: '重置',
        }).then((ok) => {
            if (!ok) return;
            api.resetDemo().then(() => {
                util.toast('已恢复初始数据');
                this.load();
            });
        });
    },
});
