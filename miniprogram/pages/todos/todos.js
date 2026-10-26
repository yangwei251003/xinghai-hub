const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        open: [],
        done: [],
        input: '',
    },

    onLoad() {
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
    },

    onShow() {
        this.load();
    },

    load() {
        return api.todos().then((t) => this.setData({ open: t.open, done: t.done }));
    },

    onInput(e) {
        this.setData({ input: e.detail.value });
    },

    add() {
        var v = (this.data.input || '').trim();
        if (!v) return;
        api.addTodo(v).then(() => {
            util.vibrate();
            this.setData({ input: '' });
            this.load();
        });
    },

    toggle(e) {
        api.toggleTodo(e.currentTarget.dataset.id).then(() => {
            util.vibrate();
            this.load();
        });
    },

    star(e) {
        api.toggleTodo(e.currentTarget.dataset.id, 'important').then(() => {
            util.vibrate();
            this.load();
        });
    },

    remove(e) {
        api.removeTodo(e.currentTarget.dataset.id).then(() => {
            util.vibrate();
            this.load();
        });
    },
});
