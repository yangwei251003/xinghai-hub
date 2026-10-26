const api = require('../../utils/api');
const util = require('../../utils/util');

const TARGET = {
    article: '/pages/article-detail/article-detail?id=',
    activity: '/pages/activity-detail/activity-detail?id=',
    records: '/pages/records/records',
    leaderboard: '/pages/leaderboard/leaderboard',
    support: '/pages/support/support',
};

Page({
    data: {
        statusBar: 20,
        list: [],
        unread: 0,
    },

    onLoad() {
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
        this.load();
    },

    onShow() {
        this.load();
    },

    load() {
        api.messages().then((d) => this.setData({ list: d.list, unread: d.unread }));
    },

    readAll() {
        api.readAll().then(() => {
            util.toast('已全部标记为已读');
            this.load();
        });
    },

    open(e) {
        const { id, page, link } = e.currentTarget.dataset;
        api.readMessage(id).then(() => {
            this.load();
            const url = TARGET[page];
            if (!url) return;
            if (url.indexOf('?id=') > 0) {
                if (link) util.go(url + link);
            } else {
                util.go(url);
            }
        });
    },
});
