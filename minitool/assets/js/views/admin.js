(function () {
    var U = window.XHUI;
    var tab = 'overview';
    var grantUserId = null;

    function field(label, id, placeholder, value, type) {
        return (
            '<div class="field"><label>' + label + '</label>' +
            '<input id="' + id + '" type="' + (type || 'text') + '" placeholder="' + placeholder + '" value="' + (value || '') + '"></div>'
        );
    }

    /* ==================== 意见反馈 ==================== */
    window.XHViews.support = {
        title: '反馈与投诉',

        render: function () {
            return (
                '<div class="pg">' +
                '<div class="navbar solid"><div class="back" data-back><i></i></div><div class="nav-title">反馈与投诉</div></div>' +
                '<div class="card" style="margin:0 16px 14px">' +
                '<div class="row gap12">' +
                '<div class="tile g2"><img src="assets/ui/chat-w.png" alt=""></div>' +
                '<div class="flex1"><div style="font-size:14px;font-weight:650">我们会认真读每一条</div>' +
                '<div class="t-xs" style="margin-top:3px">2 个工作日内回复，涉及投诉与举报会由 HR 单独跟进</div></div>' +
                '</div>' +
                '</div>' +

                '<div style="padding:0 16px">' +
                '<div class="field"><label>反馈类型</label>' +
                '<div class="type-grid" id="type-grid">' +
                ['建议', '投诉', '举报', '求助', '功能异常', '其他'].map(function (t, i) {
                    return '<div class="type-item ' + (i === 0 ? 'on' : '') + '" data-type="' + t + '">' + t + '</div>';
                }).join('') +
                '</div></div>' +

                '<div class="field"><label>具体说明</label>' +
                '<textarea id="fb-text" placeholder="发生了什么、你希望怎么处理。如果是投诉或举报，请尽量写清时间、地点与涉及人员。" maxlength="500"></textarea></div>' +

                '<div class="field"><label>联系方式（可选）</label>' +
                '<input id="fb-contact" placeholder="手机号 / 邮箱 / 工位，方便我们找到你"></div>' +

                '<button class="btn btn-primary btn-block" id="fb-submit" style="margin-top:6px">提交</button>' +

                '<div class="card-flat" style="margin-top:16px;padding:12px 14px">' +
                '<div class="row gap6" style="font-size:12px;font-weight:600;margin-bottom:5px">' + U.icon('shield', 'brand', 'ico-xs') + '关于隐私</div>' +
                '<div class="t-xs" style="line-height:1.8">投诉与举报内容仅平台管理员与 HR 可见，不会出现在交流室或任何公开页面。如需匿名，可在联系方式一栏留空。</div>' +
                '</div>' +

                '<div class="me-sec" style="margin-left:0;margin-right:0"><div class="t">直接联系</div></div>' +
                '<div class="menu-list" style="margin:0">' +
                '<div class="menu-item" id="call-hr">' + U.icon('user', 'soft') + '<span class="lb">联系 HRBP 孙可</span><span class="hint">分机 8002</span><i class="chev"></i></div>' +
                '<div class="menu-item" id="call-admin">' + U.icon('settings', 'soft') + '<span class="lb">联系平台管理员</span><span class="hint">工作日 9:00 - 18:00</span><i class="chev"></i></div>' +
                '</div>' +
                '<div style="height:24px"></div>' +
                '</div>' +
                '</div>'
            );
        },

        mount: function (root) {
            var type = '建议';
            Array.prototype.forEach.call(root.querySelectorAll('[data-type]'), function (el) {
                el.addEventListener('click', function () {
                    type = el.dataset.type;
                    Array.prototype.forEach.call(root.querySelectorAll('[data-type]'), function (x) {
                        x.classList.toggle('on', x.dataset.type === type);
                    });
                });
            });

            root.querySelector('#fb-submit').addEventListener('click', function () {
                var text = root.querySelector('#fb-text').value.trim();
                if (text.length < 5) return U.toast('再多写几句，方便我们处理');
                var btn = root.querySelector('#fb-submit');
                btn.textContent = '提交中…';
                XHApi.sendFeedback({ type: type, text: text, contact: root.querySelector('#fb-contact').value.trim() }).then(function () {
                    btn.textContent = '提交';
                    U.haptic();
                    U.toast('已提交，我们会在 2 个工作日内回复');
                    root.querySelector('#fb-text').value = '';
                    root.querySelector('#fb-contact').value = '';
                    XH.reloadTabs();
                });
            });

            root.querySelector('#call-hr').addEventListener('click', function () {
                U.toast('HRBP 孙可 · 分机 8002');
            });
            root.querySelector('#call-admin').addEventListener('click', function () {
                U.toast('平台管理员 · 分机 8000');
            });
        },
    };

    /* ==================== 设置 ==================== */
    window.XHViews.settings = {
        title: '设置',

        render: function () {
            var d = XHApi.me();
            var users = XHApi.raw().users.filter(function (u) {
                return u.id === 'u_lin' || u.id === 'u_sun';
            });

            return (
                '<div class="pg">' +
                '<div class="navbar solid"><div class="back" data-back><i></i></div><div class="nav-title">设置</div></div>' +

                '<div class="me-sec" style="margin-top:2px"><div class="t">演示身份</div><div class="more">模板演示用</div></div>' +
                '<div class="card" style="margin:0 16px;padding:6px 16px">' +
                users
                    .map(function (u) {
                        var on = u.id === d.user.id;
                        return (
                            '<div class="demo-user ' + (on ? 'on' : '') + '" data-user="' + u.id + '">' +
                            U.avatar({ avatarText: u.avatarText, avatarGrad: u.avatarGrad, name: u.name }, 'sm') +
                            '<div class="flex1"><div style="font-size:13px;font-weight:600">' + U.esc(u.name) + (u.role === 'admin' ? ' · 管理员' : ' · 员工') + '</div>' +
                            '<div class="t-xs" style="margin-top:2px">' + U.esc(u.dept) + ' · ' + U.esc(u.title) + '</div></div>' +
                            '<span class="pick"></span>' +
                            '</div>'
                        );
                    })
                    .join('') +
                '</div>' +
                '<div class="privacy-note" style="margin:10px 16px 0">' + U.icon('shield', 'soft', 'ico-xs') +
                '正式版由企业微信 / 钉钉 / 内部 SSO 登录自动识别身份与角色，这里的切换仅用于模板演示。</div>' +

                '<div class="me-sec"><div class="t">管理</div></div>' +
                '<div class="menu-list">' +
                (d.isAdmin
                    ? '<div class="menu-item" data-go="admin">' + U.icon('settings', 'brand') + '<span class="lb">管理控制台</span><span class="hint">发通知 · 奖品 · 积分</span><i class="chev"></i></div>'
                    : '<div class="menu-item" style="opacity:.55">' + U.icon('shield', 'soft') + '<span class="lb">管理控制台</span><span class="hint">仅管理员可见</span><i class="chev"></i></div>') +
                '<div class="menu-item" data-go="honors">' + U.icon('medal', 'soft') + '<span class="lb">我的称号与证书</span><span class="hint">' + d.profile.honors.length + ' 项</span><i class="chev"></i></div>' +
                '<div class="menu-item" data-go="support">' + U.icon('chat', 'soft') + '<span class="lb">帮助与反馈</span><i class="chev"></i></div>' +
                '</div>' +

                '<div class="me-sec"><div class="t">数据</div></div>' +
                '<div class="menu-list">' +
                '<div class="menu-item" id="reset">' + U.icon('download', 'soft') + '<span class="lb">重置演示数据</span><span class="hint">恢复初始状态</span><i class="chev"></i></div>' +
                '<div class="menu-item">' + U.icon('doc', 'soft') + '<span class="lb">模板版本</span><span class="hint">v1.0.0</span></div>' +
                '</div>' +

                '<div class="foot-note">星海科技 · 员工成长中心<br>全部数据保存在本机浏览器，清除后不可恢复</div>' +
                '</div>'
            );
        },

        mount: function (root) {
            Array.prototype.forEach.call(root.querySelectorAll('[data-user]'), function (el) {
                el.addEventListener('click', function () {
                    XHApi.switchUser(el.dataset.user);
                    U.haptic();
                    U.toast('已切换演示身份');
                    XH.reloadTabs();
                    XH.refresh();
                });
            });

            root.querySelector('#reset').addEventListener('click', function () {
                U.confirm('重置演示数据？', '所有报名、兑换、通知与个人资料都会恢复到初始状态。', '重置', true).then(function (ok) {
                    if (!ok) return;
                    XHApi.reset();
                    U.toast('已恢复初始数据');
                    XH.reloadTabs();
                    XH.go('hall');
                });
            });
        },
    };

    /* ==================== 管理控制台 ==================== */
    window.XHViews.admin = {
        title: '管理控制台',

        render: function () {
            var d = XHApi.me();
            if (!d.isAdmin) {
                return (
                    '<div class="pg">' +
                    '<div class="navbar solid"><div class="back" data-back><i></i></div><div class="nav-title">管理控制台</div></div>' +
                    U.empty('当前身份不是管理员，请到设置切换为管理员')
                    + '</div>'
                );
            }
            var o = XHApi.overview();
            var tabs = [
                { k: 'overview', l: '概览' },
                { k: 'notice', l: '发布通知' },
                { k: 'reward', l: '奖品管理' },
                { k: 'grant', l: '发放积分' },
                { k: 'verify', l: '核销兑换' },
            ];

            var panel = '';

            if (tab === 'overview') {
                panel =
                    '<div class="card" style="margin-bottom:12px">' +
                    '<div class="between"><div style="font-size:13px;font-weight:650">最近兑换</div><span class="tag tag-warm">' + o.stats.pending + ' 个待领取</span></div>' +
                    o.redemptions
                        .slice(0, 4)
                        .map(function (r) {
                            return (
                                '<div class="member-row">' +
                                '<div class="tile sm ' + r.grad + '"><img src="assets/ui/gift-w.png"></div>' +
                                '<div class="flex1"><div style="font-size:12.5px;font-weight:600">' + U.esc(r.name) + '</div>' +
                                '<div class="t-xs" style="letter-spacing:1px">' + r.code + '</div></div>' +
                                '<span class="status-pill ' + r.status + '">' + (r.status === 'pending' ? '待领取' : '已领取') + '</span>' +
                                '</div>'
                            );
                        })
                        .join('') +
                    '</div>' +
                    '<div class="card">' +
                    '<div style="font-size:13px;font-weight:650;margin-bottom:6px">成员积分速览</div>' +
                    o.users
                        .map(function (u) {
                            return (
                                '<div class="member-row">' + U.avatar({ avatarText: u.avatarText, avatarGrad: u.avatarGrad, name: u.name }, 'xs') +
                                '<div class="flex1"><div style="font-size:12.5px">' + U.esc(u.name) + '</div><div class="t-xs">' + U.esc(u.dept) + '</div></div>' +
                                '<span class="pm">' + U.fmtNum(u.available) + '</span></div>'
                            );
                        })
                        .join('') +
                    '</div>';
            }

            if (tab === 'notice') {
                panel =
                    '<div class="field"><label>通知形式</label>' +
                    '<div class="type-grid" id="n-type">' +
                    '<div class="type-item on" data-type="article">图文推文</div>' +
                    '<div class="type-item" data-type="file">文件通知</div>' +
                    '<div class="type-item" data-type="moment">一句话动态</div>' +
                    '</div></div>' +
                    field('标题', 'n-title', '例如：2026 秋季员工关怀计划') +
                    field('摘要', 'n-summary', '一句话说明这条通知讲什么') +
                    '<div class="field"><label>正文</label><textarea id="n-body" placeholder="支持多段，用空行分段；以「- 」开头会渲染为列表项"></textarea></div>' +
                    '<div class="field"><label>封面配色</label><div class="chip-row" id="n-grad">' +
                    ['g1', 'g2', 'g4', 'g5', 'g6', 'g7', 'g8', 'g9'].map(function (g) {
                        return '<span class="chip ' + (g === 'g6' ? 'on' : '') + '" data-g="' + g + '" style="width:34px;height:24px;padding:0;border:none;background-image:' + gradCss(g) + '"></span>';
                    }).join('') +
                    '</div></div>' +
                    '<div class="field"><label>选项</label><div class="chip-row"><span class="chip" id="n-pin">☆ 设为置顶公告</span></div></div>' +
                    '<button class="btn btn-primary btn-block" id="n-submit">立即发布</button>' +
                    '<div class="privacy-note">' + U.icon('bell', 'soft', 'ico-xs') + '发布后会出现在「通知交流室」，并向全部成员推送一条站内消息。</div>';
            }

            if (tab === 'reward') {
                panel =
                    field('奖品名称', 'r-name', '例如：星巴克中杯券') +
                    '<div class="field-row">' +
                    '<div class="field"><label>分类</label><select id="r-cat"><option>实物</option><option>权益</option><option>服务</option></select></div>' +
                    '<div class="field"><label>所需积分</label><input id="r-points" type="number" value="120"></div>' +
                    '</div>' +
                    '<div class="field-row">' +
                    '<div class="field"><label>库存数量</label><input id="r-stock" type="number" value="20"></div>' +
                    '<div class="field"><label>领取地点</label><input id="r-pickup" value="1F 前台"></div>' +
                    '</div>' +
                    '<div class="field"><label>奖品说明</label><textarea id="r-desc" placeholder="使用范围、规格、限制条件"></textarea></div>' +
                    '<div class="field"><label>封面配色</label><div class="chip-row" id="r-grad">' +
                    ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g9'].map(function (g) {
                        return '<span class="chip ' + (g === 'g1' ? 'on' : '') + '" data-g="' + g + '" style="width:34px;height:24px;padding:0;border:none;background-image:' + gradCss(g) + '"></span>';
                    }).join('') +
                    '</div></div>' +
                    '<button class="btn btn-primary btn-block" id="r-submit">上架奖品</button>' +
                    '<div class="card" style="margin-top:14px">' +
                    '<div style="font-size:13px;font-weight:650;margin-bottom:4px">当前库存</div>' +
                    o.rewards
                        .map(function (r) {
                            return (
                                '<div class="member-row">' +
                                '<div class="flex1"><div style="font-size:12.5px">' + U.esc(r.name) + '</div><div class="t-xs">' + r.cat + ' · ' + r.points + ' 积分</div></div>' +
                                '<span class="pm" style="color:' + (r.stock <= 2 ? '#d9761a' : 'var(--brand)') + '">库存 ' + r.stock + '</span>' +
                                '</div>'
                            );
                        })
                        .join('') +
                    '</div>';
            }

            if (tab === 'grant') {
                panel =
                    '<div class="field"><label>选择成员</label><div class="card" style="padding:2px 14px">' +
                    o.users
                        .map(function (u) {
                            return (
                                '<div class="member-row" data-grant="' + u.id + '" style="cursor:pointer">' +
                                U.avatar({ avatarText: u.avatarText, avatarGrad: u.avatarGrad, name: u.name }, 'xs') +
                                '<div class="flex1"><div style="font-size:12.5px">' + U.esc(u.name) + '</div><div class="t-xs">' + U.esc(u.dept) + '</div></div>' +
                                '<span class="pick" style="width:18px;height:18px;border:1.5px solid rgba(109,74,255,.25);border-radius:50%;display:flex;align-items:center;justify-content:center"></span>' +
                                '</div>'
                            );
                        })
                        .join('') +
                    '</div></div>' +
                    '<div class="field-row">' +
                    '<div class="field"><label>积分数量</label><input id="g-amount" type="number" value="50"></div>' +
                    '<div class="field"><label>快捷</label><div class="chip-row">' +
                    [20, 50, 100, 200].map(function (n) { return '<span class="chip" data-quick="' + n + '">' + n + '</span>'; }).join('') +
                    '</div></div></div>' +
                    field('发放理由', 'g-reason', '例如：Q3 季度之星奖励') +
                    '<button class="btn btn-primary btn-block" id="g-submit">确认发放</button>' +
                    '<div class="privacy-note">' + U.icon('sparkle', 'soft', 'ico-xs') + '积分会即时到账，并给成员推送一条消息。发放记录不可撤销。</div>';
            }

            if (tab === 'verify') {
                panel =
                    '<div class="card" style="text-align:center;padding:24px 18px">' +
                    '<div class="tile g4" style="margin:0 auto 12px"><img src="assets/ui/qr-w.png"></div>' +
                    '<div style="font-size:15px;font-weight:650">核销兑换码</div>' +
                    '<div class="t-sm" style="margin-top:4px">输入成员出示的 8 位兑换码</div>' +
                    '<input id="v-code" placeholder="XH-XXXX-XXXX" style="width:100%;margin-top:14px;padding:12px;border:1.5px dashed rgba(109,74,255,.3);border-radius:12px;background:rgba(109,74,255,.03);text-align:center;font-size:17px;font-weight:700;letter-spacing:3px;font-family:inherit;outline:none">' +
                    '<button class="btn btn-primary btn-block" id="v-submit" style="margin-top:12px">核销</button>' +
                    '<div id="v-result"></div>' +
                    '</div>' +
                    '<div class="card" style="margin-top:12px">' +
                    '<div style="font-size:13px;font-weight:650;margin-bottom:4px">最近兑换</div>' +
                    o.redemptions
                        .map(function (r) {
                            return (
                                '<div class="member-row">' +
                                '<div class="flex1"><div style="font-size:12px;font-weight:600">' + U.esc(r.name) + '</div>' +
                                '<div class="t-xs" style="letter-spacing:1px">' + r.code + '</div></div>' +
                                '<span class="status-pill ' + r.status + '">' + (r.status === 'pending' ? '待领取' : '已领取') + '</span>' +
                                '</div>'
                            );
                        })
                        .join('') +
                    '</div>';
            }

            return (
                '<div class="pg">' +
                '<div class="admin-hero">' +
                '<div class="between"><div><span class="admin-badge">ADMIN · 管理员</span>' +
                '<div style="font-size:20px;font-weight:700;margin-top:10px">管理控制台</div>' +
                '<div style="font-size:10.5px;opacity:.6;margin-top:4px">' + U.esc(d.user.name) + ' · ' + U.esc(d.user.dept) + '</div></div>' +
                '<div class="me-icon-btn" data-back style="background:rgba(255,255,255,.14)">' + U.icon('close', 'w') + '</div></div>' +
                '<div class="admin-stat">' +
                '<div class="s"><div class="v num">' + o.stats.members + '</div><div class="l">在册成员</div></div>' +
                '<div class="s"><div class="v num">' + o.stats.pending + '</div><div class="l">待核销</div></div>' +
                '<div class="s"><div class="v num">' + o.stats.todayNew + '</div><div class="l">今日新增</div></div>' +
                '</div>' +
                '</div>' +
                '<div class="admin-tabs">' +
                tabs.map(function (t) { return '<div class="admin-tab ' + (tab === t.k ? 'on' : '') + '" data-atab="' + t.k + '">' + t.l + '</div>'; }).join('') +
                '</div>' +
                '<div class="admin-panel">' + panel + '</div>' +
                '</div>'
            );
        },

        mount: function (root) {
            var d = XHApi.me();
            if (!d.isAdmin) return;

            Array.prototype.forEach.call(root.querySelectorAll('[data-atab]'), function (el) {
                el.addEventListener('click', function () {
                    tab = el.dataset.atab;
                    U.haptic();
                    XH.rerenderTop();
                });
            });

            /* 发布通知 */
            if (tab === 'notice') {
                var ntype = 'article';
                var ngrad = 'g6';
                var pinned = false;

                Array.prototype.forEach.call(root.querySelectorAll('#n-type [data-type]'), function (el) {
                    el.addEventListener('click', function () {
                        ntype = el.dataset.type;
                        Array.prototype.forEach.call(root.querySelectorAll('#n-type [data-type]'), function (x) {
                            x.classList.toggle('on', x.dataset.type === ntype);
                        });
                    });
                });
                Array.prototype.forEach.call(root.querySelectorAll('#n-grad [data-g]'), function (el) {
                    el.addEventListener('click', function () {
                        ngrad = el.dataset.g;
                        Array.prototype.forEach.call(root.querySelectorAll('#n-grad [data-g]'), function (x) {
                            x.classList.toggle('on', x.dataset.g === ngrad);
                        });
                    });
                });
                var pin = root.querySelector('#n-pin');
                pin.addEventListener('click', function () {
                    pinned = !pinned;
                    pin.classList.toggle('on', pinned);
                    pin.textContent = pinned ? '★ 已设为置顶公告' : '☆ 设为置顶公告';
                });

                root.querySelector('#n-submit').addEventListener('click', function () {
                    var title = root.querySelector('#n-title').value.trim();
                    var summary = root.querySelector('#n-summary').value.trim();
                    var raw = root.querySelector('#n-body').value.trim();
                    if (!title) return U.toast('请填写标题');
                    if (!raw && ntype !== 'moment') return U.toast('请填写正文');

                    var body = raw
                        .split(/\n+/)
                        .filter(Boolean)
                        .map(function (line) {
                            return line.indexOf('- ') === 0 ? { type: 'p', text: '· ' + line.slice(2) } : { type: 'p', text: line };
                        });

                    var payload = {
                        type: ntype,
                        title: ntype === 'moment' ? '' : title,
                        summary: summary,
                        text: ntype === 'moment' ? raw : '',
                        grad: ngrad,
                        pinned: pinned,
                        body: ntype === 'moment' ? [] : body,
                        attachments:
                            ntype === 'file'
                                ? [{ name: title + '.pdf', size: '1.2 MB', ext: 'PDF' }]
                                : [],
                    };

                    var btn = root.querySelector('#n-submit');
                    btn.textContent = '发布中…';
                    XHApi.publishNotice(payload).then(function (res) {
                        btn.textContent = '立即发布';
                        if (!res.ok) return U.toast(res.msg || '发布失败');
                        U.haptic();
                        U.toast('已发布，成员将收到通知');
                        root.querySelector('#n-title').value = '';
                        root.querySelector('#n-summary').value = '';
                        root.querySelector('#n-body').value = '';
                    });
                });
            }

            /* 上架奖品 */
            if (tab === 'reward') {
                var rgrad = 'g1';
                Array.prototype.forEach.call(root.querySelectorAll('#r-grad [data-g]'), function (el) {
                    el.addEventListener('click', function () {
                        rgrad = el.dataset.g;
                        Array.prototype.forEach.call(root.querySelectorAll('#r-grad [data-g]'), function (x) {
                            x.classList.toggle('on', x.dataset.g === rgrad);
                        });
                    });
                });
                root.querySelector('#r-submit').addEventListener('click', function () {
                    var name = root.querySelector('#r-name').value.trim();
                    if (!name) return U.toast('请填写奖品名称');
                    var btn = root.querySelector('#r-submit');
                    btn.textContent = '上架中…';
                    XHApi.saveReward({
                        name: name,
                        cat: root.querySelector('#r-cat').value,
                        points: Number(root.querySelector('#r-points').value) || 100,
                        stock: Number(root.querySelector('#r-stock').value) || 0,
                        pickup: root.querySelector('#r-pickup').value || '1F 前台',
                        desc: root.querySelector('#r-desc').value.trim(),
                        grad: rgrad,
                        icon: 'gift',
                        rules: ['兑换后请到 ' + (root.querySelector('#r-pickup').value || '1F 前台') + ' 领取'],
                        valid: '30 天',
                    }).then(function (res) {
                        btn.textContent = '上架奖品';
                        if (!res.ok) return U.toast(res.msg);
                        U.haptic();
                        U.toast('已上架，库存实时同步');
                        XH.refresh();
                    });
                });
            }

            /* 发放积分 */
            if (tab === 'grant') {
                grantUserId = null;
                var rows = root.querySelectorAll('[data-grant]');
                Array.prototype.forEach.call(rows, function (row) {
                    row.addEventListener('click', function () {
                        grantUserId = row.dataset.grant;
                        U.haptic();
                        Array.prototype.forEach.call(rows, function (x) {
                            var on = x.dataset.grant === grantUserId;
                            var pick = x.querySelector('.pick');
                            pick.style.background = on ? 'var(--brand)' : 'transparent';
                            pick.style.borderColor = on ? 'var(--brand)' : 'rgba(109,74,255,.25)';
                            pick.innerHTML = on ? '<span style="width:6px;height:6px;border-radius:50%;background:#fff;display:block"></span>' : '';
                        });
                    });
                });
                Array.prototype.forEach.call(root.querySelectorAll('[data-quick]'), function (el) {
                    el.addEventListener('click', function () {
                        root.querySelector('#g-amount').value = el.dataset.quick;
                        Array.prototype.forEach.call(root.querySelectorAll('[data-quick]'), function (x) {
                            x.classList.toggle('on', x === el);
                        });
                    });
                });
                root.querySelector('#g-submit').addEventListener('click', function () {
                    if (!grantUserId) return U.toast('请先选择成员');
                    var amount = Number(root.querySelector('#g-amount').value);
                    if (!amount || amount <= 0) return U.toast('请输入积分数量');
                    XHApi.grantPoints({
                        userId: grantUserId,
                        amount: amount,
                        reason: root.querySelector('#g-reason').value.trim() || '管理员发放',
                    }).then(function (res) {
                        if (!res.ok) return U.toast(res.msg);
                        U.haptic();
                        U.toast('已发放 ' + amount + ' 积分');
                        XH.refresh();
                    });
                });
            }

            /* 核销 */
            if (tab === 'verify') {
                var input = root.querySelector('#v-code');
                root.querySelector('#v-submit').addEventListener('click', function () {
                    var code = input.value.trim().toUpperCase();
                    if (!code) return U.toast('请输入兑换码');
                    XHApi.verifyCode(code).then(function (res) {
                        var box = root.querySelector('#v-result');
                        if (res.ok) {
                            U.haptic();
                            U.confetti();
                            box.className = 'verify-result ok';
                            box.innerHTML = '核销成功 · ' + U.esc(res.redemption.name) + '<br><span style="opacity:.75">该兑换码已标记为已领取，成员会收到核销通知。</span>';
                            input.value = '';
                            XH.refresh();
                        } else {
                            box.className = 'verify-result err';
                            box.innerHTML = res.msg || '核销失败';
                        }
                    });
                });
            }
        },
    };

    function gradCss(g) {
        var map = {
            g1: 'linear-gradient(135deg,#7c5cff,#b18cff)',
            g2: 'linear-gradient(135deg,#ff8fb1,#ff6fa5)',
            g3: 'linear-gradient(135deg,#ffbe6b,#ff8a5b)',
            g4: 'linear-gradient(135deg,#5ad1c8,#3a9fe0)',
            g5: 'linear-gradient(135deg,#7d8cff,#4f5be8)',
            g6: 'linear-gradient(135deg,#c78cff,#7c5cff)',
            g7: 'linear-gradient(135deg,#ffd36e,#ff9f43)',
            g8: 'linear-gradient(135deg,#8e7bff,#5b8def)',
            g9: 'linear-gradient(135deg,#ffb1c9,#c084fc)',
        };
        return map[g] || map.g1;
    }
})();
