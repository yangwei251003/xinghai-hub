const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        isAdmin: false,
        tab: 'overview',
        tabs: [
            { k: 'overview', l: '概览' },
            { k: 'notice', l: '发布通知' },
            { k: 'reward', l: '奖品管理' },
            { k: 'grant', l: '发放积分' },
            { k: 'verify', l: '核销兑换' },
        ],
        stats: {},
        users: [],
        redemptions: [],
        rewards: [],
        grads: ['g1', 'g2', 'g4', 'g5', 'g6', 'g7', 'g8'],
        noticeTypes: [
            { k: 'article', l: '图文推文' },
            { k: 'file', l: '文件通知' },
            { k: 'moment', l: '一句话动态' },
        ],
        notice: { type: 'article', title: '', summary: '', body: '', grad: 'g6', pinned: false },
        reward: { name: '', cat: '实物', points: '120', stock: '20', pickup: '1F 前台', desc: '', grad: 'g1' },
        cats: ['实物', '权益', '服务'],
        grant: { userId: '', amount: '50', reason: '' },
        verifyCode: '',
        verifyResult: '',
        verifyOk: false,
        submitting: false,
    },

    onLoad() {
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
    },

    onShow() {
        this.load();
    },

    load() {
        api.me().then((d) => {
            this.setData({ isAdmin: d.isAdmin });
            if (!d.isAdmin) return;
            api.adminOverview().then((o) => {
                this.setData({
                    stats: o.stats,
                    users: o.users,
                    redemptions: o.redemptions,
                    rewards: o.rewards,
                    me: d.user,
                });
            });
        });
    },

    switchTab(e) {
        util.vibrate();
        this.setData({ tab: e.currentTarget.dataset.k });
    },

    /* ---------- 通知 ---------- */
    setNoticeType(e) {
        this.setData({ 'notice.type': e.currentTarget.dataset.k });
    },
    setNoticeGrad(e) {
        this.setData({ 'notice.grad': e.currentTarget.dataset.g });
    },
    togglePin() {
        this.setData({ 'notice.pinned': !this.data.notice.pinned });
    },
    onNoticeInput(e) {
        this.setData({ ['notice.' + e.currentTarget.dataset.field]: e.detail.value });
    },
    publishNotice() {
        const n = this.data.notice;
        if (!n.title.trim()) return util.toast('请填写标题');
        if (n.type !== 'moment' && !n.body.trim()) return util.toast('请填写正文');
        if (this.data.submitting) return;
        this.setData({ submitting: true });

        const body = n.body
            .split(/\n+/)
            .filter(Boolean)
            .map((line) => ({ type: 'p', text: line }));

        api
            .publishNotice({
                type: n.type,
                title: n.type === 'moment' ? '' : n.title.trim(),
                summary: n.summary.trim(),
                text: n.type === 'moment' ? n.body.trim() : '',
                grad: n.grad,
                pinned: n.pinned,
                body: n.type === 'moment' ? [] : body,
                attachments: n.type === 'file' ? [{ name: n.title.trim() + '.pdf', size: '1.2 MB', ext: 'PDF' }] : [],
            })
            .then((res) => {
                this.setData({ submitting: false });
                if (!res.ok) return util.toast(res.msg || '发布失败');
                util.vibrate();
                util.toast('已发布，成员将收到通知');
                this.setData({ notice: { type: 'article', title: '', summary: '', body: '', grad: 'g6', pinned: false } });
            });
    },

    /* ---------- 奖品 ---------- */
    onRewardInput(e) {
        this.setData({ ['reward.' + e.currentTarget.dataset.field]: e.detail.value });
    },
    setRewardCat(e) {
        this.setData({ 'reward.cat': e.currentTarget.dataset.cat });
    },
    setRewardGrad(e) {
        this.setData({ 'reward.grad': e.currentTarget.dataset.g });
    },
    saveReward() {
        const r = this.data.reward;
        if (!r.name.trim()) return util.toast('请填写奖品名称');
        api
            .saveReward({
                name: r.name.trim(),
                cat: r.cat,
                points: Number(r.points) || 100,
                stock: Number(r.stock) || 0,
                pickup: r.pickup || '1F 前台',
                desc: r.desc.trim(),
                grad: r.grad,
                icon: 'gift',
                rules: ['兑换后请到 ' + (r.pickup || '1F 前台') + ' 领取'],
                valid: '30 天',
            })
            .then((res) => {
                if (!res.ok) return util.toast(res.msg);
                util.vibrate();
                util.toast('已上架，库存实时同步');
                this.setData({ reward: { name: '', cat: '实物', points: '120', stock: '20', pickup: '1F 前台', desc: '', grad: 'g1' } });
                this.load();
            });
    },

    /* ---------- 积分 ---------- */
    pickUser(e) {
        util.vibrate();
        this.setData({ 'grant.userId': e.currentTarget.dataset.id });
    },
    onGrantInput(e) {
        this.setData({ ['grant.' + e.currentTarget.dataset.field]: e.detail.value });
    },
    quickAmount(e) {
        this.setData({ 'grant.amount': e.currentTarget.dataset.n });
    },
    grant() {
        const g = this.data.grant;
        if (!g.userId) return util.toast('请先选择成员');
        const amount = Number(g.amount);
        if (!amount || amount <= 0) return util.toast('请输入积分数量');
        api.grantPoints({ userId: g.userId, amount, reason: g.reason.trim() || '管理员发放' }).then((res) => {
            if (!res.ok) return util.toast(res.msg);
            util.vibrate();
            util.toast('已发放 ' + amount + ' 积分');
            this.setData({ 'grant.reason': '' });
            this.load();
        });
    },

    /* ---------- 核销 ---------- */
    onVerifyInput(e) {
        this.setData({ verifyCode: e.detail.value });
    },
    verify() {
        const code = (this.data.verifyCode || '').trim().toUpperCase();
        if (!code) return util.toast('请输入兑换码');
        api.verifyCode(code).then((res) => {
            if (res.ok) {
                util.vibrate();
                this.setData({
                    verifyResult: '核销成功 · ' + res.redemption.name + '\n该兑换码已标记为已领取，成员会收到核销通知。',
                    verifyOk: true,
                    verifyCode: '',
                });
                this.load();
            } else {
                this.setData({ verifyResult: res.msg || '核销失败', verifyOk: false });
            }
        });
    },
});
