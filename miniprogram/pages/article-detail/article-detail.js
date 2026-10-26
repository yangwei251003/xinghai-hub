const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        navSolid: false,
        n: null,
        inputValue: '',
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
        return api.notice(this.id).then((n) => this.setData({ n }));
    },

    toggleLike() {
        api.likeNotice(this.id).then(() => {
            util.vibrate();
            this.load();
        });
    },

    likeComment(e) {
        api.likeComment(this.id, e.currentTarget.dataset.id).then(() => this.load());
    },

    onInput(e) {
        this.setData({ inputValue: e.detail.value });
    },

    send() {
        const text = (this.data.inputValue || '').trim();
        if (!text) return util.toast('说点什么吧');
        this.setData({ inputValue: '' });
        api.addComment(this.id, text).then((res) => {
            if (!res.ok) return util.toast(res.msg);
            util.haptic && util.haptic();
            util.toast('评论已发布');
            this.load();
        });
    },

    copyCode() {
        util.toast('模板演示：附件预览可接入企业文件服务');
    },
});
