# 星海 · 员工成长中心

企业活动通知与奖励积分系统 · 可二次开发模板。

一套设计、两版实现：**原生微信小程序**（16 个页面）与 **H5 移动端**（同款 13 个视图），业务逻辑共用同一份内核，方便企业按自己的后端与品牌改造。

> 演示企业「星海科技」为虚构示例，全部数据保存在本机，不依赖任何服务器。

---

## 一、先看效果

| 版本 | 怎么打开 | 适合场景 |
| --- | --- | --- |
| H5 | 浏览器打开 `h5/index.html`（建议用本地静态服务器） | 立刻预览、评审、投稿演示 |
| 单文件 | 双击 `h5/standalone.html`，样式/脚本/图标全部内联 | 发给别人看，不用起服务 |
| 小程序 | 微信开发者工具导入项目根目录，`appid` 可先用测试号 | 真实上线、二次开发 |

H5 只是「预览与演示」载体，**真正交付给企业上线的是 `miniprogram/`**。

### 本地预览

```bash
# 任意静态服务器都可以，不要用 file:// 直接双击源文件（部分浏览器会拦截本地脚本）
cd xinghai-hub
python -m http.server 8123
# 打开 http://127.0.0.1:8123/h5/index.html
```

改完样式或数据后，重新生成单文件版：

```bash
node tools/sync-core.js        # 内核与图标同步到 h5
node tools/build-standalone.js # 打包 h5/standalone.html
```

### 小程序

1. 微信开发者工具 → 导入项目 → 选择 `xinghai-hub` 根目录；
2. `project.config.json` 里 `miniprogramRoot` 已指向 `miniprogram/`，`appid` 为 `touristappid`，可换成企业自己的 AppID；
3. 编译即可运行，无需 npm、无需云开发。

---

## 二、功能地图

### 1. 活动大厅（tab 1）

- 渐变头图 + 可用积分 / 已报名 / 本季度排名；
- 管理员置顶公告自动轮播，点击直达通知详情；
- 分类筛选（培训 / 团建 / 公益 / 竞赛 / 福利）+「我报名的」快捷筛选；
- 热门活动横向卡片（按报名率排序）；
- 活动列表：封面、状态、积分、日期、地点、报名进度、报名按钮；
- 报名 → 二次确认 → 积分即时到账 + 站内消息 + 报名进度 +1。

### 2. 通知交流室（tab 2）

- **公告 · 推文**：公众号式大封面卡片，支持置顶、图文正文（段落 / 小标题 / 引用 / 列表 / 配图）、PDF 等附件；
- **交流 · 群聊**：全员群聊流，自己的消息右对齐，支持表情快捷输入、点赞、进入详情评论；
- 详情页：富文本正文、附件、点赞、转发、评论列表与评论点赞、底部评论输入。

> 权限：公告（图文 / 文件）只有管理员能发；「一句话动态」所有成员都能发。

### 3. 积分奖品仓库（tab 3）

- 顶部积分卡（可用积分 / 本年度累计 / 兑换次数）+ 积分规则说明；
- 分类与排序（推荐 / 积分从低到高 / 库存充足）；
- 两列奖品卡：热门角标、库存角标、售罄置灰遮罩、积分不足自动置灰；
- 奖品详情：大图、库存进度、说明、兑换须知、领取方式；
- 兑换：二次确认 → 扣积分 → 库存实时 -1 → 生成 `XH-XXXX-XXXX` 兑换码 → 彩带动效 → 消息通知。

### 4. 个人工作台（tab 4）

入口式架构：首页给概览与入口，具体编辑在二级页完成。

- **工作台首页**：问候 + 每日一句（每 9 秒自动轮换，可手动「换一句」）、四项概览（今日日程/进行中任务/待办/今日专注）、「接下来」、六个工具入口、本周节奏柱状图、企业文化关怀卡；
- **日程表**：月历视图（今天高亮、有安排显示圆点）、按日时间轴、点按完成、点卡片编辑/删除；**导入日程**支持粘贴文本（`09:00 产品周会` / `10:30-11:30 方案评审` / 无时间自动顺排），与已有安排冲突时自动顺延 30 分钟并逐条标注；也可一键导入已报名的公司活动；
- **目标制定**：目标 + 里程碑拆解，勾选里程碑实时算进度，显示剩余天数；
- **任务管理**：按「进行中 / 待处理 / 已完成」分区，优先级色条、逾期警示，点按任务推进状态；
- **待办事项**：内联添加、圆形勾选、重要星标、已完成折叠；
- **收藏夹**：链接 / 表格 / 图片 / 文件四类，搜索 + 类型筛选，行内打开、右侧删除；
- **番茄钟**：25 / 5 / 15 三档，圆环倒计时（离开页面继续计时），完成后自动记入今日并累计连续天数。

