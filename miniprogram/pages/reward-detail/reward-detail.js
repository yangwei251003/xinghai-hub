const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        r: null,
        me: {},
        enough: true,
    },

    onLoad(query) {
        this.id = query.id;
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
        this.load();
    },

    onShow() {
        this.load();
    },

    load() {
        Promise.all([api.reward(this.id), api.me()]).then(([r, meRes]) => {
            this.setData({
                r,
                me: meRes.user,
                enough: meRes.user.available >= (r ? r.points : 0),
            });
        });
    },

    redeem() {
        const r = this.data.r;
        if (r.soldOut) return util.toast('这件奖品已经兑完了');
        if (!this.data.enough) return util.toast('积分还差 ' + (r.points - this.data.me.available) + ' 分');
        util.confirm({
            title: '确认兑换',
            content: '「' + r.name + '」将扣除 ' + r.points + ' 积分\n剩余 ' + (this.data.me.available - r.points) + ' 积分',
            confirmText: '确认兑换',
        }).then((ok) => {
            if (!ok) return;
            util.loading('生成兑换码');
            api.redeem(this.id).then((res) => {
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
});
