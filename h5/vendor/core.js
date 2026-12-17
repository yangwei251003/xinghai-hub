/**
 * 业务内核（纯 JS，不依赖任何平台 API）
 * ------------------------------------------------------------------
 * 小程序（utils/api.js）与 H5（h5/js/api.js）共用这一份逻辑，
 * 保证两端业务规则、字段、动效数据完全一致。
 * 二次开发时：把 api.js 里的 mock 分支换成真实请求，本文件可以保留做本地兜底，
 * 也可以整体搬到 Node / 云函数里复用。
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.XHCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    var DAY = 86400000;

    function clone(v) {
        return JSON.parse(JSON.stringify(v));
    }

    function uid(prefix) {
        return (prefix || 'id') + '_' + Math.random().toString(36).slice(2, 9);
    }

    function code() {
        var chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
        var s = '';
        for (var i = 0; i < 8; i++) {
            if (i === 4) s += '-';
            s += chars[Math.floor(Math.random() * chars.length)];
        }
        return 'XH-' + s;
    }

    /* ---------------- 派生计算 ---------------- */

    function tenure(joinDate) {
        var start = new Date(String(joinDate).replace(/-/g, '/'));
        var now = new Date();
        var months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
        if (now.getDate() < start.getDate()) months -= 1;
        months = Math.max(0, months);
        var years = Math.floor(months / 12);
        var rem = months % 12;
        var badge;
        var tone;
        if (months < 12) {
            badge = '新同事';
            tone = 'new';
        } else if (months < 36) {
            badge = '成长中';
            tone = 'grow';
        } else if (months < 60) {
            badge = '资深';
            tone = 'senior';
        } else {
            badge = '元老';
            tone = 'veteran';
        }
        return {
            months: months,
            years: years,
            rem: rem,
            text: years > 0 ? years + ' 年' + (rem ? ' ' + rem + ' 个月' : '') : months + ' 个月',
            badge: badge,
            tone: tone,
            isNew: months < 12,
        };
    }

    var LEVELS = [
        { key: 'dust', name: '星尘', min: 0, max: 50, grad: 'g8' },
        { key: 'orbit', name: '星轨', min: 50, max: 150, grad: 'g4' },
        { key: 'ring', name: '星环', min: 150, max: 300, grad: 'g1' },
        { key: 'nebula', name: '星云', min: 300, max: 600, grad: 'g6' },
        { key: 'galaxy', name: '星河', min: 600, max: null, grad: 'g7' },
    ];

    // 成长里程：每 10 积分 = 1 公里
    function growth(user) {
        var km = Math.round((user.year / 10) * 10) / 10;
        var idx = 0;
        for (var i = 0; i < LEVELS.length; i++) {
            if (km >= LEVELS[i].min) idx = i;
        }
        var cur = LEVELS[idx];
        var next = LEVELS[idx + 1] || null;
        var progress = next ? Math.min(100, Math.round(((km - cur.min) / (next.min - cur.min)) * 100)) : 100;
        return {
            km: km,
            level: cur,
            next: next,
            progress: progress,
            remain: next ? Math.max(0, Math.round((next.min - km) * 10) / 10) : 0,
        };
    }

    function userById(state, id) {
        for (var i = 0; i < state.users.length; i++) {
            if (state.users[i].id === id) return state.users[i];
        }
        return null;
    }

    function me(state) {
        return userById(state, state.meId);
    }

    function current(state) {
        return {
            company: state.company,
            user: me(state),
        };
    }

    // 对外可见的主页信息（隐私规则集中在这里，接后端时同样只返回这些字段）
    function publicProfile(state, id) {
        var u = userById(state, id);
        if (!u) return null;
        var isMe = u.id === state.meId;
        return {
            id: u.id,
            name: u.name,
            avatarText: u.avatarText,
            avatarGrad: u.avatarGrad,
            dept: u.dept,
            title: u.title,
            joinDate: u.joinDate,
            tenure: tenure(u.joinDate),
            bio: u.bio || '',
            tags: u.tags || [],
            location: u.location || '',
            empNo: u.empNo || '',
            history: u.history,
            isMe: isMe,
            // 隐私：当前积分与本年度累计仅本人可见
            available: isMe ? u.available : null,
            year: isMe ? u.year : null,
            honors: state.honors.filter(function (h) {
                return h.userId === u.id;
            }),
            growth: isMe ? growth(u) : null,
        };
    }

    /* ---------------- 活动 ---------------- */

    // Registration ends at the activity start. Re-evaluate when confirming, even on a stale screen.
    function eligibility(a) {
        if (a.joinedByMe) return { status: 'joined', label: '已报名' };
        if (!Number.isFinite(a.startTs) || Date.now() >= a.startTs) return { status: 'closed', label: '已截止' };
        if (a.status !== 'open') return { status: a.status, label: a.status === 'soon' ? '即将开放' : '暂未开放' };
        if (a.joined >= a.capacity) return { status: 'full', label: '名额已满' };
        return { status: 'open', label: '报名中' };
    }

    function activityCard(state, a) {
        var gate = eligibility(a);
        var joined = a.joined;
        return {
            id: a.id,
            title: a.title,
            subtitle: a.subtitle,
            cat: a.cat,
            grad: a.grad,
            icon: a.icon,
            start: a.start,
            end: a.end,
            place: a.place,
            points: a.points,
            capacity: a.capacity,
            joined: joined,
            percent: Math.min(100, Math.round((joined / a.capacity) * 100)),
            status: gate.status,
            statusLabel: gate.label,
            hot: a.hot,
            joinedByMe: a.joinedByMe,
            tags: a.tags,
            dateText: a.start.slice(5, 10).replace('-', '.') + ' — ' + a.end.slice(5, 10).replace('-', '.'),
        };
    }

    function activities(state, cat) {
        var list = state.activities.slice();
        if (cat && cat !== '全部') {
            list = list.filter(function (a) {
                return a.cat === cat;
            });
        }
        return list.map(function (a) {
            return activityCard(state, a);
        });
    }

    function activity(state, id) {
        var a = null;
        for (var i = 0; i < state.activities.length; i++) {
            if (state.activities[i].id === id) a = state.activities[i];
        }
        if (!a) return null;
        var card = activityCard(state, a);
        card.webAttendance = a.webAttendance;
        card.intro = a.intro;
        card.agenda = a.agenda;
        card.host = a.host;
        card.joinedCount = a.joined;
        return card;
    }

    // Web demo uses explicit attendance. Legacy registrations never grant points again.
    function trail(state, kind, item, delta, ref) {
        var events = state.participation || (state.participation = []);
        events.unshift({kind:kind,title:item.title || item.name,ref:ref || item.id,
          time:Date.now(),delta:delta,balance:me(state).available});
    }

    function attend(state,id) {
        var a = state.activities.find(function(x){return x.id===id;});
        if (!a || !a.joinedByMe || a.webAttendance !== 'pending')
            return {ok:false,msg:'没有待确认的报名'};
        a.webAttendance='done';
        trail(state,'模拟出席',a,0);
        return creditActivity(state,a,true);
    }

    function joinActivity(state, id, waitForAttendance) {
        var a = null;
        for (var i = 0; i < state.activities.length; i++) {
            if (state.activities[i].id === id) a = state.activities[i];
        }
        if (!a) return { ok: false, msg: '活动不存在' };
        var gate = eligibility(a);
        if (gate.status !== 'open') return { ok: false, msg: gate.label };
        var u = me(state);
        a.joinedByMe = true;
        a.joined += 1;
        if (waitForAttendance) {
            a.webAttendance='pending';
            trail(state,'报名',a,0);
            return { ok:true, points:0, msg:'报名成功，待模拟出席' };
        }
        return creditActivity(state,a,false);
    }

    function creditActivity(state,a,web) {
        var u=me(state);
        u.available += a.points;
        u.year += a.points;
        u.history += a.points;
        u.quarter += a.points;
        u.month += a.points;
        state.pointLogs.unshift({
            id: uid('pl'),
            delta: a.points,
            reason: (web?'出席「':'报名「') + a.title + '」',
            time: Date.now(),
            balance: u.available,
        });
        state.messages.unshift({
            id: uid('msg'),
            type: 'reward',
            title: (web?'出席确认 · +':'报名成功 · +') + a.points + ' 积分',
            body: '「' + a.title + '」积分已记入本地账单。',
            time: Date.now(),
            read: false,
            link: { page: 'activity', id: a.id },
            icon: 'check',
            grad: 'g4',
        });
        if(web) trail(state,'积分到账',a,a.points);
        return { ok: true, msg: '报名成功', points: a.points, activity: activityCard(state, a) };
    }

    /* ---------------- 通知 / 交流 ---------------- */

    function noticeCard(state, n) {
        var author = userById(state, n.authorId) || {};
        return {
            id: n.id,
            type: n.type,
            channel: n.channel,
            title: n.title || '',
            summary: n.summary || '',
            text: n.text || '',
            grad: n.grad,
            author: {
                id: n.authorId,
                name: n.authorName || author.name || '',
                title: n.authorTitle || author.title || '',
                avatarText: (n.authorName || author.name || '·').slice(0, 1),
                avatarGrad: author.avatarGrad || 'g1',
            },
            time: n.time,
            views: n.views || 0,
            likes: n.likes || 0,
            liked: !!n.liked,
            pinned: !!n.pinned,
            commentCount: (n.comments || []).length,
            attachment: n.attachments && n.attachments[0] ? n.attachments[0] : null,
        };
    }

    function notices(state, channel) {
        var list = state.notices.slice();
        if (channel) {
            list = list.filter(function (n) {
                return n.channel === channel;
            });
        }
        list.sort(function (a, b) {
            if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
            return b.time - a.time;
        });
        return list.map(function (n) {
            return noticeCard(state, n);
        });
    }

    function notice(state, id) {
        var n = null;
        for (var i = 0; i < state.notices.length; i++) {
            if (state.notices[i].id === id) n = state.notices[i];
        }
        if (!n) return null;
        var card = noticeCard(state, n);
        card.body = n.body || [];
        card.attachments = n.attachments || [];
        card.comments = (n.comments || []).map(function (c) {
            var u = userById(state, c.userId) || {};
            return {
                id: c.id,
                text: c.text,
                time: c.time,
                likes: c.likes || 0,
                liked: !!c.liked,
                isMine: c.userId === state.meId,
                user: {
                    id: c.userId,
                    name: u.name || '同事',
                    avatarText: u.avatarText || '·',
                    avatarGrad: u.avatarGrad || 'g2',
                    dept: u.dept || '',
                },
            };
        });
        if (state.noticeReadIds.indexOf(id) < 0) state.noticeReadIds.push(id);
        return card;
    }

    function toggleLike(state, id) {
        for (var i = 0; i < state.notices.length; i++) {
            if (state.notices[i].id === id) {
                var n = state.notices[i];
                n.liked = !n.liked;
                n.likes += n.liked ? 1 : -1;
                return { ok: true, liked: n.liked, likes: n.likes };
            }
        }
        return { ok: false };
    }

    function addComment(state, noticeId, text) {
        text = String(text || '').trim();
        if (!text) return { ok: false, msg: '说点什么吧' };
        for (var i = 0; i < state.notices.length; i++) {
            if (state.notices[i].id === noticeId) {
                var n = state.notices[i];
                var u = me(state);
                var c = {
                    id: uid('c'),
                    userId: u.id,
                    text: text,
                    time: Date.now(),
                    likes: 0,
                    liked: false,
                };
                if (!n.comments) n.comments = [];
                n.comments.push(c);
                return { ok: true, comment: { id: c.id, text: text, time: c.time, likes: 0, liked: false, isMine: true, user: { id: u.id, name: u.name, avatarText: u.avatarText, avatarGrad: u.avatarGrad, dept: u.dept } } };
            }
        }
        return { ok: false, msg: '内容不存在' };
    }

    function toggleCommentLike(state, noticeId, commentId) {
        for (var i = 0; i < state.notices.length; i++) {
            if (state.notices[i].id === noticeId) {
                var cs = state.notices[i].comments || [];
                for (var j = 0; j < cs.length; j++) {
                    if (cs[j].id === commentId) {
                        cs[j].liked = !cs[j].liked;
                        cs[j].likes += cs[j].liked ? 1 : -1;
                        return { ok: true, liked: cs[j].liked, likes: cs[j].likes };
                    }
                }
            }
        }
        return { ok: false };
    }

    /* ---------------- 奖品 ---------------- */

    function rewardCard(r) {
        return {
            id: r.id,
            name: r.name,
            cat: r.cat,
            grad: r.grad,
            icon: r.icon,
            points: r.points,
            stock: r.stock,
            total: r.total,
            hot: r.hot,
            soldOut: r.stock <= 0,
            stockText: r.stock <= 0 ? '已兑完' : '仅剩 ' + r.stock + ' 件',
            percent: Math.min(100, Math.round(((r.total - r.stock) / r.total) * 100)),
        };
    }

    function rewards(state, cat, sort) {
        var list = state.rewards.slice();
        if (cat && cat !== '全部') {
            list = list.filter(function (r) {
                return r.cat === cat;
            });
        }
        if (sort === 'points') list.sort(function (a, b) { return a.points - b.points; });
        else if (sort === 'stock') list.sort(function (a, b) { return b.stock - a.stock; });
        else list.sort(function (a, b) { return (b.hot ? 1 : 0) - (a.hot ? 1 : 0); });
        return list.map(rewardCard);
    }

    function reward(state, id) {
        for (var i = 0; i < state.rewards.length; i++) {
            if (state.rewards[i].id === id) {
                var r = state.rewards[i];
                var card = rewardCard(r);
                card.desc = r.desc;
                card.rules = r.rules;
                card.valid = r.valid;
                card.pickup = r.pickup;
                return card;
            }
        }
        return null;
    }

    function redeem(state, id) {
        var r = null;
        for (var i = 0; i < state.rewards.length; i++) {
            if (state.rewards[i].id === id) r = state.rewards[i];
        }
        if (!r) return { ok: false, msg: '奖品不存在' };
        if (r.stock <= 0) return { ok: false, msg: '这件奖品已经兑完了' };
        var u = me(state);
        if (u.available < r.points) return { ok: false, msg: '积分还差 ' + (r.points - u.available) + ' 分' };
        u.available -= r.points;
        r.stock -= 1;
        var rd = {
            id: uid('rd'),
            rewardId: r.id,
            name: r.name,
            grad: r.grad,
            points: r.points,
            code: code(),
            status: 'pending',
            time: Date.now(),
            expire: Date.now() + (parseInt(r.valid, 10) || 30) * DAY,
            pickup: r.pickup,
        };
        state.redemptions.unshift(rd);
        trail(state, "兑换", r, -r.points,rd.id);
        state.pointLogs.unshift({
            id: uid('pl'),
            delta: -r.points,
            reason: '兑换「' + r.name + '」',
            time: Date.now(),
            balance: u.available,
        });
        state.messages.unshift({
            id: uid('msg'),
            type: 'pickup',
            title: '兑换成功 · 兑换码已生成',
            body: '「' + r.name + '」兑换码 ' + rd.code + '，请到' + r.pickup + '出示。',
            time: Date.now(),
            read: false,
            link: { page: 'records', id: rd.id },
            icon: 'gift',
            grad: 'g4',
        });
        return { ok: true, redemption: rd, balance: u.available, stock: r.stock };
    }

    function records(state) {
        var logs = state.pointLogs.slice();
        var rds = state.redemptions.slice();
        return {
            logs: logs,
            redemptions: rds.map(function (r) {
                return Object.assign({}, r, {
                    statusText: r.status === 'pending' ? '待领取' : r.status === 'done' ? '已领取' : '已过期',
                });
            }),
            stats: {
                earned: logs.filter(function (l) { return l.delta > 0; }).reduce(function (s, l) { return s + l.delta; }, 0),
                spent: Math.abs(logs.filter(function (l) { return l.delta < 0; }).reduce(function (s, l) { return s + l.delta; }, 0)),
            },
        };
    }

    /* ---------------- 排行榜 ---------------- */

    function leaderboard(state, scope) {
        scope = scope || 'quarter';
        var key = scope === 'month' ? 'month' : 'quarter';
        var list = state.users
            .slice()
            .sort(function (a, b) {
                return b[key] - a[key];
            })
            .map(function (u, i) {
                return {
                    rank: i + 1,
                    id: u.id,
                    name: u.name,
                    avatarText: u.avatarText,
                    avatarGrad: u.avatarGrad,
                    dept: u.dept,
                    title: u.title,
                    points: u[key],
                    isMe: u.id === state.meId,
                };
            });
        var total = list.length;
        var cutoff = Math.max(3, Math.ceil(total * 0.3));
        var mine = null;
        for (var i = 0; i < list.length; i++) {
            if (list[i].isMe) mine = list[i];
        }
        return {
            scope: key,
            total: total,
            cutoff: cutoff,
            percent: 30,
            list: list.slice(0, cutoff),
            mine: mine,
            inTop: mine ? mine.rank <= cutoff : false,
            scopeLabel: key === 'month' ? '本月' : '本季度',
            scopeHint: key === 'month' ? '每月 1 日重新统计' : '每季度首日重新统计，积分不清零',
        };
    }

    /* ---------------- 消息 ---------------- */

    function messages(state) {
        var list = state.messages.slice().sort(function (a, b) {
            return b.time - a.time;
        });
        return {
            list: list,
            unread: list.filter(function (m) {
                return !m.read;
            }).length,
        };
    }

    function readMessage(state, id) {
        for (var i = 0; i < state.messages.length; i++) {
            if (state.messages[i].id === id) {
                state.messages[i].read = true;
                return { ok: true, unread: messages(state).unread };
            }
        }
        return { ok: false };
    }

    function readAll(state) {
        state.messages.forEach(function (m) {
            m.read = true;
        });
        return { ok: true, unread: 0 };
    }

    /* ---------------- 个人资料 / 荣誉 ---------------- */

    var EDITABLE = ['name', 'dept', 'title', 'phone', 'email', 'bio', 'location', 'tags', 'skills'];

    function updateProfile(state, patch) {
        var u = me(state);
        EDITABLE.forEach(function (k) {
            if (patch[k] !== undefined) u[k] = patch[k];
        });
        if (patch.avatarText) u.avatarText = patch.avatarText;
        if (patch.avatarGrad) u.avatarGrad = patch.avatarGrad;
        return { ok: true, user: u };
    }

    function addHonor(state, payload) {
        var h = {
            id: uid('hn'),
            userId: state.meId,
            kind: payload.kind || 'title',
            name: payload.name,
            level: payload.level || '',
            issuer: payload.issuer || '',
            date: payload.date || new Date().toISOString().slice(0, 10),
            grad: payload.grad || 'g1',
            image: payload.image || '',
        };
        state.honors.unshift(h);
        return { ok: true, honor: h };
    }

    function removeHonor(state, id) {
        state.honors = state.honors.filter(function (h) {
            return h.id !== id;
        });
        return { ok: true };
    }

    /* ---------------- 管理端 ---------------- */

    function isAdmin(state) {
        var u = me(state);
        return !!u && u.role === 'admin';
    }

    function publishNotice(state, payload) {
        var isMoment = payload.type === 'moment';
        // 公告（图文 / 文件）只有管理员能发；交流室的一句话动态所有成员都可以发
        if (!isMoment && !isAdmin(state)) return { ok: false, msg: '没有权限' };
        var u = me(state);
        var n = {
            id: uid('nt'),
            type: payload.type || 'moment',
            channel: isMoment ? 'chat' : 'announce',
            title: payload.title || '',
            summary: payload.summary || '',
            text: payload.text || '',
            grad: payload.grad || 'g6',
            authorId: u.id,
            authorName: u.name,
            authorTitle: u.title,
            time: Date.now(),
            views: 0,
            likes: 0,
            liked: false,
            pinned: !!payload.pinned,
            body: payload.body || [],
            attachments: payload.attachments || [],
            comments: [],
        };
        state.notices.unshift(n);
        return { ok: true, notice: n };
    }

    function saveReward(state, payload) {
        if (!isAdmin(state)) return { ok: false, msg: '没有权限' };
        if (payload.id) {
            for (var i = 0; i < state.rewards.length; i++) {
                if (state.rewards[i].id === payload.id) {
                    Object.assign(state.rewards[i], payload);
                    return { ok: true, reward: state.rewards[i] };
                }
            }
        }
        var r = {
            id: uid('rw'),
            name: payload.name,
            cat: payload.cat || '实物',
            grad: payload.grad || 'g1',
            icon: payload.icon || 'gift',
            points: Number(payload.points) || 100,
            stock: Number(payload.stock) || 0,
            total: Number(payload.stock) || 0,
            desc: payload.desc || '',
            rules: payload.rules || ['兑换后请到前台领取'],
            valid: payload.valid || '30 天',
            pickup: payload.pickup || '1F 前台',
            hot: !!payload.hot,
        };
        state.rewards.unshift(r);
        return { ok: true, reward: r };
    }

    function grantPoints(state, payload) {
        if (!isAdmin(state)) return { ok: false, msg: '没有权限' };
        var target = userById(state, payload.userId);
        if (!target) return { ok: false, msg: '成员不存在' };
        var amount = Number(payload.amount) || 0;
        if (amount <= 0) return { ok: false, msg: '积分需要大于 0' };
        target.available += amount;
        target.year += amount;
        target.history += amount;
        target.quarter += amount;
        target.month += amount;
        if (target.id === state.meId) {
            state.pointLogs.unshift({
                id: uid('pl'),
                delta: amount,
                reason: payload.reason || '管理员发放',
                time: Date.now(),
                balance: target.available,
            });
        }
        state.messages.unshift({
            id: uid('msg'),
            type: 'admin',
            title: '管理员发放了 ' + amount + ' 积分',
            body: payload.reason || '感谢你的付出。',
            time: Date.now(),
            read: false,
            link: { page: 'records', id: '' },
            icon: 'sparkle',
            grad: 'g7',
        });
        return { ok: true, user: target, amount: amount };
    }

    function verifyCode(state, v) {
        if (!isAdmin(state)) return { ok: false, msg: '没有权限' };
        var c = String(v || '').trim().toUpperCase();
        for (var i = 0; i < state.redemptions.length; i++) {
            var r = state.redemptions[i];
            if (r.code.toUpperCase() === c) {
                if (r.status === 'done') return { ok: false, msg: '这个兑换码已经核销过了' };
                r.status = 'done';
                r.usedAt = Date.now();
                state.messages.unshift({
                    id: uid('msg'),
                    type: 'pickup',
                    title: '兑换码已核销',
                    body: '「' + r.name + '」已在' + r.pickup + '完成领取。',
                    time: Date.now(),
                    read: false,
                    link: { page: 'records', id: r.id },
                    icon: 'check',
                    grad: 'g4',
                });
                return { ok: true, redemption: r };
            }
        }
        return { ok: false, msg: '兑换码不存在' };
    }

    function sendFeedback(state, payload) {
        var f = {
            id: uid('fb'),
            type: payload.type || '建议',
            text: payload.text,
            contact: payload.contact || '',
            time: Date.now(),
            status: '待处理',
        };
        state.feedbacks.unshift(f);
        state.messages.unshift({
            id: uid('msg'),
            type: 'system',
            title: '反馈已提交',
            body: '我们会在 2 个工作日内通过站内消息回复你。',
            time: Date.now(),
            read: false,
            link: { page: 'support', id: '' },
            icon: 'shield',
            grad: 'g8',
        });
        return { ok: true, feedback: f };
    }

    function switchUser(state, id) {
        if (!userById(state, id)) return { ok: false };
        state.meId = id;
        return { ok: true, user: me(state) };
    }

    /* ---------------- 个人工作台 ---------------- */

    function p2(n) {
        return n < 10 ? '0' + n : '' + n;
    }

    function dstr(d) {
        return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
    }

    function todayStr() {
        return dstr(new Date());
    }

    function toMin(hhmm) {
        var p = String(hhmm || '09:00').split(':');
        return (Number(p[0]) || 0) * 60 + (Number(p[1]) || 0);
    }

    function toHHMM(min) {
        min = Math.max(0, Math.min(24 * 60 - 1, Math.round(min)));
        return p2(Math.floor(min / 60)) + ':' + p2(min % 60);
    }

    function byStart(a, b) {
        return toMin(a.start) - toMin(b.start);
    }

    function scheduleCard(s) {
        return {
            id: s.id,
            date: s.date,
            start: s.start,
            end: s.end,
            title: s.title,
            place: s.place || '',
            type: s.type || 'work',
            color: s.color || 'g1',
            done: !!s.done,
            duration: toMin(s.end) - toMin(s.start),
        };
    }

    function goalProgress(g) {
        var ms = g.milestones || [];
        if (!ms.length) return 0;
        var done = ms.filter(function (m) {
            return m.done;
        }).length;
        return Math.round((done / ms.length) * 100);
    }

    function goalCard(g) {
        var ms = (g.milestones || []).map(function (m) {
            return { id: m.id, text: m.text, done: !!m.done };
        });
        var p = goalProgress(g);
        return {
            id: g.id,
            title: g.title,
            desc: g.desc || '',
            deadline: g.deadline,
            grad: g.grad || 'g1',
            milestones: ms,
            progress: p,
            doneCount: ms.filter(function (m) {
                return m.done;
            }).length,
            status: p >= 100 ? 'done' : p > 0 ? 'doing' : 'new',
            daysLeft: Math.ceil((new Date(String(g.deadline).replace(/-/g, '/')) - new Date()) / 86400000),
        };
    }

    function wb(state) {
        var w = state.workbench;
        var t = todayStr();
        var list = w.schedules
            .filter(function (s) {
                return s.date === t;
            })
            .sort(byStart)
            .map(scheduleCard);

        var goals = w.goals.map(goalCard);
        var avg = goals.length
            ? Math.round(
                  goals.reduce(function (sum, g) {
                      return sum + g.progress;
                  }, 0) / goals.length
              )
            : 0;

        // 最近 7 天的安排密度（用于首页"本周节奏"）
        var week = [];
        for (var i = 6; i >= 0; i--) {
            var d = new Date();
            d.setDate(d.getDate() - i);
            var ds = dstr(d);
            var count = w.schedules.filter(function (s) {
                return s.date === ds;
            }).length;
            var doneTasks = w.tasks.filter(function (x) {
                return x.status === 'done' && x.due === ds;
            }).length;
            week.push({ date: ds, label: '日一二三四五六'.charAt(d.getDay()), count: count, done: doneTasks });
        }

        var d0 = new Date();
        var weekday = '日一二三四五六'.charAt(d0.getDay());

        return {
            today: t,
            todayText: d0.getMonth() + 1 + ' 月 ' + d0.getDate() + ' 日 · 周' + weekday,
            greeting: d0.getHours() < 11 ? '早上好' : d0.getHours() < 14 ? '中午好' : d0.getHours() < 18 ? '下午好' : '晚上好',
            schedules: list,
            next: list.filter(function (s) {
                return !s.done;
            })[0] || null,
            goals: goals,
            counts: {
                schedule: list.length,
                scheduleLeft: list.filter(function (s) {
                    return !s.done;
                }).length,
                doing: w.tasks.filter(function (x) {
                    return x.status === 'doing';
                }).length,
                todo: w.todos.filter(function (x) {
                    return !x.done;
                }).length,
                focusMinutes: w.focus.todayMinutes,
                focusCount: w.focus.todayCount,
                goalAvg: avg,
                goalDoing: goals.filter(function (g) {
                    return g.status !== 'done';
                }).length,
                favorites: w.favorites.length,
            },
            week: week,
            focus: {
                todayCount: w.focus.todayCount,
                todayMinutes: w.focus.todayMinutes,
                streak: w.focus.streak,
            },
        };
    }

    function calendar(state, year, month) {
        var now = new Date();
        year = year || now.getFullYear();
        month = month || now.getMonth() + 1;
        var first = new Date(year, month - 1, 1);
        var startWeek = first.getDay();
        var cells = [];
        var start = new Date(year, month - 1, 1 - startWeek);

        for (var i = 0; i < 42; i++) {
            var d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
            var ds = dstr(d);
            var items = state.workbench.schedules.filter(function (s) {
                return s.date === ds;
            }).sort(byStart);
            cells.push({
                date: ds,
                day: d.getDate(),
                inMonth: d.getMonth() === month - 1,
                isToday: ds === todayStr(),
                count: items.length,
                dots: items.slice(0, 3).map(function (s) {
                    return s.color || 'g1';
                }),
            });
        }

        var lastRow = cells.slice(35, 42);
        if (
            lastRow.every(function (c) {
                return !c.inMonth;
            })
        ) {
            cells = cells.slice(0, 35);
        }

        return {
            year: year,
            month: month,
            title: year + ' 年 ' + month + ' 月',
            weekdays: ['日', '一', '二', '三', '四', '五', '六'],
            cells: cells,
        };
    }

    function schedulesOf(state, date) {
        return state.workbench.schedules
            .filter(function (s) {
                return !date || s.date === date;
            })
            .sort(byStart)
            .map(scheduleCard);
    }

    function addSchedule(state, p) {
        if (!p.title || !String(p.title).trim()) return { ok: false, msg: '请填写日程标题' };
        var s = {
            id: uid('sc'),
            date: p.date || todayStr(),
            start: p.start || '09:00',
            end: p.end || toHHMM(toMin(p.start || '09:00') + 60),
            title: String(p.title).trim(),
            place: p.place || '',
            type: p.type || 'work',
            color: p.color || 'g1',
            done: false,
        };
        state.workbench.schedules.push(s);
        return { ok: true, schedule: scheduleCard(s) };
    }

    function updateSchedule(state, id, patch) {
        var s = state.workbench.schedules.filter(function (x) {
            return x.id === id;
        })[0];
        if (!s) return { ok: false };
        Object.assign(s, patch);
        return { ok: true, schedule: scheduleCard(s) };
    }

    function toggleSchedule(state, id) {
        var s = state.workbench.schedules.filter(function (x) {
            return x.id === id;
        })[0];
        if (!s) return { ok: false };
        s.done = !s.done;
        return { ok: true, schedule: scheduleCard(s) };
    }

    function removeSchedule(state, id) {
        state.workbench.schedules = state.workbench.schedules.filter(function (x) {
            return x.id !== id;
        });
        return { ok: true };
    }

    /**
     * 导入日程：解析 "09:00 产品评审" / "10:00-11:30 方案讨论" / 纯文本（自动顺排）
     * 与已有日程冲突时每次顺延 30 分钟，直到找到空档
     */
    function planImport(state, payload) {
        var date = payload.date || todayStr();
        var raw = String(payload.text || '')
            .split(/\n+/)
            .map(function (l) {
                return l.trim();
            })
            .filter(Boolean);

        var parsed = [];
        var cursor = 9 * 60;
        raw.forEach(function (line) {
            var m = line.match(/^(\d{1,2})[:：](\d{2})(?:\s*[-~到至]\s*(\d{1,2})[:：](\d{2}))?\s*(.+)$/);
            if (m) {
                var s = Number(m[1]) * 60 + Number(m[2]);
                var e = m[3] ? Number(m[3]) * 60 + Number(m[4]) : s + 60;
                parsed.push({ title: m[5].trim(), start: s, end: e, auto: false });
                cursor = Math.max(cursor, e);
            } else {
                parsed.push({ title: line, start: cursor, end: cursor + 60, auto: true });
                cursor += 60;
            }
        });

        var existing = state.workbench.schedules.filter(function (s) {
            return s.date === date;
        });

        var planned = [];
        parsed.forEach(function (item) {
            var start = item.start;
            var end = item.end;
            var shifted = 0;
            var clash = function () {
                return existing.concat(planned).some(function (s) {
                    return start < toMin(s.end) && end > toMin(s.start);
                });
            };
            while (clash() && shifted < 40) {
                start += 30;
                end += 30;
                shifted += 30;
            }
            planned.push({
                title: item.title,
                start: toHHMM(start),
                end: toHHMM(end),
                auto: item.auto,
                shifted: shifted > 0,
                shiftedBy: shifted,
            });
        });

        return {
            date: date,
            items: planned,
            conflicts: planned.filter(function (p) {
                return p.shifted;
            }).length,
            autoCount: planned.filter(function (p) {
                return p.auto;
            }).length,
        };
    }

    function applyImport(state, payload) {
        var plan = planImport(state, payload);
        plan.items.forEach(function (it, i) {
            state.workbench.schedules.push({
                id: uid('sc'),
                date: plan.date,
                start: it.start,
                end: it.end,
                title: it.title,
                place: '',
                type: 'import',
                color: ['g1', 'g5', 'g6', 'g4', 'g7'][i % 5],
                done: false,
            });
        });
        return { ok: true, count: plan.items.length, conflicts: plan.conflicts };
    }

    function importFromActivities(state, date) {
        var acts = state.activities.filter(function (a) {
            return a.joinedByMe;
        });
        var lines = acts
            .map(function (a) {
                var t = String(a.start).split(' ')[1] || '09:00';
                return t + ' ' + a.title;
            })
            .join('\n');
        return { text: lines, count: acts.length };
    }

    /* ---------------- 目标 ---------------- */
    function addGoal(state, p) {
        if (!p.title || !String(p.title).trim()) return { ok: false, msg: '请填写目标' };
        var g = {
            id: uid('gl'),
            title: String(p.title).trim(),
            desc: p.desc || '',
            deadline: p.deadline || '',
            grad: p.grad || 'g1',
            milestones: (p.milestones || []).filter(Boolean).map(function (t, i) {
                return { id: uid('m'), text: t, done: false };
            }),
        };
        state.workbench.goals.unshift(g);
        return { ok: true, goal: goalCard(g) };
    }

    function toggleMilestone(state, goalId, mid) {
        var g = state.workbench.goals.filter(function (x) {
            return x.id === goalId;
        })[0];
        if (!g) return { ok: false };
        g.milestones.forEach(function (m) {
            if (m.id === mid) m.done = !m.done;
        });
        return { ok: true, goal: goalCard(g) };
    }

    function removeGoal(state, id) {
        state.workbench.goals = state.workbench.goals.filter(function (g) {
            return g.id !== id;
        });
        return { ok: true };
    }

    /* ---------------- 任务 ---------------- */
    var NEXT_STATUS = { todo: 'doing', doing: 'done', done: 'todo' };

    function taskCard(t) {
        return {
            id: t.id,
            title: t.title,
            priority: t.priority,
            status: t.status,
            due: t.due,
            tag: t.tag || '',
            project: t.project || '',
            overdue: t.status !== 'done' && t.due < todayStr(),
            dueText: t.due === todayStr() ? '今天' : t.due,
        };
    }

    function tasks(state) {
        var all = state.workbench.tasks.map(taskCard);
        return {
            todo: all.filter(function (t) {
                return t.status === 'todo';
            }),
            doing: all.filter(function (t) {
                return t.status === 'doing';
            }),
            done: all.filter(function (t) {
                return t.status === 'done';
            }),
            total: all.length,
        };
    }

    function addTask(state, p) {
        if (!p.title || !String(p.title).trim()) return { ok: false, msg: '请填写任务' };
        var t = {
            id: uid('tk'),
            title: String(p.title).trim(),
            priority: p.priority || 'mid',
            status: p.status || 'todo',
            due: p.due || todayStr(),
            tag: p.tag || '',
            project: p.project || '',
        };
        state.workbench.tasks.unshift(t);
        return { ok: true, task: taskCard(t) };
    }

    function cycleTask(state, id) {
        var t = state.workbench.tasks.filter(function (x) {
            return x.id === id;
        })[0];
        if (!t) return { ok: false };
        t.status = NEXT_STATUS[t.status] || 'todo';
        return { ok: true, task: taskCard(t) };
    }

    function removeTask(state, id) {
        state.workbench.tasks = state.workbench.tasks.filter(function (x) {
            return x.id !== id;
        });
        return { ok: true };
    }

    /* ---------------- 待办 ---------------- */
    function todos(state) {
        var all = state.workbench.todos;
        return {
            open: all.filter(function (t) {
                return !t.done;
            }),
            done: all.filter(function (t) {
                return t.done;
            }),
        };
    }

    function addTodo(state, text) {
        text = String(text || '').trim();
        if (!text) return { ok: false };
        var t = { id: uid('td'), text: text, done: false, important: false, date: todayStr() };
        state.workbench.todos.unshift(t);
        return { ok: true, todo: t };
    }

    function toggleTodo(state, id, field) {
        var t = state.workbench.todos.filter(function (x) {
            return x.id === id;
        })[0];
        if (!t) return { ok: false };
        if (field === 'important') t.important = !t.important;
        else t.done = !t.done;
        return { ok: true, todo: t };
    }

    function removeTodo(state, id) {
        state.workbench.todos = state.workbench.todos.filter(function (x) {
            return x.id !== id;
        });
        return { ok: true };
    }

    /* ---------------- 收藏夹 ---------------- */
    var FAV_TYPES = { link: '链接', table: '表格', image: '图片', file: '文件' };

    function favorites(state, type) {
        var list = state.workbench.favorites.slice();
        if (type && type !== '全部') {
            list = list.filter(function (f) {
                return FAV_TYPES[f.type] === type;
            });
        }
        return list.sort(function (a, b) {
            return b.time - a.time;
        });
    }

    function addFavorite(state, p) {
        if (!p.title || !String(p.title).trim()) return { ok: false, msg: '请填写标题' };
        var f = {
            id: uid('fv'),
            type: p.type || 'link',
            title: String(p.title).trim(),
            url: p.url || '',
            note: p.note || '',
            time: Date.now(),
        };
        state.workbench.favorites.unshift(f);
        return { ok: true, favorite: f };
    }

    function removeFavorite(state, id) {
        state.workbench.favorites = state.workbench.favorites.filter(function (f) {
            return f.id !== id;
        });
        return { ok: true };
    }

    /* ---------------- 番茄钟 ---------------- */
    function focusInfo(state) {
        var f = state.workbench.focus;
        return {
            todayCount: f.todayCount,
            todayMinutes: f.todayMinutes,
            streak: f.streak,
            records: f.records.slice(0, 6),
        };
    }

    function recordFocus(state, minutes, label) {
        var f = state.workbench.focus;
        f.todayCount += 1;
        f.todayMinutes += minutes;
        f.records.unshift({ id: uid('fc'), minutes: minutes, label: label || '专注', time: Date.now() });
        f.records = f.records.slice(0, 30);
        return { ok: true, focus: focusInfo(state) };
    }

    /* ---------------- 企业文化 ---------------- */
    function motivationOf(state) {
        var m = state.motivation;
        var idx = (state.quoteIndex || 0) % m.quotes.length;
        return {
            quote: m.quotes[idx],
            index: idx,
            total: m.quotes.length,
            care: m.care,
        };
    }

    function nextQuote(state) {
        state.quoteIndex = ((state.quoteIndex || 0) + 1) % state.motivation.quotes.length;
        return motivationOf(state);
    }

    /* ---------------- 首页聚合 ---------------- */

    function hall(state) {
        var u = me(state);
        var ongoing = state.activities.filter(function (a) {
            return a.startTs > Date.now() && (a.status === 'open' || a.status === 'soon');
        });
        var upcoming = ongoing.slice().sort(function (a, b) {
            return a.startTs - b.startTs;
        })[0];
        var board = leaderboard(state, 'quarter');
        return {
            company: state.company,
            user: {
                name: u.name,
                avatarText: u.avatarText,
                avatarGrad: u.avatarGrad,
                dept: u.dept,
                available: u.available,
            },
            announcements: notices(state, 'announce').filter(function (n) {
                return n.pinned;
            }),
            hot: ongoing
                .slice()
                .sort(function (a, b) {
                    return b.joined / b.capacity - a.joined / a.capacity;
                })
                .slice(0, 3)
                .map(function (a) {
                    return activityCard(state, a);
                }),
            list: activities(state, '全部'),
            stats: {
                openCount: ongoing.length,
                joinedCount: state.activities.filter(function (a) {
                    return a.joinedByMe;
                }).length,
                myRank: board.mine ? board.mine.rank : 0,
                totalPeople: board.total,
            },
            upcoming: upcoming ? activityCard(state, upcoming) : null,
            unread: messages(state).unread,
        };
    }

    /* ---------------- 组装 ---------------- */

    function bootstrap(state) {
        return {
            company: state.company,
            me_profile: me(state),
            me_public: publicProfile(state, state.meId),
            growth: growth(me(state)),
            tenure: tenure(me(state).joinDate),
            isAdmin: isAdmin(state),
            unread: messages(state).unread,
            hall: hall(state),
            wb: wb(state),
            motivation: motivationOf(state),
        };
    }

    return {
        createState: function (seed) {
            // seed 既可以是对象，也可以是返回对象的工厂函数
            return clone(typeof seed === 'function' ? seed() : seed);
        },
        save: clone,
        tenure: tenure,
        growth: growth,
        levels: LEVELS,
        userById: userById,
        me: me,
        current: current,
        publicProfile: publicProfile,
        hall: hall,
        activities: activities,
        activity: activity,
        attend: attend,
        joinActivity: joinActivity,
        notices: notices,
        notice: notice,
        toggleLike: toggleLike,
        addComment: addComment,
        toggleCommentLike: toggleCommentLike,
        rewards: rewards,
        reward: reward,
        redeem: redeem,
        records: records,
        leaderboard: leaderboard,
        messages: messages,
        readMessage: readMessage,
        readAll: readAll,
        updateProfile: updateProfile,
        addHonor: addHonor,
        removeHonor: removeHonor,
        isAdmin: isAdmin,
        publishNotice: publishNotice,
        saveReward: saveReward,
        grantPoints: grantPoints,
        verifyCode: verifyCode,
        sendFeedback: sendFeedback,
        switchUser: switchUser,
        bootstrap: bootstrap,
        // 工作台
        wb: wb,
        calendar: calendar,
        schedulesOf: schedulesOf,
        addSchedule: addSchedule,
        updateSchedule: updateSchedule,
        toggleSchedule: toggleSchedule,
        removeSchedule: removeSchedule,
        planImport: planImport,
        applyImport: applyImport,
        importFromActivities: importFromActivities,
        addGoal: addGoal,
        toggleMilestone: toggleMilestone,
        removeGoal: removeGoal,
        tasks: tasks,
        addTask: addTask,
        cycleTask: cycleTask,
        removeTask: removeTask,
        todos: todos,
        addTodo: addTodo,
        toggleTodo: toggleTodo,
        removeTodo: removeTodo,
        favorites: favorites,
        addFavorite: addFavorite,
        removeFavorite: removeFavorite,
        focusInfo: focusInfo,
        recordFocus: recordFocus,
        motivationOf: motivationOf,
        nextQuote: nextQuote,
    };
});