### 5. 我的工位（tab 5）

- 个人头部：头像、部门职位、司龄徽章（新同事 / 成长中 / 资深 / 元老）；
- 四项数据：可用积分 / 本年度累计 / 历史总积分 / 兑换次数；
- **成长里程**：年度积分 ÷ 10 = 公里数，五档等级（星尘 → 星轨 → 星环 → 星云 → 星河），显示距下一档还差多少、距年度刷新还有多少天；
- 8 宫格快捷入口 + 排行榜预览 + 称号证书横滑 + 更多菜单；
- 子页：积分明细 / 兑换记录、排行榜（本季度 / 本月，仅展示前 30%）、我的消息、称号与证书（可上传照片）、基本信息、他人主页、反馈与投诉、设置、管理控制台。

### 6. 隐藏管理端

入口：**我的 → 设置 → 切换为管理员（孙可）→ 管理控制台**。

| 标签 | 能力 |
| --- | --- |
| 概览 | 在册成员 / 待核销 / 今日新增、最近兑换、成员积分速览 |
| 发布通知 | 图文 / 文件 / 一句话三种形式，封面配色、置顶 |
| 奖品管理 | 上架奖品、设置积分与库存、查看实时库存 |
| 发放积分 | 选成员、定额度、写理由，即时到账并推送消息 |
| 核销兑换 | 输入兑换码核销，重复核销会被拦截 |

> 演示身份切换只是为了让评审在一台设备上看完整闭环。正式版由企业微信 / 钉钉 / 内部 SSO 登录返回角色，把 `settings` 页的「演示身份」整块删掉即可。

---

## 三、目录结构

```
xinghai-hub/
├─ miniprogram/                 小程序（真正的交付物）
│  ├─ app.js / app.json / app.wxss
│  ├─ pages/                    16 个页面，每个含 js / json / wxml / wxss
│  │  ├─ hall notice reward me          四个 tab
│  │  ├─ activity-detail article-detail reward-detail
│  │  ├─ records leaderboard messages
│  │  ├─ workbench calendar goals tasks todos favorites focus
│  │  ├─ user-view profile-edit honors
│  │  └─ support settings admin
│  ├─ components/nav-bar/       自定义导航（沉浸式头图 + 滚动变实心）
│  ├─ utils/
│  │  ├─ core.js                ★ 业务内核（纯 JS，两端共用）
│  │  ├─ seed.js                ★ 演示数据（字段即接口契约）
│  │  ├─ api.js                 数据接口层（mock ↔ 真实请求切换点）
│  │  ├─ util.js                时间 / 数字格式化、toast、confirm
│  │  └─ fmt.wxs                WXML 里的格式化函数
│  ├─ app.wxss                  ★ 由 H5 样式生成（单文件，不使用 @import）
│  └─ assets/tab|ui/            生成好的 PNG 图标
├─ h5/                          H5 预览版（同一套设计）
│  ├─ index.html
│  ├─ css/app.css               设计变量 + 基础组件
│  ├─ css/pages.css             页面样式（小程序样式的来源）
│  ├─ css/workbench.css         工作台样式（同样会生成到小程序）
│  ├─ js/app.js                 路由 + 底部导航
│  ├─ js/views/*.js             13 个视图
│  └─ vendor/core.js|seed.js    从 miniprogram 同步而来
├─ tools/
│  ├─ gen-icons.js              零依赖图标生成器
│  ├─ gen-wxss.js               H5 CSS → 小程序 WXSS（px ×2 → rpx）
│  ├─ sync-core.js              内核与图标同步到 h5
│  └─ test-core.js              业务逻辑冒烟测试（39 项）
└─ project.config.json
```

---

## 四、数据层：从演示数据接到企业后端

### 现状

- 小程序：`wx.getStorageSync('xh_state_v1')`
- H5：`localStorage['xh_state_v1']`
- 首次进入用 `seed.js` 初始化；所有读写都经过 `utils/api.js`

### 三步切换真实接口

1. 打开 `miniprogram/utils/api.js`：

```js
const USE_MOCK = true;                                  // 改成 false
const BASE_URL = 'https://api.your-company.com/xh/v1';  // 换成企业网关
```

2. 把每个方法里的 `mock((s) => ...)` 换成 `request(...)`，例如：

```js
// 之前
activity(id) { return mock((s) => core.activity(s, id)); },

// 之后
activity(id) { return request('/activities/' + id); },
```

