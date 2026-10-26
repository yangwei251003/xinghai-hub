(function () {
    var U = window.XHUI;

    function navFor(title, right) {
        return (
            '<div class="navbar float-nav on-hero">' +
            '<div class="back" data-back><i></i></div>' +
            '<div class="nav-title">' + U.esc(title) + '</div>' +
            (right || '') +
            '</div>'
        );
    }

    function honorCard(h, mine) {
        var bg = h.image
            ? 'background-image:linear-gradient(180deg,rgba(20,14,40,.1),rgba(20,14,40,.72)),url(' + h.image + ');background-size:cover;background-position:center;'
            : '';
        return (
            '<div class="honor-card ' + (h.image ? '' : h.grad) + '" style="' + bg + '">' +
            '<img class="wm" src="assets/ui/' + (h.kind === 'cert' ? 'medal' : 'trophy') + '-w.png" alt="">' +
            (mine ? '<span class="del" data-del="' + h.id + '">' + U.icon('close', 'w', 'ico-xs') + '</span>' : '') +
            '<div class="k">' + (h.kind === 'cert' ? '证书' : '称号') + ' · ' + U.esc(h.level) + '</div>' +
            '<div class="n">' + U.esc(h.name) + '</div>' +
            '<div class="l">' + U.esc(h.issuer) + '</div>' +
            '<div class="i">' + U.esc(h.date) + '</div>' +
            '</div>'
        );
    }

    window.XHViews = window.XHViews || {};

    /* ==================== 他人主页 ==================== */
    window.XHViews.user = {
        title: '个人主页',

        render: function (params) {
            var p = XHApi.profile(params.id || XHApi.me().user.id);
            if (!p) return '<div class="pg">' + U.empty('用户不存在') + '</div>';
            var titles = p.honors.filter(function (h) { return h.kind === 'title'; });
            var certs = p.honors.filter(function (h) { return h.kind === 'cert'; });

            return (
                '<div class="pg">' +
                navFor(p.isMe ? '我的公开主页' : '个人主页', p.isMe ? '' : '<div class="nav-right">发消息</div>') +
                '<div class="pv-hero under-nav">' +
                '<div class="blob"></div>' +
                '<div class="pv-row">' +
                U.avatar({ avatarText: p.avatarText, avatarGrad: p.avatarGrad, name: p.name }) +
                '<div class="flex1">' +
                '<div class="pv-name">' + U.esc(p.name) + '</div>' +
                '<div class="pv-meta">' + U.esc(p.dept) + ' · ' + U.esc(p.title) + '</div>' +
                '</div>' +
                '<span class="tenure-badge">' + p.tenure.badge + '</span>' +
                '</div>' +
                '<div class="pv-tags">' +
                (p.tags || []).map(function (t) { return '<span class="pv-tag">' + U.esc(t) + '</span>'; }).join('') +
                '</div>' +
                '</div>' +

                '<div class="pv-card">' +
                '<div class="row" style="text-align:center">' +
                '<div style="flex:1"><div class="num" style="font-size:20px;font-weight:700">' + U.fmtNum(p.history) + '</div><div class="t-xs">历史总积分</div></div>' +
                '<div style="width:1px;height:28px;background:var(--line)"></div>' +
                '<div style="flex:1"><div class="num" style="font-size:20px;font-weight:700">' + p.tenure.text + '</div><div class="t-xs">司龄</div></div>' +
                '<div style="width:1px;height:28px;background:var(--line)"></div>' +
                '<div style="flex:1"><div class="num" style="font-size:20px;font-weight:700">' + p.honors.length + '</div><div class="t-xs">称号与证书</div></div>' +
                '</div>' +
                '<div class="privacy-note">' + U.icon('shield', 'soft', 'ico-xs') +
                '<span>当前可用积分与本年度累计积分<b>仅本人可见</b>，此处仅展示历史总积分、称号与证书。' +
                (p.isMe ? '（这是他人访问你主页时看到的样式）' : '') + '</span></div>' +
                '</div>' +

                (p.bio
                    ? '<div class="ad-sec"><div class="t">关于 ' + U.esc(p.name) + '</div><div class="ad-intro">' + U.esc(p.bio) + '</div></div>'
                    : '') +

                '<div class="me-sec"><div class="t">称号 · ' + titles.length + '</div></div>' +
                '<div class="honor-grid">' +
                (titles.length ? titles.map(function (h) { return honorCard(h, false); }).join('') : '<div class="t-sm" style="grid-column:1/-1;padding:8px 0">还没有公开的称号</div>') +
                '</div>' +

                '<div class="me-sec"><div class="t">证书 · ' + certs.length + '</div></div>' +
                '<div class="honor-grid">' +
                (certs.length ? certs.map(function (h) { return honorCard(h, false); }).join('') : '<div class="t-sm" style="grid-column:1/-1;padding:8px 0">还没有公开的证书</div>') +
                '</div>' +

                '<div class="ad-sec"><div class="t">基本信息</div>' +
                '<div class="card" style="padding:4px 16px">' +
                '<div class="form-row"><span class="k">部门</span><span class="flex1" style="font-size:13px">' + U.esc(p.dept) + '</span></div>' +
                '<div class="form-row"><span class="k">职位</span><span class="flex1" style="font-size:13px">' + U.esc(p.title) + '</span></div>' +
                '<div class="form-row"><span class="k">工位</span><span class="flex1" style="font-size:13px">' + U.esc(p.location || '—') + '</span></div>' +
                '<div class="form-row"><span class="k">入职</span><span class="flex1" style="font-size:13px">' + U.esc(p.joinDate) + '（' + p.tenure.text + '）</span></div>' +
                '</div></div>' +

                (p.isMe
                    ? '<div style="padding:16px">' + '<button class="btn btn-ghost btn-block" data-go="profileEdit">编辑我的公开信息</button>' + '</div>'
                    : '<div style="padding:16px">' + '<button class="btn btn-ghost btn-block" id="say-hi">打个招呼</button>' + '</div>') +
                '<div class="foot-note">企业主页信息由员工本人维护</div>' +
                '</div>'
            );
        },

        mount: function (root, params) {
            var nav = root.querySelector('.float-nav');
            var onScroll = function () {
                nav.classList.toggle('solid', root.scrollTop > 96);
            };
            root.addEventListener('scroll', onScroll, { passive: true });
            onScroll();

            var hi = root.querySelector('#say-hi');
            if (hi) {
                hi.addEventListener('click', function () {
                    U.toast('已发送问候（模板演示）');
                });
            }
        },
    };

    /* ==================== 编辑资料 ==================== */
    window.XHViews.profileEdit = {
        title: '基本信息',

        render: function () {
            var u = XHApi.me().user;
            var grads = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8'];

            return (
                '<div class="pg">' +
                '<div class="navbar solid"><div class="back" data-back><i></i></div><div class="nav-title">基本信息</div></div>' +

                '<div class="card" style="margin:0 16px 12px">' +
                '<div class="row gap12">' +
                '<div class="avatar ' + u.avatarGrad + '" style="width:56px;height:56px;font-size:21px">' + U.esc(u.avatarText) + '</div>' +
                '<div class="flex1"><div style="font-size:14px;font-weight:650">头像与标识色</div>' +
                '<div class="t-xs" style="margin-top:3px">姓名首字将作为头像，正式版可上传照片</div></div>' +
                '</div>' +
                '<div class="chip-row" style="margin-top:12px">' +
                grads.map(function (g) { return '<span class="chip ' + (u.avatarGrad === g ? 'on' : '') + '" data-grad="' + g + '">' + g.toUpperCase() + '</span>'; }).join('') +
                '</div>' +
                '</div>' +

                '<div class="form-card">' +
                '<div class="form-row"><span class="k">姓名</span><input id="f-name" value="' + U.esc(u.name) + '" maxlength="12"></div>' +
                '<div class="form-row"><span class="k">部门</span><input id="f-dept" value="' + U.esc(u.dept) + '" maxlength="16"></div>' +
                '<div class="form-row"><span class="k">职位</span><input id="f-title" value="' + U.esc(u.title) + '" maxlength="16"></div>' +
                '<div class="form-row"><span class="k">工号</span><input value="' + U.esc(u.empNo || '') + '" disabled style="color:var(--ink-3)"></div>' +
                '<div class="form-row"><span class="k">工位</span><input id="f-location" value="' + U.esc(u.location || '') + '" placeholder="例如：示例城市 · 演示办公区" maxlength="30"></div>' +
                '<div class="form-row"><span class="k">手机</span><input id="f-phone" value="' + U.esc(u.phone || '') + '" maxlength="20"></div>' +
                '<div class="form-row"><span class="k">邮箱</span><input id="f-email" value="' + U.esc(u.email || '') + '" maxlength="40"></div>' +
                '</div>' +

                '<div class="form-card" style="margin-top:12px">' +
                '<div class="form-row" style="align-items:flex-start"><span class="k" style="padding-top:2px">简介</span>' +
                '<textarea id="f-bio" rows="3" maxlength="80" placeholder="一句话介绍自己">' + U.esc(u.bio || '') + '</textarea></div>' +
                '<div class="form-row"><span class="k">标签</span><input id="f-tags" value="' + U.esc((u.tags || []).join('、')) + '" placeholder="用、分隔，例如：设计、徒步"></div>' +
                '</div>' +

                '<div class="privacy-note" style="margin:12px 16px 0">' + U.icon('shield', 'soft', 'ico-xs') +
                '姓名、部门、职位、工位与简介会展示在你的公开主页；手机与邮箱仅管理员可见。</div>' +

                '<div style="padding:18px 16px"><button class="btn btn-primary btn-block" id="save">保存</button></div>' +
                '</div>'
            );
        },

        mount: function (root) {
            var grad = XHApi.me().user.avatarGrad;
            Array.prototype.forEach.call(root.querySelectorAll('[data-grad]'), function (el) {
                el.addEventListener('click', function () {
                    grad = el.dataset.grad;
                    Array.prototype.forEach.call(root.querySelectorAll('[data-grad]'), function (x) {
                        x.classList.toggle('on', x.dataset.grad === grad);
                    });
                });
            });

            root.querySelector('#save').addEventListener('click', function () {
                var name = root.querySelector('#f-name').value.trim();
                if (!name) return U.toast('姓名不能为空');
                var tags = root.querySelector('#f-tags').value.split(/[、,，\s]+/).filter(Boolean).slice(0, 6);
                XHApi.updateProfile({
                    name: name,
                    dept: root.querySelector('#f-dept').value.trim(),
                    title: root.querySelector('#f-title').value.trim(),
                    location: root.querySelector('#f-location').value.trim(),
                    phone: root.querySelector('#f-phone').value.trim(),
                    email: root.querySelector('#f-email').value.trim(),
                    bio: root.querySelector('#f-bio').value.trim(),
                    tags: tags,
                    avatarText: name.slice(0, 1),
                    avatarGrad: grad,
                }).then(function () {
                    U.toast('已保存');
                    U.haptic();
                    XH.reloadTabs();
                    setTimeout(function () { XH.back(); }, 500);
                });
            });
        },
    };

    /* ==================== 称号与证书 ==================== */
    window.XHViews.honors = {
        title: '称号与证书',

        render: function () {
            var p = XHApi.profile(XHApi.me().user.id);
            var titles = p.honors.filter(function (h) { return h.kind === 'title'; });
            var certs = p.honors.filter(function (h) { return h.kind === 'cert'; });

            return (
                '<div class="pg">' +
                '<div class="navbar solid"><div class="back" data-back><i></i></div><div class="nav-title">称号与证书</div></div>' +

                '<div class="card" style="margin:0 16px 14px;background:linear-gradient(128deg,#5b39f0,#8b5cf6 58%,#f472b6 135%);color:#fff">' +
                '<div style="font-size:10.5px;opacity:.75">已获得</div>' +
                '<div class="row" style="align-items:flex-end;gap:18px;margin-top:4px">' +
                '<div><span class="num" style="font-size:28px;font-weight:700">' + titles.length + '</span><span style="font-size:11px;opacity:.75;margin-left:3px">个称号</span></div>' +
                '<div><span class="num" style="font-size:28px;font-weight:700">' + certs.length + '</span><span style="font-size:11px;opacity:.75;margin-left:3px">张证书</span></div>' +
                '</div>' +
                '<div style="font-size:10px;opacity:.7;margin-top:10px;line-height:1.6">称号与证书会同步展示在你的公开主页，作为企业内的荣誉记录。</div>' +
                '</div>' +

                '<div class="me-sec"><div class="t">称号</div><div class="more" id="add-title">+ 上传称号</div></div>' +
                '<div class="honor-grid">' +
                titles.map(function (h) { return honorCard(h, true); }).join('') +
                '<div class="upload-card" data-add="title"><span class="plus">+</span><span class="t">上传新称号</span><span class="h">支持上传证书照片</span></div>' +
                '</div>' +

                '<div class="me-sec"><div class="t">证书</div><div class="more" id="add-cert">+ 上传证书</div></div>' +
                '<div class="honor-grid">' +
                certs.map(function (h) { return honorCard(h, true); }).join('') +
                '<div class="upload-card" data-add="cert"><span class="plus">+</span><span class="t">上传新证书</span><span class="h">支持上传证书照片</span></div>' +
                '</div>' +

                '<div style="height:20px"></div>' +
                '</div>'
            );
        },

        mount: function (root) {
            function openForm(kind) {
                U.sheet({
                    title: kind === 'cert' ? '上传证书' : '上传称号',
                    sub: '填写荣誉信息，可附上证书照片，提交后在主页公开展示。',
                    body:
                        '<div style="margin-top:12px">' +
                        '<div class="field"><label>名称</label><input id="h-name" placeholder="例如：星海之星 / 交互设计进阶认证"></div>' +
                        '<div class="field-row">' +
                        '<div class="field"><label>级别 / 期数</label><input id="h-level" placeholder="例如：2026 Q2"></div>' +
                        '<div class="field"><label>颁发方</label><input id="h-issuer" placeholder="例如：总裁办"></div>' +
                        '</div>' +
                        '<div class="field"><label>证书照片（可选）</label>' +
                        '<div class="row gap8"><label class="btn btn-soft btn-sm" style="cursor:pointer">选择图片<input type="file" id="h-file" accept="image/*" style="display:none"></label>' +
                        '<span class="t-xs" id="h-filename">未选择</span></div></div>' +
                        '<div class="privacy-note">' + U.icon('shield', 'soft', 'ico-xs') + '模板演示会把图片压缩后保存在本机，正式版请上传到企业文件存储。</div>' +
                        '</div>',
                    actions: [
                        { label: '取消' },
                        {
                            label: '保存',
                            primary: true,
                            keep: true,
                            onClick: function (btn) {
                                var name = document.getElementById('h-name').value.trim();
                                if (!name) {
                                    U.toast('请填写名称');
                                    return;
                                }
                                btn.textContent = '保存中…';
                                XHApi.addHonor({
                                    kind: kind,
                                    name: name,
                                    level: document.getElementById('h-level').value.trim(),
                                    issuer: document.getElementById('h-issuer').value.trim(),
                                    image: window.__honorImage || '',
                                    grad: ['g1', 'g2', 'g4', 'g7'][Math.floor(Math.random() * 4)],
                                }).then(function () {
                                    window.__honorImage = '';
                                    U.closeSheet();
                                    U.toast('已添加到主页');
                                    U.haptic();
                                    XH.refresh();
                                });
                            },
                        },
                    ],
                });

                setTimeout(function () {
                    var file = document.getElementById('h-file');
                    if (!file) return;
                    file.addEventListener('change', function () {
                        var f = file.files && file.files[0];
                        if (!f) return;
                        document.getElementById('h-filename').textContent = f.name;
                        compress(f, function (data) {
                            window.__honorImage = data;
                        });
                    });
                }, 30);
            }

            function compress(file, cb) {
                var img = new Image();
                var reader = new FileReader();
                reader.onload = function () {
                    img.onload = function () {
                        var max = 720;
                        var scale = Math.min(1, max / Math.max(img.width, img.height));
                        var c = document.createElement('canvas');
                        c.width = Math.round(img.width * scale);
                        c.height = Math.round(img.height * scale);
                        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                        cb(c.toDataURL('image/jpeg', 0.72));
                    };
                    img.src = reader.result;
                };
                reader.readAsDataURL(file);
            }

            Array.prototype.forEach.call(root.querySelectorAll('[data-add]'), function (el) {
                el.addEventListener('click', function () { openForm(el.dataset.add); });
            });
            var at = root.querySelector('#add-title');
            if (at) at.addEventListener('click', function () { openForm('title'); });
            var ac = root.querySelector('#add-cert');
            if (ac) ac.addEventListener('click', function () { openForm('cert'); });

            Array.prototype.forEach.call(root.querySelectorAll('[data-del]'), function (el) {
                el.addEventListener('click', function (e) {
                    e.stopPropagation();
                    U.confirm('删除这条荣誉？', '删除后主页将不再展示，操作不可撤销。', '删除', true).then(function (ok) {
                        if (ok) {
                            XHApi.removeHonor(el.dataset.del);
                            U.toast('已删除');
                            XH.refresh();
                        }
                    });
                });
            });
        },
    };
})();
