const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        me: {},
        profile: {},
        growth: { km: 0, level: {}, progress: 0, remain: 0, next: null },
        tenure: {},
        isAdmin: false,
        unread: 0,
        records: { redemptions: [] },
        leaderboard: { list: [], mine: {} },
        titles: [],
        certs: [],
        daysLeft: 0,
        quicks: [],
        badges: {},
    },

    onLoad() {
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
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
        return api.me().then((d) => {
            const honors = d.profile.honors || [];
            const titles = honors.filter((h) => h.kind === 'title');
            const certs = honors.filter((h) => h.kind === 'cert');
            const now = new Date();
            const end = new Date(now.getFullYear(), 11, 31);
            const daysLeft = Math.max(0, Math.ceil((end - now) / 86400000));

            const quicks = [
                { icon: 'doc', label: '积分明细', grad: 'g1', url: '/pages/records/records' },
                { icon: 'giftCard', label: '兑换记录', grad: 'g4', url: '/pages/records/records', badge: d.badges.redemptions || '' },
                { icon: 'bell', label: '我的消息', grad: 'g2', url: '/pages/messages/messages', badge: d.unread || '' },
                { icon: 'trophy', label: '排行榜', grad: 'g7', url: '/pages/leaderboard/leaderboard' },
                { icon: 'medal', label: '我的称号', grad: 'g6', url: '/pages/honors/honors' },
                { icon: 'briefcase', label: '基本信息', grad: 'g5', url: '/pages/profile-edit/profile-edit' },
                { icon: 'chat', label: '联系管理员', grad: 'g8', url: '/pages/support/support' },
                { icon: 'settings', label: '设置', grad: 'g3', url: '/pages/settings/settings' },
            ];

            this.setData({
                me: d.user,
                profile: d.profile,
                growth: Object.assign({}, d.growth, { kmText: d.growth.km.toFixed(1) }),
                tenure: d.tenure,
                isAdmin: d.isAdmin,
                unread: d.unread,
                records: d.records,
                leaderboard: d.leaderboard,
                titles,
                certs,
                daysLeft,
                quicks,
                badges: d.badges,
            });
        });
    },

    go(e) {
        const url = e.currentTarget.dataset.url;
        if (url) util.go(url);
    },

    goHonors() {
        util.go('/pages/honors/honors');
    },

    goUser() {
        util.go('/pages/user-view/user-view?id=' + this.data.me.id);
    },
});
