/* 小工具启动脚本：环境标记、能力检测、可视高度 */
window.__MT__ = true;

(function () {
    // Flex gap 行为检测（语法支持不等于布局生效）
    function supportsFlexGap() {
        var box = document.createElement('div');
        box.style.cssText =
            'position:absolute;top:-9999px;left:-9999px;visibility:hidden;display:flex;flex-direction:column;row-gap:1px;';
        box.innerHTML = '<div style="height:10px"></div><div style="height:10px"></div>';
        document.body.appendChild(box);
        var ok = box.scrollHeight === 21;
        document.body.removeChild(box);
        return ok;
    }

    try {
        if (!supportsFlexGap()) {
            document.documentElement.className += ' no-flex-gap';
        }
    } catch (e) {
        document.documentElement.className += ' no-flex-gap';
    }

    // 容器高度可能随软键盘 / 旋转变化，用 CSS 变量跟随
    function setAppHeight() {
        document.documentElement.style.setProperty('--app-height', window.innerHeight + 'px');
    }
    setAppHeight();
    window.addEventListener('resize', setAppHeight);
    window.addEventListener('orientationchange', function () {
        setTimeout(setAppHeight, 120);
    });
})();
