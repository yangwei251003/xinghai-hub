/**
 * 业务逻辑冒烟测试（Node 环境，用 wx 桩模拟小程序存储）
 * 用法：node tools/test-core.js
 */
const path = require('path');

const store = {};
global.wx = {
    getStorageSync: (k) => store[k],
    setStorageSync: (k, v) => {
        store[k] = v;
    },
};

const api = require(path.join(__dirname, '../miniprogram/utils/api.js'));

const assert = require('node:assert/strict');
const core = require('../miniprogram/utils/core');
const seed = require('../miniprogram/utils/seed');
for (const [status, change] of Object.entries({
    soon: {status:'soon'}, full: {capacity:0}, closed: {startTs:Date.now()-1},
    joined: {joinedByMe:true}, open: {status:'open'}
})) {
    const state = core.createState(seed);
    const a = state.activities.find(a=>a.id==='act_workshop');
    Object.assign(a,{startTs:Date.now()+3600000},change);
    assert.equal(core.activity(state,a.id).status,status);
    const before=JSON.stringify(state);
    assert.equal(core.joinActivity(state,a.id).ok,status==='open');
    if(status!=='open') assert.equal(JSON.stringify(state),before);
    const after=JSON.stringify(state);
    assert.equal(core.joinActivity(state,a.id).ok,false);
    assert.equal(JSON.stringify(state),after);
}

let pass = 0;
let fail = 0;

function ok(cond, label, extra) {
    if (cond) {
        pass++;
        console.log('  ✓ ' + label);
    } else {
        fail++;
        console.log('  ✗ ' + label + (extra !== undefined ? '  -> ' + JSON.stringify(extra) : ''));
    }
}

