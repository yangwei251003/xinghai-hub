const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        form: {},
        grads: ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8'],
        saving: false,
    },

    onLoad() {
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
        this.load();
    },

    load() {
        api.me().then((d) => {
            const u = d.user;
            this.setData({
                form: {
                    name: u.name,
                    dept: u.dept,
                    title: u.title,
                    empNo: u.empNo || '',
                    location: u.location || '',
                    phone: u.phone || '',
                    email: u.email || '',
                    bio: u.bio || '',
                    tags: (u.tags || []).join('、'),
                    avatarGrad: u.avatarGrad,
                    avatarText: u.avatarText,
                },
            });
        });
    },

    onInput(e) {
        const field = e.currentTarget.dataset.field;
        this.setData({ ['form.' + field]: e.detail.value });
    },

    pickGrad(e) {
        util.vibrate();
        this.setData({ 'form.avatarGrad': e.currentTarget.dataset.grad });
    },

    save() {
        const f = this.data.form;
        if (!f.name || !f.name.trim()) return util.toast('姓名不能为空');
        if (this.data.saving) return;
        this.setData({ saving: true });
        api
            .updateProfile({
                name: f.name.trim(),
                dept: (f.dept || '').trim(),
                title: (f.title || '').trim(),
                location: (f.location || '').trim(),
                phone: (f.phone || '').trim(),
                email: (f.email || '').trim(),
                bio: (f.bio || '').trim(),
                tags: (f.tags || '').split(/[、,，\s]+/).filter(Boolean).slice(0, 6),
                avatarText: f.name.trim().slice(0, 1),
                avatarGrad: f.avatarGrad,
            })
            .then(() => {
                this.setData({ saving: false });
                util.toast('已保存');
                setTimeout(() => wx.navigateBack(), 500);
            });
    },
});
