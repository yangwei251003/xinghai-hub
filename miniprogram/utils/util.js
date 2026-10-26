/**
 * 通用工具：时间格式化、数字格式化、系统信息、轻交互
 */

function pad(n) {
    return n < 10 ? '0' + n : '' + n;
}

function relTime(ts) {
    const now = Date.now();
    const diff = now - ts;
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return Math.floor(diff / 60000) + ' 分钟前';
    if (diff < 86400000) return Math.floor(diff / 3600000) + ' 小时前';
    const d = new Date(ts);
    const today = new Date();
    const yesterday = new Date(today.getTime() - 86400000);
    if (d.toDateString() === yesterday.toDateString()) return '昨天 ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    if (d.getFullYear() === today.getFullYear()) return pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}

function fmtDate(ts, withTime) {
    const d = new Date(ts);
    const base = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    return withTime ? base + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) : base;
}

function fmtNum(n) {
    return String(n == null ? 0 : n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function fmtSize(size) {
    return size || '';
}

function windowInfo() {
    try {
        if (wx.getWindowInfo) return wx.getWindowInfo();
        return wx.getSystemInfoSync();
    } catch (e) {
        return { statusBarHeight: 20, windowWidth: 375 };
    }
}

function toast(title) {
    wx.showToast({ title: title, icon: 'none', duration: 1600 });
}

function loading(title) {
    wx.showLoading({ title: title || '处理中', mask: true });
}

function hideLoading() {
    wx.hideLoading();
}

function confirm(options) {
    return new Promise((resolve) => {
        wx.showModal({
            title: options.title || '提示',
            content: options.content || '',
            confirmText: options.confirmText || '确定',
            cancelText: options.cancelText || '取消',
            confirmColor: '#6D4AFF',
            success(res) {
                resolve(!!res.confirm);
            },
            fail() {
                resolve(false);
            },
        });
    });
}

function vibrate() {
    try {
        wx.vibrateShort({ type: 'light' });
    } catch (e) {
        /* ignore */
    }
}

function go(url) {
    wx.navigateTo({ url: url });
}

module.exports = {
    pad,
    relTime,
    fmtDate,
    fmtNum,
    fmtSize,
    windowInfo,
    toast,
    loading,
    hideLoading,
    confirm,
    vibrate,
    go,
};
