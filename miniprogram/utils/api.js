/**
 * 数据接口层（小程序端）
 * ------------------------------------------------------------------
 * 现在是「本地数据 + 本地存储」的实现，接口签名已经按真实后端设计好。
 * 二次开发：把 USE_MOCK 改成 false，填上 BASE_URL，
 * 然后在每个方法里把 mockRequest 换成 request 即可（README 有示例）。
 */
const core = require('./core');
const seed = require('./seed');

const KEY = 'xh_state_v1';
const USE_MOCK = true;
const BASE_URL = 'https://api.your-company.com/xh/v1';

let state = null;
let loaded = false;

function load() {
    if (loaded) return state;
    let saved = null;
    try {
        saved = wx.getStorageSync(KEY);
    } catch (e) {
        saved = null;
    }
    state = saved && saved.version === 2 ? saved : core.createState(seed);
    loaded = true;
    return state;
}

function commit() {
    try {
        wx.setStorageSync(KEY, state);
    } catch (e) {
        /* 存储空间不足时降级为内存态 */
    }
}

function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function mock(handler, ms) {
    return wait(ms == null ? 140 : ms).then(() => {
        const res = handler(load());
        commit();
        return res;
    });
}

// 真实请求示例（保留给二次开发）
function request(path, options) {
    const opt = options || {};
    return new Promise((resolve, reject) => {
        wx.request({
            url: BASE_URL + path,
            method: opt.method || 'GET',
            data: opt.data || {},
            header: { 'content-type': 'application/json', Authorization: 'Bearer <token>' },
            success(res) {
                if (res.statusCode >= 200 && res.statusCode < 300) resolve(res.data);
                else reject(new Error('HTTP ' + res.statusCode));
            },
            fail: reject,
        });
    });
}

