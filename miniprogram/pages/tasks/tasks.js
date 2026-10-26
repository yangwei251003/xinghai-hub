const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        groups: [],
        total: 0,
        doingCount: 0,
        overdue: 0,
        sheetOpen: false,
        form: { title: '', project: '', priority: 'mid', due: '' },
        prios: [
            { k: 'high', l: '高' },
            { k: 'mid', l: '中' },
            { k: 'low', l: '低' },
        ],
    },

    onLoad() {
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
    },

    onShow() {
        this.load();
    },

    load() {
        api.tasks().then((t) => {
            var overdue = t.todo.concat(t.doing).filter(function (x) {
                return x.overdue;
            }).length;
            this.setData({
                total: t.total,
                doingCount: t.doing.length,
                overdue: overdue,
                groups: [
                    { k: 'doing', l: '进行中', hint: '正在推进', list: t.doing },
                    { k: 'todo', l: '待处理', hint: '等待开始', list: t.todo },
                    { k: 'done', l: '已完成', hint: '本周期', list: t.done },
                ].filter(function (g) {
                    return g.list.length > 0;
                }),
            });
        });
    },

    cycle(e) {
        api.cycleTask(e.currentTarget.dataset.id).then((r) => {
            util.vibrate();
            if (r.ok) util.toast(r.task.status === 'done' ? '已完成' : r.task.status === 'doing' ? '已开始处理' : '已回到待处理');
            this.load();
        });
    },

    openAdd() {
        this.setData({ sheetOpen: true, form: { title: '', project: '', priority: 'mid', due: '' } });
    },

    closeSheet() {
        this.setData({ sheetOpen: false });
    },

    stop() {},

    onForm(e) {
        this.setData({ ['form.' + e.currentTarget.dataset.field]: e.detail.value });
    },

    pickPrio(e) {
        this.setData({ 'form.priority': e.currentTarget.dataset.k });
    },

    save() {
        var f = this.data.form;
        if (!f.title.trim()) return util.toast('请填写任务');
        api
            .addTask({
                title: f.title.trim(),
                project: f.project.trim(),
                priority: f.priority,
                due: f.due || undefined,
            })
            .then((res) => {
                if (!res.ok) return util.toast(res.msg);
                util.vibrate();
                this.setData({ sheetOpen: false });
                util.toast('任务已创建');
                this.load();
            });
    },
});
