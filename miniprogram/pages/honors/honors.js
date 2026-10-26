const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        titles: [],
        certs: [],
        sheetOpen: false,
        kind: 'title',
        form: { name: '', level: '', issuer: '', image: '' },
    },

    onLoad() {
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
    },

    onShow() {
        this.load();
    },

    load() {
        api.profile(api.snapshot().meId).then((p) => {
            this.setData({
                titles: p.honors.filter((h) => h.kind === 'title'),
                certs: p.honors.filter((h) => h.kind === 'cert'),
            });
        });
    },

    openSheet(e) {
        util.vibrate();
        this.setData({
            sheetOpen: true,
            kind: e.currentTarget.dataset.kind,
            form: { name: '', level: '', issuer: '', image: '' },
        });
    },

    closeSheet() {
        this.setData({ sheetOpen: false });
    },

    stop() {},

    onInput(e) {
        this.setData({ ['form.' + e.currentTarget.dataset.field]: e.detail.value });
    },

    chooseImage() {
        wx.chooseMedia({
            count: 1,
            mediaType: ['image'],
            sizeType: ['compressed'],
            success: (res) => {
                this.setData({ 'form.image': res.tempFiles[0].tempFilePath });
            },
        });
    },

    submit() {
        const f = this.data.form;
        if (!f.name.trim()) return util.toast('请填写名称');
        wx.showLoading({ title: '保存中', mask: true });
        api
            .addHonor({
                kind: this.data.kind,
                name: f.name.trim(),
                level: f.level.trim(),
                issuer: f.issuer.trim(),
                image: f.image,
                grad: ['g1', 'g2', 'g4', 'g7'][Math.floor(Math.random() * 4)],
            })
            .then(() => {
                wx.hideLoading();
                util.vibrate();
                this.setData({ sheetOpen: false });
                util.toast('已添加到主页');
                this.load();
            });
    },

    remove(e) {
        const id = e.currentTarget.dataset.id;
        util.confirm({ title: '删除这条荣誉？', content: '删除后主页将不再展示，操作不可撤销。', confirmText: '删除' }).then((ok) => {
            if (!ok) return;
            api.removeHonor(id).then(() => {
                util.toast('已删除');
                this.load();
            });
        });
    },
});
