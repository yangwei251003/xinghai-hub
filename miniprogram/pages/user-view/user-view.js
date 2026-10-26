const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        navSolid: false,
        p: null,
        titles: [],
        certs: [],
    },

    onLoad(query) {
        this.id = query.id || api.snapshot().meId;
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
        this.load();
    },

    onShow() {
        this.load();
    },

    onPageScroll(e) {
        const solid = e.scrollTop > 90;
        if (solid !== this.data.navSolid) this.setData({ navSolid: solid });
    },

    load() {
        api.profile(this.id).then((p) => {
            if (!p) return;
            this.setData({
                p,
                titles: p.honors.filter((h) => h.kind === 'title'),
                certs: p.honors.filter((h) => h.kind === 'cert'),
            });
        });
    },

    sayHi() {
        util.toast('已发送问候（模板演示）');
    },

    edit() {
        util.go('/pages/profile-edit/profile-edit');
    },
});
