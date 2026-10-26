const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        goals: [],
        doing: 0,
        done: 0,
        avg: 0,
        sheetOpen: false,
        form: { title: '', desc: '', deadline: '', milestones: '' },
    },

    onLoad() {
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
    },

    onShow() {
        this.load();
    },

    load() {
        api.workbench().then((wb) => {
            var doing = wb.goals.filter(function (g) {
                return g.status !== 'done';
            }).length;
            this.setData({
                goals: wb.goals,
                doing: doing,
                done: wb.goals.length - doing,
                avg: wb.counts.goalAvg,
            });
        });
    },

    toggle(e) {
        var d = e.currentTarget.dataset;
        api.toggleMilestone(d.goal, d.ms).then(() => {
            util.vibrate();
            this.load();
        });
    },

    openAdd() {
        this.setData({ sheetOpen: true, form: { title: '', desc: '', deadline: '', milestones: '' } });
    },

    closeSheet() {
        this.setData({ sheetOpen: false });
    },

    stop() {},

    onForm(e) {
        this.setData({ ['form.' + e.currentTarget.dataset.field]: e.detail.value });
    },

    save() {
        var f = this.data.form;
        if (!f.title.trim()) return util.toast('请填写目标');
        api
            .addGoal({
                title: f.title.trim(),
                desc: f.desc.trim(),
                deadline: f.deadline,
                grad: ['g1', 'g4', 'g6', 'g7'][Math.floor(Math.random() * 4)],
                milestones: f.milestones.split(/\n+/).filter(Boolean),
            })
            .then((res) => {
                if (!res.ok) return util.toast(res.msg);
                util.vibrate();
                this.setData({ sheetOpen: false });
                util.toast('目标已创建');
                this.load();
            });
    },
});
