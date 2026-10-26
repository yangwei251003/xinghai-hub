const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        types: ['建议', '投诉', '举报', '求助', '功能异常', '其他'],
        type: '建议',
        text: '',
        contact: '',
        submitting: false,
    },

    onLoad() {
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
    },

    pickType(e) {
        util.vibrate();
        this.setData({ type: e.currentTarget.dataset.type });
    },

    onText(e) {
        this.setData({ text: e.detail.value });
    },

    onContact(e) {
        this.setData({ contact: e.detail.value });
    },

    submit() {
        if ((this.data.text || '').trim().length < 5) return util.toast('再多写几句，方便我们处理');
        if (this.data.submitting) return;
        this.setData({ submitting: true });
        api
            .sendFeedback({ type: this.data.type, text: this.data.text.trim(), contact: (this.data.contact || '').trim() })
            .then(() => {
                this.setData({ submitting: false, text: '', contact: '' });
                util.vibrate();
                util.toast('已提交，我们会在 2 个工作日内回复');
            });
    },

    callHr() {
        util.toast('HRBP 孙可 · 分机 8002');
    },

    callAdmin() {
        util.toast('平台管理员 · 分机 8000');
    },
});
