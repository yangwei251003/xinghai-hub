/**
 * 浏览器端复制实现（仅网页版加载）
 * 小工具容器禁用剪贴板 API，因此这个文件不会被打进小工具包，
 * ui.js 里通过 window.XHCopyWeb 是否存在来决定走原生复制还是「长按复制」面板。
 */
(function () {
    function fallback(text) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy');
            window.XHUI.toast('已复制');
        } catch (e) {
            window.XHUI.modalText(text);
        }
        ta.remove();
    }

    window.XHCopyWeb = function (text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard
                .writeText(text)
                .then(function () {
                    window.XHUI.toast('已复制');
                })
                .catch(function () {
                    fallback(text);
                });
        } else {
            fallback(text);
        }
    };
})();
