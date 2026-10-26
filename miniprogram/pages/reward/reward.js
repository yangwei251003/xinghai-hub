const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        cat: '全部',
        sort: 'hot',
        cats: ['全部', '实物', '权益', '服务'],
        sorts: [
            { k: 'hot', l: '推荐' },
            { k: 'points', l: '积分从低到高' },
            { k: 'stock', l: '库存充足' },
        ],
        me: {},
        list: [],
        redemptionCount: 0,
    },

    onLoad() {
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
    },

    onShow() {
        this.load();
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().setData({ selected: 2 });
        }
    },

    onPullDownRefresh() {
        this.load().then(() => wx.stopPullDownRefresh());
    },

    load() {
        return Promise.all([api.me(), api.rewards(this.data.cat, this.data.sort)]).then(([meRes, list]) => {
            this.setData({
                me: meRes.user,
                list,
                redemptionCount: meRes.records.redemptions.length,
            });
        });
    },

    switchCat(e) {
        util.vibrate();
        this.setData({ cat: e.currentTarget.dataset.cat }, () => this.load());
    },

    switchSort(e) {
        util.vibrate();
        this.setData({ sort: e.currentTarget.dataset.sort }, () => this.load());
    },

    openDetail(e) {
        util.go('/pages/reward-detail/reward-detail?id=' + e.currentTarget.dataset.id);
    },

    redeem(e) {
        const id = e.currentTarget.dataset.id;
        const r = api.snapshot().rewards.find((x) => x.id === id);
        const me = this.data.me;
        if (!r) return;
        if (r.stock <= 0) return util.toast('这件奖品已经兑完了');
        if (me.available < r.points) return util.toast('积分还差 ' + (r.points - me.available) + ' 分');

        util.confirm({
            title: '确认兑换',
            content: '「' + r.name + '」将扣除 ' + r.points + ' 积分，兑换码会发送到「我的消息」。',
            confirmText: '确认兑换',
        }).then((ok) => {
            if (!ok) return;
            util.loading('生成兑换码');
            api.redeem(id).then((res) => {
                util.hideLoading();
                if (!res.ok) return util.toast(res.msg);
                util.vibrate();
                wx.showModal({
                    title: '兑换成功',
                    content: '兑换码：' + res.redemption.code + '\n请到' + res.redemption.pickup + '出示领取',
                    confirmText: '查看记录',
                    cancelText: '继续逛',
                    confirmColor: '#6D4AFF',
                    success(r2) {
                        if (r2.confirm) util.go('/pages/records/records');
                    },
                });
                this.load();
            });
        });
    },

    showRule() {
        wx.showModal({
            title: '积分规则',
            content: '报名活动：按活动标注积分发放\n管理员发放：季度之星、专项奖励\n年度积分每 10 分 = 1 公里成长里程\n积分不清零，年度积分每年 12.31 刷新',
            showCancel: false,
            confirmText: '知道了',
            confirmColor: '#6D4AFF',
        });
    },

    goRecords() {
        util.go('/pages/records/records');
    },
});
