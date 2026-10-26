Component({
    options: {
        multipleSlots: true,
    },

    properties: {
        title: {
            type: String,
            value: '',
        },
        // light：头图上的白色文字；dark：浅底深色文字
        theme: {
            type: String,
            value: 'dark',
        },
        // 是否已经滚动到需要实心底色
        solid: {
            type: Boolean,
            value: true,
        },
        back: {
            type: Boolean,
            value: true,
        },
        // 是否输出占位块（普通页面需要，头图页不需要）
        placeholder: {
            type: Boolean,
            value: true,
        },
        // 固定在头图之上
        overlay: {
            type: Boolean,
            value: false,
        },
    },

    data: {
        sb: 20,
    },

    lifetimes: {
        attached() {
            const app = getApp();
            const sb = (app && app.globalData && app.globalData.statusBar) || 20;
            this.setData({ sb });
        },
    },

    methods: {
        onBack() {
            const pages = getCurrentPages();
            if (pages.length > 1) {
                wx.navigateBack();
            } else {
                wx.switchTab({ url: '/pages/hall/hall' });
            }
        },
    },
});
