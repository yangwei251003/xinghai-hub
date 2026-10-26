(function () {
    var U = window.XHUI;
    var tab = 'announce';

    function announceCard(n) {
        var file =
            n.attachment && n.type === 'file'
                ? '<div class="file-card"><span class="file-ext">' + U.esc(n.attachment.ext) + '</span>' +
                  '<span class="file-name">' + U.esc(n.attachment.name) + '</span>' +
                  '<span class="file-size">' + U.esc(n.attachment.size) + '</span>' +
                  U.icon('download', 'brand', 'ico-xs') +
                  '</div>'
                : '';
        return (
            '<div class="art-card" data-go="article" data-id="' + n.id + '">' +
            '<div class="art-cover ' + n.grad + '">' +
            '<div class="art-tex"></div>' +
            '<img class="art-wm" src="assets/ui/' + (n.type === 'file' ? 'doc' : 'sparkle') + '-w.png" alt="">' +
            '<span class="art-kind">' + (n.type === 'file' ? '文件通知' : '集团公告') + '</span>' +
            (n.pinned ? '<span class="pin">' + U.icon('pin', 'brand', 'ico-xs') + '置顶</span>' : '') +
            '<div class="art-big-title ell-2">' + U.esc(n.title) + '</div>' +
            '</div>' +
            '<div class="art-body">' +
            '<div class="art-sum ell-2">' + U.esc(n.summary) + '</div>' +
            file +
            '<div class="art-meta">' +
            '<span class="av ' + n.author.avatarGrad + '">' + U.esc(n.author.avatarText) + '</span>' +
            '<span>' + U.esc(n.author.name) + '</span>' +
            '<span class="spacer"></span>' +
            '<span class="m">' + U.icon('comment', 'soft', 'ico-xs') + n.commentCount + '</span>' +
            '<span class="m">' + U.icon('heart', 'soft', 'ico-xs') + n.likes + '</span>' +
            '<span>' + U.rel(n.time) + '</span>' +
            '</div>' +
            '</div>' +
            '</div>'
        );
    }

    function chatRow(n, meId) {
        var mine = n.author.id === meId;
        return (
            '<div class="chat-row ' + (mine ? 'me' : '') + '">' +
            U.avatar({ avatarText: n.author.avatarText, avatarGrad: n.author.avatarGrad, name: n.author.name }, 'sm') +
            '<div class="chat-main">' +
            (mine ? '' : '<div class="chat-name">' + U.esc(n.author.name) + ' · ' + U.esc(n.author.title) + '</div>') +
            '<div class="chat-bubble">' + U.esc(n.text) + '</div>' +
            '<div class="chat-time">' + U.rel(n.time) + '</div>' +
            '<div class="chat-actions">' +
            '<span class="chat-like ' + (n.liked ? 'on' : '') + '" data-like="' + n.id + '">' + U.icon('heart', n.liked ? 'brand' : 'soft', 'ico-xs') + (n.likes || '') + '</span>' +
            '<span class="chat-like" data-open="' + n.id + '">' + U.icon('comment', 'soft', 'ico-xs') + (n.commentCount || '') + '</span>' +
            '</div>' +
            '</div>' +
            '</div>'
        );
    }

    window.XHViews = window.XHViews || {};

    window.XHViews.notice = {
        tab: 'notice',
        title: '通知交流室',

        render: function (params) {
            // 支持 #/notice?tab=chat 深链
            if (params && params.tab) tab = params.tab;
            var meData = XHApi.me();
            var me = meData.user;

            var body;
            if (tab === 'announce') {
                var list = XHApi.notices('announce');
                body = '<div class="announce-list">' + list.map(announceCard).join('') + '</div>';
            } else {
                var chats = XHApi.notices('chat').reverse();
                body =
                    '<div class="chat-wrap">' +
                    '<div style="text-align:center;color:var(--ink-4);font-size:10px;padding:4px 0 2px">今天 · 星海全员交流室</div>' +
                    chats.map(function (n) { return chatRow(n, me.id); }).join('') +
                    '</div>' +
                    '<div style="height:8px"></div>';
            }

            return (
                '<div class="pg">' +
                '<div class="page-head">' +
                '<div class="between">' +
                '<div><div class="eyebrow">' + U.esc(meData.user.dept) + '</div><h2>通知交流室</h2></div>' +
                '<div class="bell" style="background:rgba(109,74,255,.08);border-color:rgba(109,74,255,.12)" data-go="messages">' +
                U.icon('bell', 'brand') + (meData.unread ? '<span class="dot" style="border-color:#fff"></span>' : '') +
                '</div>' +
                '</div>' +
                '<div class="seg mt12">' +
                '<div class="seg-item ' + (tab === 'announce' ? 'on' : '') + '" data-tab="announce">公告 · 推文</div>' +
                '<div class="seg-item ' + (tab === 'chat' ? 'on' : '') + '" data-tab="chat">交流 · 群聊</div>' +
                '</div>' +
                '</div>' +
                body +
                (tab === 'chat'
                    ? '<div class="emoji-row" id="emoji-row">' +
                      ['😄', '👍', '🎉', '❤️', '🔥', '👏'].map(function (e) { return '<span>' + e + '</span>'; }).join('') +
                      '</div>' +
                      '<div class="chat-input-bar">' +
                      '<button class="emoji-btn" id="emoji-toggle">🙂</button>' +
                      '<input class="chat-input" id="chat-input" placeholder="说点什么…" maxlength="120">' +
                      '<button class="send-btn" id="chat-send">' + U.icon('arrow', 'w', 'ico-sm') + '</button>' +
                      '</div>'
                    : '') +
                '</div>'
            );
        },

        mount: function (root) {
            Array.prototype.forEach.call(root.querySelectorAll('[data-tab]'), function (el) {
                el.addEventListener('click', function () {
                    tab = el.dataset.tab;
                    U.haptic();
                    XH.rerenderTop();
                });
            });

            Array.prototype.forEach.call(root.querySelectorAll('[data-like]'), function (el) {
                el.addEventListener('click', function (e) {
                    e.stopPropagation();
                    XHApi.toggleLike(el.dataset.like);
                    U.haptic();
                    XH.refresh();
                });
            });

            Array.prototype.forEach.call(root.querySelectorAll('[data-open]'), function (el) {
                el.addEventListener('click', function (e) {
                    e.stopPropagation();
                    XH.go('article', { id: el.dataset.open });
                });
            });

            if (tab !== 'chat') return;

            root.scrollTop = root.scrollHeight;

            var input = root.querySelector('#chat-input');
            var send = root.querySelector('#chat-send');
            var toggle = root.querySelector('#emoji-toggle');
            var emojiRow = root.querySelector('#emoji-row');

            if (toggle) {
                toggle.addEventListener('click', function () {
                    emojiRow.classList.toggle('open');
                    input.focus();
                });
            }

            Array.prototype.forEach.call(emojiRow.querySelectorAll('span'), function (s) {
                s.addEventListener('click', function () {
                    input.value += s.textContent;
                    input.focus();
                });
            });

            function doSend() {
                var text = input.value.trim();
                if (!text) {
                    U.toast('说点什么吧');
                    return;
                }
                input.value = '';
                emojiRow.classList.remove('open');
                XHApi.publishNotice({ type: 'moment', text: text }).then(function (res) {
                    if (res.ok) {
                        U.haptic();
                        XH.refresh();
                        setTimeout(function () {
                            var v = document.getElementById('view');
                            v.scrollTop = v.scrollHeight;
                        }, 60);
                    } else {
                        U.toast(res.msg || '发送失败');
                    }
                });
            }

            send.addEventListener('click', doSend);
            input.addEventListener('keydown', function (e) {
                if (e.key === 'Enter') doSend();
            });
            setTimeout(function () { input.focus(); }, 200);
        },
    };
})();
