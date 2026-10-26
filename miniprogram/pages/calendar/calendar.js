const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        year: 0,
        month: 0,
        title: '',
        weekdays: ['日', '一', '二', '三', '四', '五', '六'],
        cells: [],
        selected: '',
        selectedLabel: '',
        list: [],
        sheetOpen: false,
        editingId: '',
        form: { title: '', start: '09:00', end: '10:00', place: '', type: 'work' },
        types: [
            { k: 'work', l: '工作' },
            { k: 'meeting', l: '会议' },
            { k: 'activity', l: '活动' },
            { k: 'personal', l: '个人' },
        ],
        importOpen: false,
        importText: '',
        preview: [],
        previewTitle: '',
    },

    onLoad() {
        var now = new Date();
        this.setData({
            statusBar: util.windowInfo().statusBarHeight || 20,
            year: now.getFullYear(),
            month: now.getMonth() + 1,
            selected: this.today(),
        });
        this.load();
    },

    onShow() {
        this.load();
    },

    today() {
        var d = new Date();
        var p = (n) => (n < 10 ? '0' + n : '' + n);
        return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
    },

    load() {
        return Promise.all([api.calendar(this.data.year, this.data.month), api.schedules(this.data.selected)]).then(([cal, list]) => {
            var sel = this.data.selected;
            this.setData({
                title: cal.title,
                weekdays: cal.weekdays,
                cells: cal.cells.map(function (c) {
                    return Object.assign({}, c, { selected: c.date === sel });
                }),
                list: list,
                selectedLabel: this.label(sel),
            });
        });
    },

    label(ds) {
        var p = ds.split('-');
        var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
        return Number(p[1]) + ' 月 ' + Number(p[2]) + ' 日 · 周' + '日一二三四五六'.charAt(d.getDay());
    },

    prev() {
        var m = this.data.month - 1;
        var y = this.data.year;
        if (m < 1) {
            m = 12;
            y -= 1;
        }
        this.setData({ year: y, month: m }, () => this.load());
    },

    next() {
        var m = this.data.month + 1;
        var y = this.data.year;
        if (m > 12) {
            m = 1;
            y += 1;
        }
        this.setData({ year: y, month: m }, () => this.load());
    },

    goToday() {
        var now = new Date();
        this.setData(
            {
                year: now.getFullYear(),
                month: now.getMonth() + 1,
                selected: this.today(),
            },
            () => this.load()
        );
    },

    pickDay(e) {
        var ds = e.currentTarget.dataset.date;
        var p = ds.split('-');
        util.vibrate();
        this.setData({ selected: ds, year: Number(p[0]), month: Number(p[1]) }, () => this.load());
    },

    toggleDone(e) {
        api.toggleSchedule(e.currentTarget.dataset.id).then(() => {
            util.vibrate();
            this.load();
        });
    },

    /* ---------- 新建 / 编辑 ---------- */
    openAdd() {
        this.setData({
            sheetOpen: true,
            editingId: '',
            form: { title: '', start: '09:00', end: '10:00', place: '', type: 'work' },
        });
    },

    openEdit(e) {
        var id = e.currentTarget.dataset.id;
        var s = this.data.list.filter(function (x) {
            return x.id === id;
        })[0];
        if (!s) return;
        this.setData({
            sheetOpen: true,
            editingId: id,
            form: { title: s.title, start: s.start, end: s.end, place: s.place, type: s.type === 'import' ? 'work' : s.type },
        });
    },

    closeSheet() {
        this.setData({ sheetOpen: false });
    },

    stop() {},

    onForm(e) {
        this.setData({ ['form.' + e.currentTarget.dataset.field]: e.detail.value });
    },

    pickType(e) {
        this.setData({ 'form.type': e.currentTarget.dataset.k });
    },

    saveSchedule() {
        var f = this.data.form;
        if (!f.title.trim()) return util.toast('请填写标题');
        var colorMap = { work: 'g6', meeting: 'g1', activity: 'g5', personal: 'g7' };
        var payload = {
            date: this.data.selected,
            title: f.title.trim(),
            start: f.start || '09:00',
            end: f.end || '10:00',
            place: f.place.trim(),
            type: f.type,
            color: colorMap[f.type] || 'g6',
        };

        var p = this.data.editingId
            ? api.updateSchedule(this.data.editingId, payload)
            : api.addSchedule(payload);

        p.then((res) => {
            if (!res.ok) return util.toast(res.msg || '保存失败');
            util.vibrate();
            this.setData({ sheetOpen: false });
            util.toast(this.data.editingId ? '已保存' : '已加入日程');
            this.load();
        });
    },

    removeSchedule() {
        var id = this.data.editingId;
        if (!id) return;
        util.confirm({ title: '删除这条日程？', content: '删除后不可恢复。', confirmText: '删除' }).then((ok) => {
            if (!ok) return;
            api.removeSchedule(id).then(() => {
                this.setData({ sheetOpen: false });
                util.toast('已删除');
                this.load();
            });
        });
    },

    /* ---------- 导入 ---------- */
    openImport() {
        this.setData({ importOpen: true, importText: '', preview: [], previewTitle: '' });
    },

    closeImport() {
        this.setData({ importOpen: false });
    },

    onImportInput(e) {
        this.setData({ importText: e.detail.value }, () => this.buildPreview());
    },

    fillDemo() {
        this.setData(
            { importText: '09:00 产品周会\n10:30-11:30 方案评审\n14:00 与客户对齐需求\n整理访谈纪要\n写周报' },
            () => this.buildPreview()
        );
    },

    fromActivities() {
        api.importFromActivities().then((r) => {
            this.setData({ importText: r.text || '09:00 产品周会' }, () => this.buildPreview());
        });
    },

    buildPreview() {
        var text = (this.data.importText || '').trim();
        if (!text) return this.setData({ preview: [], previewTitle: '' });
        var plan = api.planImport({ date: this.data.selected, text: text });
        var title = '将导入 ' + plan.items.length + ' 条' + (plan.conflicts ? ' · ' + plan.conflicts + ' 条已自动顺延' : '');
        this.setData({ preview: plan.items, previewTitle: title });
    },

    applyImport() {
        var text = (this.data.importText || '').trim();
        if (!text) return util.toast('请先粘贴日程');
        api.applyImport({ date: this.data.selected, text: text }).then((res) => {
            util.vibrate();
            this.setData({ importOpen: false });
            util.toast('已导入 ' + res.count + ' 条日程');
            this.load();
        });
    },
});
