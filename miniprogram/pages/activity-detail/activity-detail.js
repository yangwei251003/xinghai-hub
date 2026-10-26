const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        navSolid: false,
        a: null,
        remain: 0,
    },

    onLoad(query) {
        this.id = query.id;
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
        this.load();
    },

    onPageScroll(e) {
        const solid = e.scrollTop > 80;
        if (solid !== this.data.navSolid) this.setData({ navSolid: solid });
    },

    load() {
        return api.activity(this.id).then((a) => {
            this.setData({ a, remain: a ? a.capacity - a.joined : 0 });
        });
    },

    join() {
        const a = this.data.a;
        util.confirm({
            title: '确认报名',
            content: '「' + a.title + '」\n' + a.start + ' · ' + a.place + '\n报名成功即得 +' + a.points + ' 积分',
            confirmText: '确认报名',
        }).then((ok) => {
            if (!ok) return;
            util.loading('报名中');
            api.joinActivity(this.id).then((res) => {
                util.hideLoading();
                if (!res.ok) return util.toast(res.msg);
                util.vibrate();
                util.toast('报名成功，+' + res.points + ' 积分已到账');
                this.load();
            });
        });
    },

    back() {
        wx.navigateBack({ fail: () => wx.switchTab({ url: '/pages/hall/hall' }) });
    },
});
