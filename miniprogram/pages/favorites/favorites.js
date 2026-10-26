const api = require('../../utils/api');
const util = require('../../utils/util');

var FAV_GRAD = { link: 'g1', table: 'g4', image: 'g2', file: 'g5' };
var FAV_ICON = { link: 'share', table: 'chart', image: 'camera', file: 'doc' };
var FAV_NAME = { link: '链接', table: '表格', image: '图片', file: '文件' };

Page({
    data: {
        statusBar: 20,
        types: ['全部', '链接', '表格', '图片', '文件'],
        type: '全部',
        query: '',
        list: [],
        sheetOpen: false,
        form: { type: 'link', title: '', url: '', note: '' },
        formTypes: [
            { k: 'link', l: '链接' },
            { k: 'table', l: '表格' },
            { k: 'image', l: '图片' },
            { k: 'file', l: '文件' },
        ],
    },

    onLoad() {
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
    },

    onShow() {
        this.load();
    },

    load() {
        var all = api.favorites(this.data.type);
        var q = (this.data.query || '').toLowerCase();
        var list = q
            ? all.filter(function (f) {
                  return (f.title + f.note + f.url).toLowerCase().indexOf(q) >= 0;
              })
            : all;

        this.setData({
            list: list.map(function (f) {
                return Object.assign({}, f, {
                    grad: FAV_GRAD[f.type] || 'g1',
                    icon: FAV_ICON[f.type] || 'doc',
                    typeName: FAV_NAME[f.type] || '链接',
                    timeText: util.relTime(f.time),
                });
            }),
        });
    },

    pickType(e) {
        util.vibrate();
        this.setData({ type: e.currentTarget.dataset.t }, () => this.load());
    },

    onSearch(e) {
        this.setData({ query: e.detail.value }, () => this.load());
    },

    openRow(e) {
        var url = e.currentTarget.dataset.url;
        util.toast(url ? '模板演示：打开 ' + url : '已保存到本地收藏');
    },

    remove(e) {
        api.removeFavorite(e.currentTarget.dataset.id).then(() => {
            util.toast('已移除');
            this.load();
        });
    },

    openAdd() {
        this.setData({ sheetOpen: true, form: { type: 'link', title: '', url: '', note: '' } });
    },

    closeSheet() {
        this.setData({ sheetOpen: false });
    },

    stop() {},

    onForm(e) {
        this.setData({ ['form.' + e.currentTarget.dataset.field]: e.detail.value });
    },

    pickFormType(e) {
        this.setData({ 'form.type': e.currentTarget.dataset.k });
    },

    save() {
        var f = this.data.form;
        if (!f.title.trim()) return util.toast('请填写标题');
        api
            .addFavorite({
                type: f.type,
                title: f.title.trim(),
                url: f.url.trim(),
                note: f.note.trim(),
            })
            .then((res) => {
                if (!res.ok) return util.toast(res.msg);
                util.vibrate();
                this.setData({ sheetOpen: false });
                util.toast('已收藏');
                this.load();
            });
    },
});
