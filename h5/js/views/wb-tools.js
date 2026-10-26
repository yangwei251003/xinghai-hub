(function () {
    var U = window.XHUI;

    var TYPE_GRAD = { work: 'g6', meeting: 'g1', activity: 'g5', personal: 'g7', import: 'g4' };
    var TYPE_NAME = { work: '工作', meeting: '会议', activity: '活动', personal: '个人', import: '导入' };

    var cal = { year: null, month: null, selected: null };
    var taskTab = 'doing';
    var favType = '全部';
    var favQuery = '';

    function pad(n) {
        return n < 10 ? '0' + n : '' + n;
    }

    function todayStr() {
        var d = new Date();
        return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    }

    function dayLabel(ds) {
        var p = ds.split('-');
        var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
        return Number(p[1]) + ' 月 ' + Number(p[2]) + ' 日 · 周' + '日一二三四五六'.charAt(d.getDay());
    }

    /* ==================== 日程表 ==================== */
    window.XHViews.calendar = {
        title: '日程表',

        render: function () {
            var now = new Date();
            if (!cal.year) {
                cal.year = now.getFullYear();
                cal.month = now.getMonth() + 1;
                cal.selected = todayStr();
            }
            var m = XHApi.calendar(cal.year, cal.month);
            var list = XHApi.schedules(cal.selected);

            return (
                '<div class="pg">' +
                '<div class="navbar solid"><div class="back" data-back><i></i></div><div class="nav-title">日程表</div>' +
                '<div class="nav-right" id="cal-add">+ 新建</div></div>' +

                '<div class="cal-head">' +
                '<div class="cal-title">' + m.title + '</div>' +
                '<div class="cal-nav">' +
                '<span class="cal-today-btn" id="cal-today">今天</span>' +
                '<div class="cal-arrow prev" id="cal-prev"><i></i></div>' +
                '<div class="cal-arrow next" id="cal-next"><i></i></div>' +
                '</div>' +
                '</div>' +

                '<div class="cal-week">' + m.weekdays.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div>' +
                '<div class="cal-grid">' +
                m.cells
                    .map(function (c) {
                        return (
                            '<div class="cal-cell ' + (c.inMonth ? '' : 'out') + ' ' + (c.isToday ? 'today' : '') + ' ' + (c.date === cal.selected ? 'sel' : '') + '" data-date="' + c.date + '">' +
                            '<span class="d">' + c.day + '</span>' +
                            '<span class="cal-dots">' +
                            c.dots.map(function (g) { return '<i class="cal-dot ' + g + '"></i>'; }).join('') +
                            '</span>' +
                            '</div>'
                        );
                    })
                    .join('') +
                '</div>' +

                '<div class="cal-day-head">' +
                '<div class="t">' + dayLabel(cal.selected) + '</div>' +
                '<div class="c">' + list.length + ' 项安排</div>' +
                '</div>' +

                (list.length
                    ? '<div class="tl-list">' +
                      list
                          .map(function (s) {
                              return (
                                  '<div class="tl-row" data-sid="' + s.id + '">' +
                                  '<div class="tl-time">' + s.start + '</div>' +
                                  '<div class="tl-check ' + (s.done ? 'on' : '') + '" data-check="' + s.id + '"></div>' +
                                  '<div class="tl-body ' + s.color + '" data-edit="' + s.id + '">' +
                                  '<div class="tl-title ' + (s.done ? 'done' : '') + '">' + U.esc(s.title) + '</div>' +
                                  '<div class="tl-meta">' + s.start + ' - ' + s.end +
                                  (s.place ? '<span>·</span><span>' + U.esc(s.place) + '</span>' : '') +
                                  '</div>' +
                                  '</div>' +
                                  '</div>'
                              );
                          })
                          .join('') +
                      '</div>'
                    : '<div class="empty" style="padding:36px 20px"><img src="assets/ui/calendar-soft.png" alt=""><p>这天还没有安排，点右上角新建</p></div>') +

                '<div style="height:90px"></div>' +

                '<div class="cal-actions">' +
                '<button class="btn btn-soft" id="cal-import">导入日程</button>' +
                '<button class="btn btn-primary" id="cal-add2">新建日程</button>' +
                '</div>' +
                '</div>'
            );
        },

        mount: function (root) {
            function go(delta) {
                var y = cal.year;
                var m = cal.month + delta;
                if (m < 1) {
                    m = 12;
                    y -= 1;
                }
                if (m > 12) {
                    m = 1;
                    y += 1;
                }
                cal.year = y;
                cal.month = m;
                XH.refresh();
            }

            root.querySelector('#cal-prev').addEventListener('click', function () { go(-1); });
            root.querySelector('#cal-next').addEventListener('click', function () { go(1); });
            root.querySelector('#cal-today').addEventListener('click', function () {
                var n = new Date();
                cal.year = n.getFullYear();
                cal.month = n.getMonth() + 1;
                cal.selected = todayStr();
                XH.refresh();
            });

            Array.prototype.forEach.call(root.querySelectorAll('.cal-cell'), function (cell) {
                cell.addEventListener('click', function () {
                    cal.selected = cell.dataset.date;
                    var p = cal.selected.split('-');
                    cal.year = Number(p[0]);
                    cal.month = Number(p[1]);
                    U.haptic();
                    XH.refresh();
                });
            });

            Array.prototype.forEach.call(root.querySelectorAll('[data-check]'), function (el) {
                el.addEventListener('click', function (e) {
                    e.stopPropagation();
                    XHApi.toggleSchedule(el.dataset.check);
                    U.haptic();
                    XH.refresh();
                });
            });

            Array.prototype.forEach.call(root.querySelectorAll('[data-edit]'), function (el) {
                el.addEventListener('click', function () {
                    editSheet(el.dataset.edit);
                });
            });

            root.querySelector('#cal-add').addEventListener('click', addSheet);
            root.querySelector('#cal-add2').addEventListener('click', addSheet);
            root.querySelector('#cal-import').addEventListener('click', importSheet);
        },
    };

    function addSheet() {
        U.sheet({
            title: '新建日程',
            sub: '时间冲突时会提示，可稍后调整。',
            body:
                '<div class="field" style="margin-top:14px"><label>标题</label><input id="sc-title" placeholder="例如：设计方案评审"></div>' +
                '<div class="field-row">' +
                '<div class="field"><label>开始</label><input id="sc-start" type="time" value="09:00"></div>' +
                '<div class="field"><label>结束</label><input id="sc-end" type="time" value="10:00"></div>' +
                '</div>' +
                '<div class="field"><label>地点</label><input id="sc-place" placeholder="例如：12F 大会议室"></div>' +
                '<div class="field"><label>类型</label><div class="chip-row" id="sc-type">' +
                ['work', 'meeting', 'activity', 'personal'].map(function (t, i) {
                    return '<span class="chip ' + (i === 0 ? 'on' : '') + '" data-t="' + t + '">' + TYPE_NAME[t] + '</span>';
                }).join('') +
                '</div></div>',
            actions: [
                { label: '取消' },
                {
                    label: '创建',
                    primary: true,
                    onClick: function () {
                        var title = document.getElementById('sc-title').value.trim();
                        if (!title) {
                            U.toast('请填写标题');
                            return;
                        }
                        var t = 'work';
                        var chips = document.querySelectorAll('#sc-type .chip');
                        Array.prototype.forEach.call(chips, function (c) {
                            if (c.classList.contains('on')) t = c.dataset.t;
                        });
                        XHApi.addSchedule({
                            date: cal.selected,
                            title: title,
                            start: document.getElementById('sc-start').value || '09:00',
                            end: document.getElementById('sc-end').value || '10:00',
                            place: document.getElementById('sc-place').value.trim(),
                            type: t,
                            color: TYPE_GRAD[t],
                        });
                        U.toast('已加入日程');
                        U.haptic();
                        XH.refresh();
                    },
                },
            ],
        });

        var chips = document.querySelectorAll('#sc-type .chip');
        Array.prototype.forEach.call(chips, function (c) {
            c.addEventListener('click', function () {
                Array.prototype.forEach.call(chips, function (x) { x.classList.remove('on'); });
                c.classList.add('on');
            });
        });
    }

    function editSheet(id) {
        var s = XHApi.schedules(cal.selected).filter(function (x) { return x.id === id; })[0];
        if (!s) return;
        U.sheet({
            title: '编辑日程',
            body:
                '<div class="field" style="margin-top:14px"><label>标题</label><input id="ed-title" value="' + U.esc(s.title) + '"></div>' +
                '<div class="field-row">' +
                '<div class="field"><label>开始</label><input id="ed-start" type="time" value="' + s.start + '"></div>' +
                '<div class="field"><label>结束</label><input id="ed-end" type="time" value="' + s.end + '"></div>' +
                '</div>' +
                '<div class="field"><label>地点</label><input id="ed-place" value="' + U.esc(s.place || '') + '"></div>',
            actions: [
                {
                    label: '删除',
                    onClick: function () {
                        XHApi.removeSchedule(id);
                        U.toast('已删除');
                        XH.refresh();
                    },
                },
                {
                    label: '保存',
                    primary: true,
                    onClick: function () {
                        XHApi.updateSchedule(id, {
                            title: document.getElementById('ed-title').value.trim() || s.title,
                            start: document.getElementById('ed-start').value || s.start,
                            end: document.getElementById('ed-end').value || s.end,
                            place: document.getElementById('ed-place').value.trim(),
                        });
                        U.toast('已保存');
                        XH.refresh();
                    },
                },
            ],
        });
    }

    function importSheet() {
        var body =
            '<div class="field" style="margin-top:14px"><label>粘贴日程文本</label>' +
            '<textarea id="im-text" placeholder="每行一条，例如：\n09:00 产品周会\n10:30-11:30 方案评审\n整理访谈纪要"></textarea></div>' +
            '<div class="row" style="gap:10px">' +
            '<button class="btn btn-soft btn-sm" id="im-demo" style="flex:1">填入示例</button>' +
            '<button class="btn btn-soft btn-sm" id="im-act" style="flex:1">导入已报名活动</button>' +
            '</div>' +
            '<div class="import-preview" id="im-preview" style="display:none"></div>';

        U.sheet({
            title: '导入日程',
            sub: '带时间的按原时间排；没写时间的自动顺排。与已有安排冲突时自动往后顺延。',
            body: body,
            actions: [
                { label: '取消' },
                {
                    label: '确认导入',
                    primary: true,
                    onClick: function () {
                        var text = document.getElementById('im-text').value.trim();
                        if (!text) {
                            U.toast('请先粘贴日程');
                            return;
                        }
                        var res = XHApi.applyImport({ date: cal.selected, text: text });
                        U.toast('已导入 ' + res.count + ' 条日程');
                        U.haptic();
                        XH.refresh();
                    },
                },
            ],
        });

        var ta = document.getElementById('im-text');
        var preview = document.getElementById('im-preview');

        function update() {
            var text = ta.value.trim();
            if (!text) {
                preview.style.display = 'none';
                return;
            }
            var plan = XHApi.planImport({ date: cal.selected, text: text });
            preview.style.display = 'block';
            preview.innerHTML =
                '<div class="t-xs" style="margin-bottom:6px">将导入 ' + plan.items.length + ' 条' +
                (plan.conflicts ? ' · <b style="color:#d9761a">' + plan.conflicts + ' 条已自动顺延</b>' : '') +
                '</div>' +
                plan.items
                    .map(function (it) {
                        return (
                            '<div class="import-row"><span class="tt">' + it.start + '-' + it.end + '</span>' +
                            '<span class="ell" style="flex:1">' + U.esc(it.title) + '</span>' +
                            (it.shifted ? '<span class="shift">顺延 ' + it.shiftedBy + ' 分钟</span>' : '') +
                            '</div>'
                        );
                    })
                    .join('');
        }

        ta.addEventListener('input', update);

        document.getElementById('im-demo').addEventListener('click', function () {
            ta.value = '09:00 产品周会\n10:30-11:30 方案评审\n14:00 与客户对齐需求\n整理访谈纪要\n写周报';
            update();
        });

        document.getElementById('im-act').addEventListener('click', function () {
            var r = XHApi.importFromActivities();
            ta.value = r.text || '09:00 产品周会';
            update();
        });
    }

    /* ==================== 目标制定 ==================== */
    window.XHViews.goals = {
        title: '目标制定',

        render: function () {
            var g = XHApi.wb().goals;
            var doing = g.filter(function (x) { return x.status !== 'done'; }).length;
            var avg = g.length ? Math.round(g.reduce(function (s, x) { return s + x.progress; }, 0) / g.length) : 0;

            return (
                '<div class="pg">' +
                '<div class="navbar solid"><div class="back" data-back><i></i></div><div class="nav-title">目标制定</div>' +
                '<div class="nav-right" id="goal-add">+ 新建</div></div>' +

                '<div class="sum-card">' +
                '<div class="sum-cell"><div class="v">' + doing + '<small>个</small></div><div class="l">进行中</div></div>' +
                '<div class="sum-cell"><div class="v">' + (g.length - doing) + '<small>个</small></div><div class="l">已完成</div></div>' +
                '<div class="sum-cell"><div class="v">' + avg + '<small>%</small></div><div class="l">平均进度</div></div>' +
                '</div>' +

                g
                    .map(function (x) {
                        return (
                            '<div class="goal-card">' +
                            '<div class="goal-top">' +
                            '<span class="goal-dot ' + x.grad + '"></span>' +
                            '<div class="goal-title">' + U.esc(x.title) + '</div>' +
                            (x.status === 'done'
                                ? '<span class="tag tag-mint">已达成</span>'
                                : '<span class="tag ' + (x.daysLeft < 7 ? 'tag-warm' : '') + '">剩 ' + Math.max(0, x.daysLeft) + ' 天</span>') +
                            '</div>' +
                            (x.desc ? '<div class="goal-desc">' + U.esc(x.desc) + '</div>' : '') +
                            '<div class="goal-bar"><div class="bar"><div class="bar-in" style="width:' + x.progress + '%"></div></div>' +
                            '<div class="goal-bar-row"><span>' + x.doneCount + ' / ' + x.milestones.length + ' 个里程碑</span><b>' + x.progress + '%</b></div></div>' +
                            '<div class="goal-ms">' +
                            x.milestones
                                .map(function (ms) {
                                    return (
                                        '<div class="goal-ms-row ' + (ms.done ? 'on' : '') + '" data-goal="' + x.id + '" data-ms="' + ms.id + '">' +
                                        '<span class="box"></span><span class="tx">' + U.esc(ms.text) + '</span>' +
                                        '</div>'
                                    );
                                })
                                .join('') +
                            '</div>' +
                            '</div>'
                        );
                    })
                    .join('') +

                '<div style="height:30px"></div>' +
                '</div>'
            );
        },

        mount: function (root) {
            Array.prototype.forEach.call(root.querySelectorAll('[data-ms]'), function (el) {
                el.addEventListener('click', function () {
                    XHApi.toggleMilestone(el.dataset.goal, el.dataset.ms);
                    U.haptic();
                    XH.refresh();
                });
            });

            root.querySelector('#goal-add').addEventListener('click', function () {
                U.sheet({
                    title: '新建目标',
                    sub: '拆成 3 个里程碑，更容易坚持。',
                    body:
                        '<div class="field" style="margin-top:14px"><label>目标</label><input id="gl-title" placeholder="例如：通过交互设计高级认证"></div>' +
                        '<div class="field"><label>说明</label><input id="gl-desc" placeholder="为什么想完成它"></div>' +
                        '<div class="field"><label>截止日期</label><input id="gl-deadline" type="date"></div>' +
                        '<div class="field"><label>里程碑（每行一个）</label><textarea id="gl-ms" placeholder="完成课程\n提交作品集\n通过答辩"></textarea></div>',
                    actions: [
                        { label: '取消' },
                        {
                            label: '创建',
                            primary: true,
                            onClick: function () {
                                var title = document.getElementById('gl-title').value.trim();
                                if (!title) {
                                    U.toast('请填写目标');
                                    return;
                                }
                                XHApi.addGoal({
                                    title: title,
                                    desc: document.getElementById('gl-desc').value.trim(),
                                    deadline: document.getElementById('gl-deadline').value || '',
                                    grad: ['g1', 'g4', 'g6', 'g7'][Math.floor(Math.random() * 4)],
                                    milestones: document.getElementById('gl-ms').value.split(/\n+/).filter(Boolean),
                                });
                                U.toast('目标已创建');
                                U.haptic();
                                XH.refresh();
                            },
                        },
                    ],
                });
            });
        },
    };

    /* ==================== 任务管理 ==================== */
    window.XHViews.tasks = {
        title: '任务管理',

        render: function () {
            var t = XHApi.tasks();
            var overdue = t.todo.concat(t.doing).filter(function (x) {
                return x.overdue;
            }).length;

            var groups = [
                { k: 'doing', l: '进行中', list: t.doing, hint: '正在推进' },
                { k: 'todo', l: '待处理', list: t.todo, hint: '等待开始' },
                { k: 'done', l: '已完成', list: t.done, hint: '本周期' },
            ];

            function card(x) {
                return (
                    '<div class="task-card p-' + x.priority + ' ' + (x.status === 'done' ? 'done' : '') + '" data-task="' + x.id + '">' +
                    '<div class="task-main">' +
                    '<div class="task-title">' + U.esc(x.title) + '</div>' +
                    '<div class="task-meta">' +
                    (x.project ? '<span>' + U.esc(x.project) + '</span><span>·</span>' : '') +
                    '<span class="' + (x.overdue ? 'late' : '') + '">' + (x.overdue ? '已逾期 ' : '') + x.dueText + '</span>' +
                    (x.tag ? '<span class="tag tag-gray">' + U.esc(x.tag) + '</span>' : '') +
                    '</div>' +
                    '</div>' +
                    '<div class="task-next"><i></i></div>' +
                    '</div>'
                );
            }

            return (
                '<div class="pg">' +
                '<div class="navbar solid"><div class="back" data-back><i></i></div><div class="nav-title">任务管理</div>' +
                '<div class="nav-right" id="task-add">+ 新建</div></div>' +

                '<div class="task-sum">' +
                '<div class="ts"><div class="v">' + t.total + '</div><div class="l">全部任务</div></div>' +
                '<div class="ts"><div class="v">' + t.doing.length + '</div><div class="l">进行中</div></div>' +
                '<div class="ts"><div class="v warn">' + overdue + '</div><div class="l">已逾期</div></div>' +
                '</div>' +

                '<div class="t-xs" style="padding:0 16px 4px">点按任务即可推进状态：待处理 → 进行中 → 已完成</div>' +

                groups
                    .map(function (g) {
                        if (!g.list.length) return '';
                        return (
                            '<div class="task-group"><div class="t">' + g.l + '</div>' +
                            '<div class="c">' + g.list.length + ' · ' + g.hint + '</div></div>' +
                            g.list.map(card).join('')
                        );
                    })
                    .join('') +

                '<div style="height:30px"></div>' +
                '</div>'
            );
        },

        mount: function (root) {
            Array.prototype.forEach.call(root.querySelectorAll('[data-task]'), function (el) {
                el.addEventListener('click', function () {
                    var r = XHApi.cycleTask(el.dataset.task);
                    U.haptic();
                    if (r.ok) U.toast(r.task.status === 'done' ? '已完成' : r.task.status === 'doing' ? '已开始处理' : '已回到待处理');
                    XH.refresh();
                });
            });

            root.querySelector('#task-add').addEventListener('click', function () {
                U.sheet({
                    title: '新建任务',
                    body:
                        '<div class="field" style="margin-top:14px"><label>任务</label><input id="tk-title" placeholder="例如：完成积分商城交互稿"></div>' +
                        '<div class="field"><label>项目</label><input id="tk-project" placeholder="例如：积分商城"></div>' +
                        '<div class="field"><label>优先级</label><div class="chip-row" id="tk-prio">' +
                        ['high:高', 'mid:中', 'low:低'].map(function (p, i) {
                            var kv = p.split(':');
                            return '<span class="chip ' + (i === 1 ? 'on' : '') + '" data-p="' + kv[0] + '">' + kv[1] + '</span>';
                        }).join('') +
                        '</div></div>' +
                        '<div class="field"><label>截止日期</label><input id="tk-due" type="date"></div>',
                    actions: [
                        { label: '取消' },
                        {
                            label: '创建',
                            primary: true,
                            onClick: function () {
                                var title = document.getElementById('tk-title').value.trim();
                                if (!title) {
                                    U.toast('请填写任务');
                                    return;
                                }
                                var p = 'mid';
                                Array.prototype.forEach.call(document.querySelectorAll('#tk-prio .chip'), function (c) {
                                    if (c.classList.contains('on')) p = c.dataset.p;
                                });
                                XHApi.addTask({
                                    title: title,
                                    project: document.getElementById('tk-project').value.trim(),
                                    priority: p,
                                    due: document.getElementById('tk-due').value || todayStr(),
                                });
                                U.toast('任务已创建');
                                XH.refresh();
                            },
                        },
                    ],
                });
                var chips = document.querySelectorAll('#tk-prio .chip');
                Array.prototype.forEach.call(chips, function (c) {
                    c.addEventListener('click', function () {
                        Array.prototype.forEach.call(chips, function (x) { x.classList.remove('on'); });
                        c.classList.add('on');
                    });
                });
            });
        },
    };

    /* ==================== 待办事项 ==================== */
    window.XHViews.todos = {
        title: '待办事项',

        render: function () {
            var t = XHApi.todos();
            return (
                '<div class="pg">' +
                '<div class="navbar solid"><div class="back" data-back><i></i></div><div class="nav-title">待办事项</div>' +
                '<div class="nav-right">' + t.open.length + ' 项待完成</div></div>' +

                '<div class="todo-add">' +
                '<input id="todo-input" placeholder="添加一条待办，回车即可" maxlength="60">' +
                '<div class="add" id="todo-add">+</div>' +
                '</div>' +

                '<div class="card" style="margin:0 16px;padding:2px 16px">' +
                (t.open.length
                    ? t.open
                          .map(function (x) {
                              return (
                                  '<div class="todo-row ' + (x.done ? 'done' : '') + '">' +
                                  '<div class="todo-check ' + (x.done ? 'on' : '') + '" data-check="' + x.id + '"></div>' +
                                  '<div class="todo-text">' + U.esc(x.text) + '</div>' +
                                  '<span class="todo-star ' + (x.important ? 'on' : '') + '" data-imp="' + x.id + '">★</span>' +
                                  '<span class="todo-del" data-del="' + x.id + '"><img src="assets/ui/close-soft.png" alt=""></span>' +
                                  '</div>'
                              );
                          })
                          .join('')
                    : '<div style="padding:26px 0;text-align:center;color:var(--ink-3);font-size:12px">今天的待办都完成了 🎉</div>') +
                '</div>' +

                (t.done.length
                    ? '<div class="me-sec"><div class="t">已完成 ' + t.done.length + '</div></div>' +
                      '<div class="card" style="margin:0 16px;padding:2px 16px;opacity:.72">' +
                      t.done
                          .map(function (x) {
                              return (
                                  '<div class="todo-row done">' +
                                  '<div class="todo-check on" data-check="' + x.id + '"></div>' +
                                  '<div class="todo-text">' + U.esc(x.text) + '</div>' +
                                  '<span class="todo-del" data-del="' + x.id + '"><img src="assets/ui/close-soft.png" alt=""></span>' +
                                  '</div>'
                              );
                          })
                          .join('') +
                      '</div>'
                    : '') +

                '<div style="height:30px"></div>' +
                '</div>'
            );
        },

        mount: function (root) {
            var input = root.querySelector('#todo-input');

            function add() {
                var v = input.value.trim();
                if (!v) return;
                XHApi.addTodo(v);
                input.value = '';
                U.haptic();
                XH.refresh();
                setTimeout(function () {
                    var el = document.getElementById('todo-input');
                    if (el) el.focus();
                }, 30);
            }

            root.querySelector('#todo-add').addEventListener('click', add);
            input.addEventListener('keydown', function (e) {
                if (e.key === 'Enter') add();
            });

            Array.prototype.forEach.call(root.querySelectorAll('[data-check]'), function (el) {
                el.addEventListener('click', function () {
                    XHApi.toggleTodo(el.dataset.check);
                    U.haptic();
                    XH.refresh();
                });
            });

            Array.prototype.forEach.call(root.querySelectorAll('[data-imp]'), function (el) {
                el.addEventListener('click', function () {
                    XHApi.toggleTodo(el.dataset.imp, 'important');
                    U.haptic();
                    XH.refresh();
                });
            });

            Array.prototype.forEach.call(root.querySelectorAll('[data-del]'), function (el) {
                el.addEventListener('click', function () {
                    XHApi.removeTodo(el.dataset.del);
                    U.haptic();
                    XH.refresh();
                });
            });
        },
    };

    /* ==================== 收藏夹 ==================== */
    var FAV_GRAD = { link: 'g1', table: 'g4', image: 'g2', file: 'g5' };
    var FAV_ICON = { link: 'share', table: 'chart', image: 'camera', file: 'doc' };
    var FAV_NAME = { link: '链接', table: '表格', image: '图片', file: '文件' };

    window.XHViews.favorites = {
        title: '收藏夹',

        render: function () {
            var all = XHApi.favorites(favType);
            var list = favQuery
                ? all.filter(function (f) {
                      return (f.title + f.note + f.url).toLowerCase().indexOf(favQuery.toLowerCase()) >= 0;
                  })
                : all;

            return (
                '<div class="pg">' +
                '<div class="navbar solid"><div class="back" data-back><i></i></div><div class="nav-title">收藏夹</div>' +
                '<div class="nav-right" id="fav-add">+ 添加</div></div>' +

                '<div class="fav-search"><img src="assets/ui/search-soft.png" alt=""><input id="fav-q" placeholder="搜索标题、备注或网址" value="' + U.esc(favQuery) + '"></div>' +

                '<div class="cats" style="padding-top:0;padding-bottom:10px">' +
                ['全部', '链接', '表格', '图片', '文件']
                    .map(function (t) {
                        return '<div class="cat ' + (favType === t ? 'on' : '') + '" data-ft="' + t + '">' + t + '</div>';
                    })
                    .join('') +
                '</div>' +

                (list.length
                    ? list
                          .map(function (f) {
                              return (
                                  '<div class="fav-row" data-open="' + U.esc(f.url || '') + '" data-id="' + f.id + '">' +
                                  '<div class="tile ' + (FAV_GRAD[f.type] || 'g1') + '"><img src="assets/ui/' + (FAV_ICON[f.type] || 'doc') + '-w.png" alt=""></div>' +
                                  '<div class="fav-main">' +
                                  '<div class="fav-title ell">' + U.esc(f.title) + '</div>' +
                                  (f.note ? '<div class="fav-note ell">' + U.esc(f.note) + '</div>' : '') +
                                  '<div class="fav-foot"><span>' + (FAV_NAME[f.type] || '链接') + '</span><span>·</span><span>' + U.rel(f.time) + '</span></div>' +
                                  '</div>' +
                                  '<div class="fav-open" data-del="' + f.id + '"><img src="assets/ui/close-soft.png" alt=""></div>' +
                                  '</div>'
                              );
                          })
                          .join('')
                    : U.empty('没有匹配的收藏')) +

                '<div style="height:24px"></div>' +
                '</div>'
            );
        },

        mount: function (root) {
            var q = root.querySelector('#fav-q');
            q.addEventListener('input', function () {
                favQuery = q.value.trim();
                var pos = q.selectionStart;
                XH.refresh();
                var el = document.getElementById('fav-q');
                if (el) {
                    el.focus();
                    el.setSelectionRange(pos, pos);
                }
            });

            Array.prototype.forEach.call(root.querySelectorAll('[data-ft]'), function (el) {
                el.addEventListener('click', function () {
                    favType = el.dataset.ft;
                    U.haptic();
                    XH.refresh();
                });
            });

            Array.prototype.forEach.call(root.querySelectorAll('.fav-row'), function (row) {
                row.addEventListener('click', function () {
                    var url = row.dataset.open;
                    U.toast(url ? '模板演示：打开 ' + url : '已保存到本地收藏');
                });
            });

            Array.prototype.forEach.call(root.querySelectorAll('[data-del]'), function (el) {
                el.addEventListener('click', function (e) {
                    e.stopPropagation();
                    XHApi.removeFavorite(el.dataset.del);
                    U.toast('已移除');
                    XH.refresh();
                });
            });

            root.querySelector('#fav-add').addEventListener('click', function () {
                U.sheet({
                    title: '添加收藏',
                    sub: '链接、表格、图片、文件都可以收进来。',
                    body:
                        '<div class="field" style="margin-top:14px"><label>类型</label><div class="chip-row" id="fv-type">' +
                        ['link:链接', 'table:表格', 'image:图片', 'file:文件'].map(function (t, i) {
                            var kv = t.split(':');
                            return '<span class="chip ' + (i === 0 ? 'on' : '') + '" data-t="' + kv[0] + '">' + kv[1] + '</span>';
                        }).join('') +
                        '</div></div>' +
                        '<div class="field"><label>标题</label><input id="fv-title" placeholder="例如：秋季活动主视觉"></div>' +
                        '<div class="field"><label>网址（可选）</label><input id="fv-url" placeholder="https://"></div>' +
                        '<div class="field"><label>备注（可选）</label><input id="fv-note" placeholder="一句话说明"></div>',
                    actions: [
                        { label: '取消' },
                        {
                            label: '保存',
                            primary: true,
                            onClick: function () {
                                var title = document.getElementById('fv-title').value.trim();
                                if (!title) {
                                    U.toast('请填写标题');
                                    return;
                                }
                                var t = 'link';
                                Array.prototype.forEach.call(document.querySelectorAll('#fv-type .chip'), function (c) {
                                    if (c.classList.contains('on')) t = c.dataset.t;
                                });
                                XHApi.addFavorite({
                                    type: t,
                                    title: title,
                                    url: document.getElementById('fv-url').value.trim(),
                                    note: document.getElementById('fv-note').value.trim(),
                                });
                                U.toast('已收藏');
                                XH.refresh();
                            },
                        },
                    ],
                });
                var chips = document.querySelectorAll('#fv-type .chip');
                Array.prototype.forEach.call(chips, function (c) {
                    c.addEventListener('click', function () {
                        Array.prototype.forEach.call(chips, function (x) { x.classList.remove('on'); });
                        c.classList.add('on');
                    });
                });
            });
        },
    };

    /* ==================== 番茄钟 ==================== */
    var FOCUS = {
        mode: 25,
        remain: 25 * 60,
        running: false,
        timer: null,
        done: 0,
    };
    var MODES = [
        { k: 25, l: '专注 25' },
        { k: 5, l: '短休 5' },
        { k: 15, l: '长休 15' },
    ];
    var R = 96;
    var C = 2 * Math.PI * R;

    function paintFocus() {
        var timeEl = document.getElementById('focus-time');
        if (!timeEl) return;
        var m = Math.floor(FOCUS.remain / 60);
        var s = FOCUS.remain % 60;
        timeEl.textContent = pad(m) + ':' + pad(s);
        var ring = document.getElementById('focus-progress');
        if (ring) {
            var ratio = FOCUS.remain / (FOCUS.mode * 60);
            ring.style.strokeDashoffset = String(C * (1 - ratio));
        }
        var state = document.getElementById('focus-state');
        if (state) state.textContent = FOCUS.running ? '专注中 · 保持节奏' : FOCUS.remain === FOCUS.mode * 60 ? '准备开始' : '已暂停';
        var btn = document.getElementById('focus-main');
        if (btn) btn.textContent = FOCUS.running ? '暂停' : '开始';
    }

    function stopTimer() {
        clearInterval(FOCUS.timer);
        FOCUS.timer = null;
        FOCUS.running = false;
    }

    function startTimer() {
        FOCUS.running = true;
        FOCUS.timer = setInterval(function () {
            FOCUS.remain -= 1;
            if (FOCUS.remain <= 0) {
                stopTimer();
                FOCUS.done += 1;
                if (FOCUS.mode === 25) XHApi.recordFocus(25, '专注');
                U.haptic();
                U.toast(FOCUS.mode === 25 ? '专注完成，休息一下 ☕️' : '休息结束，继续加油');
                FOCUS.remain = FOCUS.mode * 60;
                paintFocus();
                if (document.getElementById('focus-records')) XH.refresh();
                return;
            }
            paintFocus();
        }, 1000);
    }

    window.XHViews.focus = {
        title: '番茄钟',

        render: function () {
            var info = XHApi.focusInfo();
            var total = FOCUS.mode * 60;
            var ratio = FOCUS.remain / total;

            return (
                '<div class="pg">' +
                '<div class="navbar solid"><div class="back" data-back><i></i></div><div class="nav-title">番茄钟</div>' +
                '<div class="nav-right">' + info.streak + ' 天连续</div></div>' +

                '<div class="focus-wrap">' +
                '<div class="focus-ring">' +
                '<svg viewBox="0 0 220 220">' +
                '<circle cx="110" cy="110" r="' + R + '" fill="none" stroke="rgba(109,74,255,.09)" stroke-width="12"></circle>' +
                '<circle id="focus-progress" cx="110" cy="110" r="' + R + '" fill="none" stroke="url(#focusGrad)" stroke-width="12" stroke-linecap="round" ' +
                'stroke-dasharray="' + C + '" stroke-dashoffset="' + C * (1 - ratio) + '"></circle>' +
                '<defs><linearGradient id="focusGrad" x1="0" y1="0" x2="1" y2="1">' +
                '<stop offset="0%" stop-color="#6D4AFF"></stop><stop offset="60%" stop-color="#A855F7"></stop><stop offset="100%" stop-color="#F472B6"></stop>' +
                '</linearGradient></defs>' +
                '</svg>' +
                '<div style="text-align:center">' +
                '<div class="focus-time" id="focus-time">' + pad(Math.floor(FOCUS.remain / 60)) + ':' + pad(FOCUS.remain % 60) + '</div>' +
                '<div class="focus-state" id="focus-state">' + (FOCUS.running ? '专注中 · 保持节奏' : '准备开始') + '</div>' +
                '</div>' +
                '</div>' +

                '<div class="focus-modes">' +
                MODES.map(function (m) {
                    return '<div class="focus-mode ' + (FOCUS.mode === m.k ? 'on' : '') + '" data-mode="' + m.k + '">' + m.l + '</div>';
                }).join('') +
                '</div>' +

                '<div class="focus-btns">' +
                '<div class="focus-main" id="focus-main">' + (FOCUS.running ? '暂停' : '开始') + '</div>' +
                '<div class="focus-reset" id="focus-reset">复位</div>' +
                '</div>' +
                '</div>' +

                '<div class="focus-stats">' +
                '<div class="focus-stat"><div class="v">' + info.todayCount + '<small>次</small></div><div class="l">今日专注</div></div>' +
                '<div class="focus-stat"><div class="v">' + info.todayMinutes + '<small>分</small></div><div class="l">累计时长</div></div>' +
                '<div class="focus-stat"><div class="v">' + info.streak + '<small>天</small></div><div class="l">连续打卡</div></div>' +
                '</div>' +

                '<div class="me-sec"><div class="t">最近专注</div><div class="more">今天</div></div>' +
                '<div class="card" id="focus-records" style="margin:0 16px;padding:4px 16px">' +
                (info.records.length
                    ? info.records
                          .map(function (r) {
                              return (
                                  '<div class="focus-rec">' +
                                  '<span class="dot"></span>' +
                                  '<span class="nm ell">' + U.esc(r.label) + '</span>' +
                                  '<span class="mi">' + r.minutes + ' 分钟</span>' +
                                  '<span class="tm">' + U.rel(r.time) + '</span>' +
                                  '</div>'
                              );
                          })
                          .join('')
                    : '<div style="padding:20px 0;text-align:center;color:var(--ink-3);font-size:12px">还没有专注记录</div>') +
                '</div>' +

                '<div class="foot-note">离开页面计时继续 · 完成一轮自动记入今日</div>' +
                '</div>'
            );
        },

        mount: function (root) {
            paintFocus();

            root.querySelector('#focus-main').addEventListener('click', function () {
                U.haptic();
                if (FOCUS.running) {
                    stopTimer();
                } else {
                    startTimer();
                }
                paintFocus();
            });

            root.querySelector('#focus-reset').addEventListener('click', function () {
                stopTimer();
                FOCUS.remain = FOCUS.mode * 60;
                U.haptic();
                paintFocus();
            });

            Array.prototype.forEach.call(root.querySelectorAll('[data-mode]'), function (el) {
                el.addEventListener('click', function () {
                    stopTimer();
                    FOCUS.mode = Number(el.dataset.mode);
                    FOCUS.remain = FOCUS.mode * 60;
                    U.haptic();
                    XH.refresh();
                });
            });
        },
    };
})();
