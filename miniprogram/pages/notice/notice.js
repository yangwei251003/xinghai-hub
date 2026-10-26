const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
    data: {
        statusBar: 20,
        tab: 'announce',
        me: {},
        unread: 0,
        announce: [],
        chats: [],
        inputValue: '',
        emojiOpen: false,
        emojis: ['😄', '👍', '🎉', '❤️', '🔥', '👏'],
        sending: false,
    },

    onLoad() {
        this.setData({ statusBar: util.windowInfo().statusBarHeight || 20 });
    },

    onShow() {
        this.load();
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().setData({ selected: 1 });
        }
    },

    onPullDownRefresh() {
        this.load().then(() => wx.stopPullDownRefresh());
    },

    load() {
        const meData = api.snapshot();
        return Promise.all([api.me(), api.notices('announce'), api.notices('chat')]).then(([meRes, ann, chats]) => {
            this.setData({
                me: meRes.user,
                unread: meRes.unread,
                announce: ann,
                chats: chats.reverse(),
            });
            if (this.data.tab === 'chat') this.scrollToBottom();
        });
    },

    switchTab(e) {
        const tab = e.currentTarget.dataset.tab;
        util.vibrate();
        this.setData({ tab }, () => {
            if (tab === 'chat') this.scrollToBottom();
        });
    },

    scrollToBottom() {
        wx.pageScrollTo({ scrollTop: 99999, duration: 200 });
    },

    onInput(e) {
        this.setData({ inputValue: e.detail.value });
    },

    toggleEmoji() {
        this.setData({ emojiOpen: !this.data.emojiOpen });
    },

    pickEmoji(e) {
        this.setData({ inputValue: this.data.inputValue + e.currentTarget.dataset.emoji });
    },

    send() {
        const text = (this.data.inputValue || '').trim();
        if (!text) return util.toast('说点什么吧');
        if (this.data.sending) return;
        this.setData({ sending: true, inputValue: '', emojiOpen: false });
        api.publishNotice({ type: 'moment', text }).then((res) => {
            this.setData({ sending: false });
            if (!res.ok) return util.toast(res.msg || '发送失败');
            util.vibrate();
            this.load().then(() => this.scrollToBottom());
        });
    },

    likeChat(e) {
        api.likeNotice(e.currentTarget.dataset.id).then(() => this.load());
    },

    openNotice(e) {
        util.go('/pages/article-detail/article-detail?id=' + e.currentTarget.dataset.id);
    },

    goMessages() {
        util.go('/pages/messages/messages');
    },
});