3. 后端按下面的契约返回即可，页面不用改。

### 接口契约（关键字段）

| 方法 | 说明 | 返回 |
| --- | --- | --- |
| `bootstrap()` | 启动聚合 | `{ company, me_profile, growth, tenure, isAdmin, unread }` |
| `hall()` | 首页聚合 | `{ company, user, announcements, hot, list, stats, unread }` |
| `activities(cat)` | 活动列表 | `ActivityCard[]` |
| `activity(id)` | 活动详情 | `ActivityCard + { intro, agenda, host, joinedCount }` |
| `joinActivity(id)` | 报名 | `{ ok, points, activity }`，失败返回 `{ ok:false, msg }` |
| `notices(channel)` | `announce` \| `chat` | `NoticeCard[]` |
| `notice(id)` | 详情 | `NoticeCard + { body, attachments, comments }` |
| `likeNotice(id)` / `addComment(id,text)` | 互动 | `{ ok, liked/likes }` / `{ ok, comment }` |
| `rewards(cat,sort)` / `reward(id)` | 奖品 | `RewardCard[]` / `RewardCard + { desc, rules, valid, pickup }` |
| `redeem(id)` | 兑换 | `{ ok, redemption:{ code, expire, pickup }, balance, stock }` |
| `records()` | 积分明细 + 兑换记录 | `{ logs, redemptions, stats }` |
| `leaderboard(scope)` | `quarter` \| `month` | `{ list, mine, cutoff, total, inTop }` |
| `messages()` / `readMessage(id)` / `readAll()` | 消息 | `{ list, unread }` |
| `profile(id)` | 公开主页（已做隐私裁剪） | 见下 |
| `updateProfile(patch)` / `addHonor()` / `removeHonor()` | 资料与荣誉 | `{ ok, user/honor }` |
| `publishNotice()` / `saveReward()` / `grantPoints()` / `verifyCode()` | 管理端 | `{ ok, ... }` |
| `sendFeedback({type,text,contact})` | 反馈投诉 | `{ ok, feedback }` |
| `workbench()` | 工作台聚合 | `{ today, todayText, schedules, next, goals, counts, week, focus }` |
| `calendar(y,m)` | 月视图 | `{ title, weekdays, cells:[{date,day,inMonth,isToday,count,dots}] }` |
| `schedules(date)` | 某日日程 | `Schedule[]` |
| `addSchedule / updateSchedule / toggleSchedule / removeSchedule` | 日程增改 | `{ ok, schedule }` |
| `planImport({date,text})` | 解析导入（不落库） | `{ date, items:[{title,start,end,auto,shifted,shiftedBy}], conflicts }` |
| `applyImport({date,text})` | 执行导入 | `{ ok, count, conflicts }` |
| `importFromActivities()` | 取已报名活动文本 | `{ text, count }` |
| `addGoal / toggleMilestone / removeGoal` | 目标 | `{ ok, goal }` |
| `tasks / addTask / cycleTask / removeTask` | 任务 | `{ todo, doing, done, total }` |
| `todos / addTodo / toggleTodo / removeTodo` | 待办 | `{ open, done }` |
| `favorites(type) / addFavorite / removeFavorite` | 收藏夹 | `Favorite[]` |
| `focusInfo() / recordFocus(minutes,label)` | 番茄钟 | `{ todayCount, todayMinutes, streak, records }` |
| `motivation() / nextQuote()` | 企业文化轮换 | `{ quote, care, index, total }` |

`ActivityCard`：`{ id, title, subtitle, cat, grad, icon, start, end, place, points, capacity, joined, percent, status, joinedByMe, tags, dateText }`

`NoticeCard`：`{ id, type, channel, title, summary, text, grad, author, time, views, likes, liked, pinned, commentCount, attachment }`

`RewardCard`：`{ id, name, cat, grad, icon, points, stock, total, soldOut, stockText, percent }`

### 隐私规则（写在内核里，接后端时同样只返回这些字段）

`core.publicProfile()` 是唯一出口：

- **仅本人可见**：`available`（当前积分）、`year`（本年度累计）
- **对外可见**：历史总积分、称号、证书、部门职位、司龄、简介、标签
- 排行榜只展示排名积分，**不展示任何人的可用积分余额**

### 成长里程口径

```js
成长里程(km) = 年度积分 ÷ 10
星尘 0-50 · 星轨 50-150 · 星环 150-300 · 星云 300-600 · 星河 600+
```

年度积分每年 12 月 31 日刷新为里程，历史总积分永久保留 —— 改口径只需要动 `core.js` 的 `growth()`。