(async () => {
    console.log('\n[1] 初始化与首页');
    const boot = await api.bootstrap();
    ok(boot.me_profile.name === '林知远', '当前用户是林知远');
    ok(boot.isAdmin === false, '普通员工不是管理员');
    ok(boot.growth.km > 0 && boot.growth.level.name, '成长里程有值：' + boot.growth.km + 'km / ' + boot.growth.level.name);
    ok(boot.tenure.badge === '元老', '司龄徽章为元老：' + boot.tenure.text);

    const hall = await api.hall();
    ok(hall.list.length === 6, '活动列表 6 条', hall.list.length);
    ok(hall.announcements.length === 2, '置顶公告 2 条', hall.announcements.length);
    ok(hall.hot.length === 3, '热门活动 3 条', hall.hot.length);
    ok(hall.unread === 3, '未读消息 3 条', hall.unread);

    console.log('\n[2] 报名活动');
    const before = hall.user.available;
    const join = await api.joinActivity('act_workshop');
    ok(join.ok && join.points === 30, '报名成功并得 30 积分', join);
    const join2 = await api.joinActivity('act_workshop');
    ok(!join2.ok, '重复报名被拦截');
    const hall2 = await api.hall();
    ok(hall2.user.available === before + 30, '积分余额 +30', [before, hall2.user.available]);
    ok(hall2.list.find((a) => a.id === 'act_workshop').joinedByMe === true, '列表已标记报名');

    console.log('\n[3] 兑换奖品');
    const coffee = await api.reward('rw_coffee');
    const stockBefore = coffee.stock;
    const rd = await api.redeem('rw_coffee');
    ok(rd.ok && /^XH-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(rd.redemption.code), '生成规范兑换码 ' + (rd.redemption && rd.redemption.code));
    const coffee2 = await api.reward('rw_coffee');
    ok(coffee2.stock === stockBefore - 1, '库存实时减少', [stockBefore, coffee2.stock]);
    const soldOut = await api.redeem('rw_badge');
    ok(!soldOut.ok, '售罄奖品不可兑换：' + soldOut.msg);
    const poor = await api.redeem('rw_keyboard');
    ok(!poor.ok, '积分不足被拦截：' + poor.msg);

    const rec = await api.records();
    ok(rec.redemptions.length >= 3, '兑换记录已新增', rec.redemptions.length);
    ok(rec.logs[0].delta === -120, '积分流水首条为 -120', rec.logs[0]);

    console.log('\n[4] 排行榜');
    const board = await api.leaderboard('quarter');
    ok(board.cutoff === Math.ceil(board.total * 0.3), '前 30% 人数正确：' + board.cutoff + '/' + board.total);
    ok(board.list.length === board.cutoff, '榜单条数等于截断人数');
    ok(board.mine && board.mine.rank > 0, '本人排名：' + board.mine.rank);

    console.log('\n[5] 通知与评论');
    const notice = await api.notice('nt_1024');
    ok(notice.comments.length === 3, '初始评论 3 条');
    const c = await api.addComment('nt_1024', '测试评论');
    ok(c.ok && c.comment.text === '测试评论', '评论发布成功');
    const notice2 = await api.notice('nt_1024');
    ok(notice2.comments.length === 4, '评论数 +1');
    const like = await api.likeNotice('nt_1024');
    ok(like.liked === true, '点赞成功');

    console.log('\n[6] 管理端权限');
    const denied = await api.publishNotice({ type: 'article', title: 'x', body: [] });
    ok(!denied.ok, '普通员工不能发公告');
    const moment = await api.publishNotice({ type: 'moment', text: '大家好' });
    ok(moment.ok, '普通员工可以在交流室发言');

    await api.switchUser('u_sun');
    const adminBoot = await api.bootstrap();
    ok(adminBoot.isAdmin === true, '切换为管理员成功');

    const pub = await api.publishNotice({ type: 'article', title: '测试公告', summary: '摘要', body: [{ type: 'p', text: '正文' }] });
    ok(pub.ok, '管理员发布公告成功');
    const verify = await api.verifyCode(rd.redemption.code);
    ok(verify.ok, '兑换码核销成功');
    const verify2 = await api.verifyCode(rd.redemption.code);
    ok(!verify2.ok, '重复核销被拦截');
    const grant = await api.grantPoints({ userId: 'u_lin', amount: 100, reason: '测试发放' });
    ok(grant.ok && grant.user.available === hall2.user.available - 120 + 100, '发放积分到账', grant.user && grant.user.available);

    const newReward = await api.saveReward({ name: '测试奖品', points: 66, stock: 3, cat: '实物' });
    ok(newReward.ok, '上架新奖品成功');
    const list = await api.rewards('全部', 'hot');
    ok(list.some((r) => r.name === '测试奖品'), '新奖品出现在列表');

    const fb = await api.sendFeedback({ type: '投诉', text: '测试反馈内容' });
    ok(fb.ok, '反馈提交成功');

    console.log('\n[7] 隐私规则');
    const other = await api.profile('u_zhou');
    ok(other.available === null && other.year === null, '他人主页不返回当前积分与年度积分');
    ok(other.history > 0, '他人主页返回历史总积分');
    const self = await api.profile('u_sun');
    ok(self.available !== null, '本人主页可见当前积分');

    console.log('\n[8] 演示数据重置');
    await api.resetDemo();
    const fresh = await api.hall();
    ok(fresh.list.find((a) => a.id === 'act_workshop').joinedByMe === false, '重置后报名状态恢复');

    console.log('\n[9] 个人工作台');
    await api.resetDemo();
    await api.switchUser('u_lin');
    const wb = await api.workbench();
    ok(wb.counts.schedule > 0, '今日日程 ' + wb.counts.schedule + ' 条');
    ok(wb.counts.doing === 2, '进行中任务 2 个', wb.counts.doing);
    ok(wb.counts.todo > 0, '待办 ' + wb.counts.todo + ' 条');
    ok(wb.week.length === 7, '本周节奏 7 天');

    const cal = await api.calendar();
    ok(cal.cells.length === 42 || cal.cells.length === 35, '月视图格子数 ' + cal.cells.length);
    ok(cal.cells.some((c) => c.isToday), '今天有标记');
    ok(cal.cells.filter((c) => c.count > 0).length >= 4, '有日程的日期 ' + cal.cells.filter((c) => c.count > 0).length + ' 天');

    const add = await api.addSchedule({ date: wb.today, start: '19:00', end: '20:00', title: '健身', place: '公司健身房' });
    ok(add.ok, '新增日程成功');
    const afterAdd = await api.schedules(wb.today);
    ok(afterAdd.some((s) => s.title === '健身'), '日程已落库');

    const plan = await api.planImport({ date: wb.today, text: '19:30 临时评审\n读书 30 分钟' });
    ok(plan.items.length === 2, '解析出 2 条', plan.items.length);
    ok(plan.conflicts >= 1, '与 19:00 健身冲突并被顺延：' + plan.items.map((i) => i.start + '-' + i.end).join(','));
    const applied = await api.applyImport({ date: wb.today, text: '19:30 临时评审\n读书 30 分钟' });
    ok(applied.ok && applied.count === 2, '导入写入 2 条');

    const goal = await api.addGoal({ title: '测试目标', deadline: wb.today, milestones: ['第一步', '第二步'] });
    ok(goal.ok && goal.goal.progress === 0, '新目标进度 0');
    const ms = goal.goal.milestones[0].id;
    const toggled = await api.toggleMilestone(goal.goal.id, ms);
    ok(toggled.goal.progress === 50, '勾选里程碑后进度 50%');
    await api.removeGoal(goal.goal.id);

    const tasks0 = await api.tasks();
    const firstDoing = tasks0.doing[0];
    await api.cycleTask(firstDoing.id);
    const tasks1 = await api.tasks();
    ok(tasks1.done.some((t) => t.id === firstDoing.id), '任务从进行中流转到已完成');

    const todos0 = await api.todos();
    const todoItem = todos0.open[0];
    await api.toggleTodo(todoItem.id);
    const todos1 = await api.todos();
    ok(todos1.done.some((t) => t.id === todoItem.id), '待办勾选生效');

    const fav = await api.addFavorite({ type: 'link', title: '测试收藏', url: 'https://example.com' });
    ok(fav.ok, '收藏新增成功');
    ok((await api.favorites('链接')).some((f) => f.title === '测试收藏'), '按类型筛选能查到');
    await api.removeFavorite(fav.favorite.id);

    const f0 = await api.focusInfo();
    const focusRec = await api.recordFocus(25, '写方案');
    ok(focusRec.focus.todayMinutes === f0.todayMinutes + 25, '番茄钟累计分钟 +25');

    const m0 = await api.motivation();
    const m1 = await api.nextQuote();
    ok(m0.quote.text !== m1.quote.text, '励志语可轮换');
    ok(m0.care.length === 3, '关怀卡片 3 张');

    console.log('\n----------------------------------------');
    console.log(`通过 ${pass} 项，失败 ${fail} 项`);
    process.exit(fail ? 1 : 0);
})();

{
 const state=core.createState(seed);
 const a=state.activities.find(x=>x.id==='act_workshop');
 const start=core.hall(state).user.available;
 assert.equal(core.attend(state,a.id).ok,false);
 assert.equal(core.joinActivity(state,a.id,true).ok,true);
 assert.equal(core.hall(state).user.available,start);
 assert.equal(core.joinActivity(state,a.id,true).ok,false);
 assert.equal(core.attend(state,a.id).ok,true);
 assert.equal(core.attend(state,a.id).ok,false);
 assert.equal(core.hall(state).user.available,start+a.points);
 const r=state.rewards.find(x=>x.stock&&x.points<=start+a.points);
 assert.equal(core.redeem(state,r.id).ok,true);
 assert.deepEqual(state.participation.map(x=>x.kind),['兑换','积分到账','模拟出席','报名']);
 assert.equal(state.participation[0].balance,start+a.points-r.points);
}
