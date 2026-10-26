const api = require('../../utils/api');
const util = require('../../utils/util');

// 计时器放在模块级：离开页面后继续走
var FOCUS = {
    mode: 25,
    remain: 25 * 60,
    running: false,
    timer: null,
};
var MODES = [
    { k: 25, l: '专注 25' },
    { k: 5, l: '短休 5' },
    { k: 15, l: '长休 15' },
];

function pad(n) {
    return n < 10 ? '0' + n : '' + n;
}

Page({
    data: {
        statusBar: 20,
        modes: MODES,
        mode: 25,
        time: '25:00',
        state: '准备开始',
        running: false,
        pct: 100,
        info: { todayCount: 0, todayMinutes: 0, streak: 0, records: [] },
    },

    onLoad() {
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
        this.load();
        this.paint();
    },

    onShow() {
        this.load();
        this.paint();
    },

    onUnload() {
        // 计时继续，不清除
    },

    load() {
        api.focusInfo().then((info) => {
            this.setData({
                info: info,
                records: info.records.map((r) => Object.assign({}, r, { timeText: util.relTime(r.time) })),
            });
        });
    },

    paint() {
        var total = FOCUS.mode * 60;
        this.setData({
            time: pad(Math.floor(FOCUS.remain / 60)) + ':' + pad(FOCUS.remain % 60),
            state: FOCUS.running ? '专注中 · 保持节奏' : FOCUS.remain === total ? '准备开始' : '已暂停',
            running: FOCUS.running,
            mode: FOCUS.mode,
            pct: Math.round((FOCUS.remain / total) * 100),
        });
    },

    tick() {
        FOCUS.remain -= 1;
        if (FOCUS.remain <= 0) {
            clearInterval(FOCUS.timer);
            FOCUS.timer = null;
            FOCUS.running = false;
            if (FOCUS.mode === 25) {
                api.recordFocus(25, '专注');
            }
            util.vibrate();
            util.toast(FOCUS.mode === 25 ? '专注完成，休息一下' : '休息结束，继续加油');
            FOCUS.remain = FOCUS.mode * 60;
            this.paint();
            this.load();
            return;
        }
        this.paint();
    },

    toggle() {
        util.vibrate();
        if (FOCUS.running) {
            clearInterval(FOCUS.timer);
            FOCUS.timer = null;
            FOCUS.running = false;
        } else {
            FOCUS.running = true;
            FOCUS.timer = setInterval(() => this.tick(), 1000);
        }
        this.paint();
    },

    reset() {
        clearInterval(FOCUS.timer);
        FOCUS.timer = null;
        FOCUS.running = false;
        FOCUS.remain = FOCUS.mode * 60;
        util.vibrate();
        this.paint();
    },

    pickMode(e) {
        clearInterval(FOCUS.timer);
        FOCUS.timer = null;
        FOCUS.running = false;
        FOCUS.mode = Number(e.currentTarget.dataset.k);
        FOCUS.remain = FOCUS.mode * 60;
        util.vibrate();
        this.paint();
    },
});
