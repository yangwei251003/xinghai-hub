const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        greeting: '你好',
        company: {},
        user: {},
        announcements: [],
        hot: [],
        list: [],
        filtered: [],
        stats: {},
        unread: 0,
        cats: ['全部', '培训', '团建', '公益', '竞赛', '福利'],
        cat: '全部',
        onlyMine: false,
        annIndex: 0,
        mot: { quote: { text: '', from: '' }, care: [] },
    },

    onLoad() {
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
        this.load();
    },

    onShow() {
        this.load();
        this.startQuoteTimer();
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().setData({ selected: 0 });
        }
    },

    onHide() {
        clearInterval(this.quoteTimer);
        this.quoteTimer = null;
    },

    onUnload() {
        clearInterval(this.quoteTimer);
        this.quoteTimer = null;
    },

    startQuoteTimer() {
        clearInterval(this.quoteTimer);
        // 企业文化不定期轮换：每 9 秒换一句
        this.quoteTimer = setInterval(() => {
            api.nextQuote().then((m) => this.setData({ mot: m }));
        }, 9000);
    },

    nextQuote() {
        util.vibrate();
        api.nextQuote().then((m) => this.setData({ mot: m }));
    },

    onPullDownRefresh() {
        this.load().then(() => wx.stopPullDownRefresh());
    },

    load() {
        api.motivation().then((m) => this.setData({ mot: m }));
        return api.hall().then((res) => {
            const hour = new Date().getHours();
            const greeting = hour < 6 ? '夜深了' : hour < 11 ? '早上好' : hour < 14 ? '中午好' : hour < 18 ? '下午好' : '晚上好';
            this.setData({
                greeting,
                company: res.company,
                user: res.user,
                announcements: res.announcements,
                hot: res.hot,
                list: res.list,
                stats: res.stats,
                unread: res.unread,
                filtered: this.filter(res.list, this.data.cat, this.data.onlyMine),
            });
        });
    },

    filter(list, cat, onlyMine) {
        return list.filter((a) => (cat === '全部' || a.cat === cat) && (!onlyMine || a.joinedByMe));
    },

    switchCat(e) {
        const cat = e.currentTarget.dataset.cat;
        util.vibrate();
        this.setData({ cat, filtered: this.filter(this.data.list, cat, this.data.onlyMine) });
    },

    toggleMine() {
        const onlyMine = !this.data.onlyMine;
        util.vibrate();
        this.setData({ onlyMine, filtered: this.filter(this.data.list, this.data.cat, onlyMine) });
    },

    onAnnChange(e) {
        this.setData({ annIndex: e.detail.current });
    },

    goAnnounce() {
        const n = this.data.announcements[this.data.annIndex];
        if (n) util.go('/pages/article-detail/article-detail?id=' + n.id);
    },

    goActivity(e) {
        util.go('/pages/activity-detail/activity-detail?id=' + e.currentTarget.dataset.id);
    },

    goMessages() {
        util.go('/pages/messages/messages');
    },

    goLeaderboard() {
        util.go('/pages/leaderboard/leaderboard');
    },

    goRecords() {
        util.go('/pages/records/records');
    },
});
