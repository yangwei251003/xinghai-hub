/**
 * H5 数据层：localStorage + 共享内核
 * 与小程序端 utils/api.js 一一对应，业务逻辑都来自 vendor/core.js
 */
(function () {
    var KEY = 'xh_state_v1';
    var state = null;

    function save() {
        try {
            localStorage.setItem(KEY, JSON.stringify(state));
        } catch (e) {
            /* 隐私模式下忽略 */
        }
    }

    function load() {
        if (state) return state;
        try {
            var raw = localStorage.getItem(KEY);
            if (raw) {
                var s = JSON.parse(raw);
                if (s && s.version === 2) {
                    state = s;
                    return state;
                }
            }
        } catch (e) {
            /* ignore */
        }
        state = window.XHCore.createState(window.XHSeed);
        save();
        return state;
    }

    function sync(fn) {
        var r = fn(load());
        save();
        return r;
    }

    function later(fn, ms) {
        return new Promise(function (resolve) {
            setTimeout(function () {
                var r = fn(load());
                save();
                resolve(r);
            }, ms || 260);
        });
    }

    var C = window.XHCore;

    window.XHApi = {
        raw: load,
        reset: function () {
            state = C.createState(window.XHSeed);
            save();
        },
        hall: function () {
            return C.hall(load());
        },
        activities: function (cat) {
            return C.activities(load(), cat);
        },
        activity: function (id) {
            return C.activity(load(), id);
        },
        joinActivity: function (id) {
            return later(function (s) {
                return C.joinActivity(s, id,true);
            }, 420);
        },
        attend: function(id){return sync(function(s){return C.attend(s,id);});},
        notices: function (channel) {
            return C.notices(load(), channel);
        },
        notice: function (id) {
            return C.notice(load(), id);
        },
        toggleLike: function (id) {
            return C.toggleLike(load(), id);
        },
        addComment: function (id, text) {
            return later(function (s) {
                return C.addComment(s, id, text);
            }, 300);
        },
        toggleCommentLike: function (nid, cid) {
            var r = C.toggleCommentLike(load(), nid, cid);
            save();
            return r;
        },
        rewards: function (cat, sort) {
            return C.rewards(load(), cat, sort);
        },
        reward: function (id) {
            return C.reward(load(), id);
        },
        redeem: function (id) {
            return later(function (s) {
                return C.redeem(s, id);
            }, 560);
        },
        records: function () {
            return C.records(load());
        },
        leaderboard: function (scope) {
            return C.leaderboard(load(), scope);
        },
        messages: function () {
            return C.messages(load());
        },
        readMessage: function (id) {
            var r = C.readMessage(load(), id);
            save();
            return r;
        },
        readAll: function () {
            var r = C.readAll(load());
            save();
            return r;
        },
        me: function () {
            var s = load();
            var u = C.me(s);
            return {
                user: u,
                profile: C.publicProfile(s, s.meId),
                growth: C.growth(u),
                tenure: C.tenure(u.joinDate),
                isAdmin: C.isAdmin(s),
                unread: C.messages(s).unread,
                records: C.records(s),
                leaderboard: C.leaderboard(s, 'quarter'),
                badges: {
                    messages: C.messages(s).unread,
                    redemptions: s.redemptions.filter(function (r) {
                        return r.status === 'pending';
                    }).length,
                },
            };
        },
        profile: function (id) {
            return C.publicProfile(load(), id);
        },
        updateProfile: function (patch) {
            return later(function (s) {
                return C.updateProfile(s, patch);
            }, 320);
        },
        addHonor: function (payload) {
            return later(function (s) {
                return C.addHonor(s, payload);
            }, 360);
        },
        removeHonor: function (id) {
            var r = C.removeHonor(load(), id);
            save();
            return r;
        },
        isAdmin: function () {
            return C.isAdmin(load());
        },
        overview: function () {
            var s = load();
            return {
                users: s.users.slice(0, 8).map(function (u) {
                    return {
                        id: u.id,
                        name: u.name,
                        avatarText: u.avatarText,
                        avatarGrad: u.avatarGrad,
                        dept: u.dept,
                        available: u.available,
                    };
                }),
                stats: {
                    activities: s.activities.length,
                    notices: s.notices.length,
                    rewards: s.rewards.length,
                    pending: s.redemptions.filter(function (r) {
                        return r.status === 'pending';
                    }).length,
                    members: s.users.length,
                    todayNew: 6,
                },
                redemptions: s.redemptions.slice(0, 6),
                rewards: s.rewards.map(function (r) {
                    return { id: r.id, name: r.name, cat: r.cat, points: r.points, stock: r.stock };
                }),
            };
        },
        publishNotice: function (payload) {
            return later(function (s) {
                return C.publishNotice(s, payload);
            }, 420);
        },
        saveReward: function (payload) {
            return later(function (s) {
                return C.saveReward(s, payload);
            }, 400);
        },
        grantPoints: function (payload) {
            return later(function (s) {
                return C.grantPoints(s, payload);
            }, 400);
        },
        verifyCode: function (code) {
            return later(function (s) {
                return C.verifyCode(s, code);
            }, 420);
        },
        sendFeedback: function (payload) {
            return later(function (s) {
                return C.sendFeedback(s, payload);
            }, 420);
        },
        switchUser: function (id) {
            var r = C.switchUser(load(), id);
            save();
            return r;
        },

        /* ---------- 个人工作台 ---------- */
        wb: function () {
            return C.wb(load());
        },
        calendar: function (y, m) {
            return C.calendar(load(), y, m);
        },
        schedules: function (date) {
            return C.schedulesOf(load(), date);
        },
        addSchedule: function (p) {
            return sync(function (s) { return C.addSchedule(s, p); });
        },
        updateSchedule: function (id, patch) {
            return sync(function (s) { return C.updateSchedule(s, id, patch); });
        },
        toggleSchedule: function (id) {
            return sync(function (s) { return C.toggleSchedule(s, id); });
        },
        removeSchedule: function (id) {
            return sync(function (s) { return C.removeSchedule(s, id); });
        },
        planImport: function (p) {
            return C.planImport(load(), p);
        },
        applyImport: function (p) {
            return sync(function (s) { return C.applyImport(s, p); });
        },
        importFromActivities: function () {
            return C.importFromActivities(load());
        },
        addGoal: function (p) {
            return sync(function (s) { return C.addGoal(s, p); });
        },
        toggleMilestone: function (gid, mid) {
            return sync(function (s) { return C.toggleMilestone(s, gid, mid); });
        },
        removeGoal: function (id) {
            return sync(function (s) { return C.removeGoal(s, id); });
        },
        tasks: function () {
            return C.tasks(load());
        },
        addTask: function (p) {
            return sync(function (s) { return C.addTask(s, p); });
        },
        cycleTask: function (id) {
            return sync(function (s) { return C.cycleTask(s, id); });
        },
        removeTask: function (id) {
            return sync(function (s) { return C.removeTask(s, id); });
        },
        todos: function () {
            return C.todos(load());
        },
        addTodo: function (text) {
            return sync(function (s) { return C.addTodo(s, text); });
        },
        toggleTodo: function (id, field) {
            return sync(function (s) { return C.toggleTodo(s, id, field); });
        },
        removeTodo: function (id) {
            return sync(function (s) { return C.removeTodo(s, id); });
        },
        favorites: function (type) {
            return C.favorites(load(), type);
        },
        addFavorite: function (p) {
            return sync(function (s) { return C.addFavorite(s, p); });
        },
        removeFavorite: function (id) {
            return sync(function (s) { return C.removeFavorite(s, id); });
        },
        focusInfo: function () {
            return C.focusInfo(load());
        },
        recordFocus: function (minutes, label) {
            return sync(function (s) { return C.recordFocus(s, minutes, label); });
        },
        motivation: function () {
            return C.motivationOf(load());
        },
        nextQuote: function () {
            return sync(function (s) { return C.nextQuote(s); });
        },
    };
})();
