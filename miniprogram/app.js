const api = require('./utils/api');
const util = require('./utils/util');

App({
    globalData: {
        appName: '星海科技 · 员工成长中心',
        statusBar: 20,
        navBar: 44,
        me: null,
        theme: 'violet',
    },

    onLaunch() {
        const info = util.windowInfo();
        this.globalData.statusBar = info.statusBarHeight || 20;
        api.bootstrap().then((state) => {
            this.globalData.me = state.me_profile;
        });
    },

    onShow() {
        // 冷启动后回到前台时刷新一次身份，保证切换演示身份后各页一致
        api.bootstrap().then((state) => {
            this.globalData.me = state.me_profile;
        });
    },
});