const api = {
    /* ---------- 初始化 ---------- */
    bootstrap() {
        return mock((s) => core.bootstrap(s), 60);
    },

    resetDemo() {
        state = core.createState(seed);
        loaded = true;
        commit();
        return Promise.resolve({ ok: true });
    },

    /* ---------- 活动 ---------- */
    hall() {
        return mock((s) => core.hall(s));
    },
    activities(cat) {
        return mock((s) => core.activities(s, cat));
    },
    activity(id) {
        return mock((s) => core.activity(s, id), 100);
    },
    joinActivity(id) {
        return mock((s) => core.joinActivity(s, id), 380);
    },

    /* ---------- 通知 / 交流 ---------- */
    notices(channel) {
        return mock((s) => core.notices(s, channel));
    },
    notice(id) {
        return mock((s) => core.notice(s, id), 100);
    },
    likeNotice(id) {
        return mock((s) => core.toggleLike(s, id), 40);
    },
    addComment(id, text) {
        return mock((s) => core.addComment(s, id, text), 240);
    },
    likeComment(noticeId, commentId) {
        return mock((s) => core.toggleCommentLike(s, noticeId, commentId), 30);
    },

    /* ---------- 奖品 ---------- */
    rewards(cat, sort) {
        return mock((s) => core.rewards(s, cat, sort));
    },
    reward(id) {
        return mock((s) => core.reward(s, id), 100);
    },
    redeem(id) {
        return mock((s) => core.redeem(s, id), 420);
    },

    /* ---------- 我的 ---------- */
    me() {
        return mock((s) => {
            const u = core.me(s);
            return {
                user: u,
                profile: core.publicProfile(s, s.meId),
                growth: core.growth(u),
                tenure: core.tenure(u.joinDate),
                isAdmin: core.isAdmin(s),
                unread: core.messages(s).unread,
                records: core.records(s),
                leaderboard: core.leaderboard(s, 'quarter'),
            };
        });
    },
    records() {
        return mock((s) => core.records(s));
    },
    leaderboard(scope) {
        return mock((s) => core.leaderboard(s, scope), 90);
    },
    profile(id) {
        return mock((s) => core.publicProfile(s, id), 90);
    },
    updateProfile(patch) {
        return mock((s) => core.updateProfile(s, patch), 200);
    },
    addHonor(payload) {
        return mock((s) => core.addHonor(s, payload), 260);
    },
    removeHonor(id) {
        return mock((s) => core.removeHonor(s, id), 120);
    },

    /* ---------- 消息 ---------- */
    messages() {
        return mock((s) => core.messages(s));
    },
    readMessage(id) {
        return mock((s) => core.readMessage(s, id), 30);
    },
    readAll() {
        return mock((s) => core.readAll(s), 60);
    },

    /* ---------- 管理端 ---------- */
    adminOverview() {
        return mock((s) => ({
            users: s.users.slice(0, 8).map((u) => ({
                id: u.id,
                name: u.name,
                avatarText: u.avatarText,
                avatarGrad: u.avatarGrad,
                dept: u.dept,
                available: u.available,
            })),
            stats: {
                activities: s.activities.length,
                notices: s.notices.length,
                rewards: s.rewards.length,
                pending: s.redemptions.filter((r) => r.status === 'pending').length,
                members: s.users.length,
                todayNew: 6,
            },
            redemptions: s.redemptions.slice(0, 6),
        }));
    },
    publishNotice(payload) {
        return mock((s) => core.publishNotice(s, payload), 320);
    },
    saveReward(payload) {
        return mock((s) => core.saveReward(s, payload), 300);
    },
    grantPoints(payload) {
        return mock((s) => core.grantPoints(s, payload), 300);
    },
    verifyCode(code) {
        return mock((s) => core.verifyCode(s, code), 360);
    },
    sendFeedback(payload) {
        return mock((s) => core.sendFeedback(s, payload), 320);
    },
    switchUser(id) {
        return mock((s) => core.switchUser(s, id), 60);
    },

    /* ---------- 个人工作台 ---------- */
    workbench() {
        return mock((s) => core.wb(s), 80);
    },
    calendar(year, month) {
        return mock((s) => core.calendar(s, year, month), 80);
    },
    schedules(date) {
        return mock((s) => core.schedulesOf(s, date), 60);
    },
    addSchedule(payload) {
        return mock((s) => core.addSchedule(s, payload), 200);
    },
    updateSchedule(id, patch) {
        return mock((s) => core.updateSchedule(s, id, patch), 180);
    },
    toggleSchedule(id) {
        return mock((s) => core.toggleSchedule(s, id), 80);
    },
    removeSchedule(id) {
        return mock((s) => core.removeSchedule(s, id), 120);
    },
    planImport(payload) {
        return mock((s) => core.planImport(s, payload), 120);
    },
    applyImport(payload) {
        return mock((s) => core.applyImport(s, payload), 260);
    },
    importFromActivities() {
        return mock((s) => core.importFromActivities(s), 60);
    },
    addGoal(payload) {
        return mock((s) => core.addGoal(s, payload), 220);
    },
    toggleMilestone(goalId, mid) {
        return mock((s) => core.toggleMilestone(s, goalId, mid), 80);
    },
    removeGoal(id) {
        return mock((s) => core.removeGoal(s, id), 120);
    },
    tasks() {
        return mock((s) => core.tasks(s), 60);
    },
    addTask(payload) {
        return mock((s) => core.addTask(s, payload), 200);
    },
    cycleTask(id) {
        return mock((s) => core.cycleTask(s, id), 80);
    },
    removeTask(id) {
        return mock((s) => core.removeTask(s, id), 120);
    },
    todos() {
        return mock((s) => core.todos(s), 50);
    },
    addTodo(text) {
        return mock((s) => core.addTodo(s, text), 160);
    },
    toggleTodo(id, field) {
        return mock((s) => core.toggleTodo(s, id, field), 60);
    },
    removeTodo(id) {
        return mock((s) => core.removeTodo(s, id), 100);
    },
    favorites(type) {
        return mock((s) => core.favorites(s, type), 60);
    },
    addFavorite(payload) {
        return mock((s) => core.addFavorite(s, payload), 200);
    },
    removeFavorite(id) {
        return mock((s) => core.removeFavorite(s, id), 120);
    },
    focusInfo() {
        return mock((s) => core.focusInfo(s), 50);
    },
    recordFocus(minutes, label) {
        return mock((s) => core.recordFocus(s, minutes, label), 120);
    },
    motivation() {
        return mock((s) => core.motivationOf(s), 40);
    },
    nextQuote() {
        return mock((s) => core.nextQuote(s), 40);
    },

    // 供页面直接读取、避免重复请求的同步快照
    snapshot() {
        const s = load();
        return {
            users: s.users,
            rewards: s.rewards,
            activities: s.activities,
            meId: s.meId,
            company: s.company,
        };
    },

    request,
};

module.exports = api;