---

## 五、换肤与品牌化

### 改主色

**推荐做法**：改 `h5/css/app.css` 顶部的 `:root` 变量，然后重新生成小程序样式：

```bash
node tools/gen-wxss.js     # h5/css/*.css  ->  miniprogram/app.wxss（单文件内联）
```

> 注意：小程序样式**不使用 `@import`**。微信（以及部分预览器）在文件开头有注释时可能静默跳过 `@import`，导致整站样式失效，所以生成器把设计系统直接内联进 `app.wxss`。

需要改的变量：

```css
--brand: #6d4aff;      /* 主色：按钮、强调、选中态 */
--brand-2: #a855f7;    /* 渐变第二色 */
--pink: #f472b6;       /* 渐变第三色（头图） */
--warm: #ff9f43;       /* 积分、奖励类强调 */
--ink / --ink-2 / --ink-3 / --ink-4   /* 文字四级 */
--line / --card / --bg                /* 描边、卡片、底色 */
```

> 小程序端如果只想小改，也可以直接改 `miniprogram/app.wxss` 顶部 `page{}` 里的同名变量（下次跑生成脚本会被覆盖，建议在 H5 源头改）。

### 换企业名与文案

- 企业名 / 标语 / 季度：`miniprogram/utils/seed.js` 的 `company`；
- 首页问候语、模块标题：各页 `wxml` 顶部；
- H5 左侧介绍栏：`h5/index.html`。

### 换图标

- 图标由 `tools/gen-icons.js` 生成（24×24 网格、2px 描边、四种配色）；
- 换成企业设计稿：直接用同名 PNG 覆盖 `miniprogram/assets/ui/*` 与 `assets/tab/*`（页签 81×81，其余 96×96），无需改代码；
- 新增图标：在 `gen-icons.js` 的 `ICONS` 里加路径，或直接放 PNG。

### 换插画 / 活动封面

活动、通知、奖品的封面目前是「渐变 + 网点纹理 + 大字标题」，不依赖图片资源，加载快、不会糊。要换成真实照片时：

```js
// seed 里把 grad 换成 cover 字段
{ cover: 'https://cdn.your-company.com/a1.jpg' }
```

WXML 里把 `class="act-cover {{item.grad}}"` 换成 `<image src="{{item.cover}}" mode="aspectFill" class="act-cover" />` 即可。

---

## 六、验证与测试

```bash
node tools/test-core.js
```

覆盖 39 项：报名积分、重复报名拦截、库存扣减、售罄与积分不足、兑换码格式与重复核销、排行榜 30% 截断、评论与点赞、管理员权限、隐私字段裁剪、演示数据重置。

已经跑通的结果：**39 项全部通过**。

其他校验：

- 全部 JS `node --check` 通过；
- 全部 JSON 可解析；
- 全部 WXML 标签闭合、事件处理函数存在。

---

## 七、明确的边界（避免误期待）

| 项 | 现状 | 上线前要做什么 |
| --- | --- | --- |
| 登录 | 演示身份切换 | 接入企微 / 钉钉 / SSO，用后端返回的角色替换 `isAdmin` |
| 数据 | 本机存储 | 按第四节接后端；`core.js` 可整体搬到云函数复用 |
| 文件 | 通知里的附件是占位卡片 | 接企业对象存储，`wx.downloadFile` + `wx.openDocument` |
| 图片 | 荣誉照片在小程序里是本地临时路径 | 上传到对象存储换永久 URL |
| 消息推送 | 站内消息 | 需要真正触达时接企微应用消息 / 订阅消息 |
| 支付 | 不涉及 | 积分兑换若涉及补差价，再接微信支付 |
| 管理端 | 小程序内隐藏入口 | 生产环境建议独立后台 + 角色鉴权，小程序只保留核销 |

---

## 八、设计说明（为什么这样做）

- **信息密度**：活动卡把「能否报名、还差几人、值多少分」压在一屏内可判断的三行里；
- **积分可见性**：积分是激励，也是隐私。所有页面只在自己主页显示余额，他人主页只留历史总量与荣誉；
- **动效克制**：只在关键节点给反馈（报名成功、兑换成功、榜单名次），不做无意义漂浮；
- **无图也体面**：封面用渐变 + 网点 + 大字排版，避免模板交付时「一片灰色占位图」；
- **两端同源**：样式从 H5 生成到小程序，改一处两边一致；业务逻辑只有 `core.js` 一份，不会出现「小程序能兑换、H5 不能」的分叉。

---

模板版本 v1.0.0 · 演示企业为虚构，可自由改名与换色后交付。
