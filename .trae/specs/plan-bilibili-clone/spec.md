# bilibili 的模仿与制作 项目规划 Spec

## Why

《高级网页设计I》三级项目要求独立完成一个完整网站（PC 端，路径 A：真实后端 + 真实数据库），并按 20 项评分标准验收。当前仓库仅有骨架（首页、数据库测试页、`/api/li_ping`、`/api/li_db/test`，4 次提交），本 spec 依据实验指导书与评分标准，规划剩余全部开发内容、验收方式与提交物，作为后续实施阶段的唯一依据。

## What Changes

- 明确项目定位：模仿哔哩哔哩 PC 端，项目名「bilibili 的模仿与制作」，端为 PC，后端为路径 A（Node.js + Express + MySQL，端口 1029）
- 规划 10 个前台页面（必选 6 页 + 自选 4 页）与 1 个后台管理页（含仪表盘）
- 规划 4 张数据表（用户、分区、视频、评论）及每表 ≥8 条测试数据
- 规划前台 ≥5 个接口（列表、详情、搜索、登录、注册）+ 后台 CRUD/搜索/分页/统计接口 + LLM 摘要接口
- 规划 8 个 JavaScript 效果、4 处动画（canvas / transition / animation 全覆盖）
- 规划登录鉴权（密码加密 + 图形验证码 + token 登录态）、后台鉴权拦截、ECharts 仪表盘
- 规划 LLM 能力接入（视频 AI 看点摘要，密钥仅存后端 `.env`，无密钥时走本地降级文案）
- 规划公共样式统一为 `frontend/css/lijia.css`（文件名 = 姓名全拼），页面全部引用同一份外部 CSS
- 规划发布到用户指定仓库 `https://github.com/18846980313/-2.git`，提交 ≥3 次（当前已 4 次）
- 规划文档与过程记录补齐：`li_prompt.md` ≥10 条、`backend/li_interface.md`、`backend/li_database.md`、`readme.md`
- 规划清理无关文件节点（`_guide.txt`、根目录日志等），保证源码包干净
- 本阶段只产出规划文档，**不写业务代码**

## Impact

- Affected specs：项目全部能力（页面、接口、数据库、后台、AI、发布）
- Affected code：
  - 前端：`frontend/*.html`、`frontend/css/lijia.css` 及现有 `li_database.css` 合并、`frontend/js/*.js`、`frontend/images/*`、`frontend/fonts/*`
  - 后端：`backend/app.js`、`backend/routes/li_index.js`、`backend/controllers/*`、`backend/models/*`、`backend/middlewares/*`（新增）、`backend/config/li_db.js`
  - 数据库：`li_user`、`li_category`、`li_video`、`li_comment`
  - 文档：`AGENTS.md`、`readme.md`、`li_prompt.md`、`backend/li_interface.md`、`backend/li_database.md`

## 现状与差距

| 项目 | 现状 | 差距 |
| --- | --- | --- |
| 前台页面 | 仅 `index.html`（导航骨架）、`database.html` | 缺列表、详情、搜索、登录、注册、个人中心、排行、关于、AI 页 |
| 后端接口 | `/api/li_ping`、`/api/li_db/test` | 缺业务接口、鉴权、后台、统计、LLM |
| 数据库 | 仅建库 `li_bilibili` | 无表、无测试数据 |
| 公共样式 | `li_index.css`、`li_database.css` 各自独立 | 未统一为姓名全拼的公共 CSS |
| 资源 | 8 张封面、3 张 banner、1 张头像、iconfont 已本地化 | 数量不足，iconfont 尚未在页面使用（需 ≥3 处） |
| 后台 | 无 | 缺管理页、仪表盘、鉴权 |
| 发布 | 本地 4 次提交，无 remote | 未关联 GitHub 仓库、未推送 |

## ADDED Requirements

### Requirement: 页面规划（前台 10 页 + 后台 1 页）

前台页面清单（PC 端，全部英文文件名、含页头/主体/页脚、设置 viewport）：

| 序号 | 文件 | 名称 | 层级 | 必选 | 主要功能 |
| --- | --- | --- | --- | --- | --- |
| 1 | `index.html` | 首页 | 一级 | 是 | 顶部导航、轮播图、分区 Tab、推荐列表、页脚、canvas 粒子背景 |
| 2 | `list.html` | 分区/列表页 | 二级 | 是 | 按分区筛选、卡片列表、分页、排序 |
| 3 | `detail.html` | 视频详情页 | 三级 | 是 | URL `?id=` 传参、播放占位、点赞/收藏/投币、评论、相关推荐、AI 看点 |
| 4 | `search.html` | 搜索结果页 | 自选 | 是（作为 8 页之一） | 关键词搜索、结果过滤、搜索历史 |
| 5 | `login.html` | 登录页 | — | 是 | 表单校验、图形验证码、token 登录 |
| 6 | `register.html` | 注册页 | — | 是 | 表单校验、用户名唯一性校验 |
| 7 | `profile.html` | 个人中心 | — | 是 | 用户信息、收藏列表、观看历史、退出登录 |
| 8 | `ranking.html` | 热门排行 | 自选 | 否 | 播放量榜、按分区榜 |
| 9 | `about.html` | 关于/帮助 | 自选 | 否 | 静态介绍、评分项说明、联系方式 |
| 10 | `llm.html` | AI 看点实验室 | 自选 | 否 | 选择视频 → 调用 LLM 摘要，展示请求/结果 |
| 11 | `admin.html` | 后台管理 | 独立 | 是 | 登录校验、仪表盘、视频/分区/用户/评论管理 |

#### Scenario: 页面完整性
- **WHEN** 验收人打开任一前台页面
- **THEN** 页面包含页头、主体、页脚，`<meta name="viewport">` 正确，样式引用同一份 `css/lijia.css`，控制台无报错

#### Scenario: 详情页 URL 传参
- **WHEN** 用户从列表页点击某视频进入 `detail.html?id=3`
- **THEN** 页面解析 URL 的 id 并请求详情接口渲染，内容多于列表卡片展示

### Requirement: 数据模型（4 张表，均 `li_` 前缀）

| 表名 | 字段（主键/关键字段） | 说明 |
| --- | --- | --- |
| `li_user` | `li_id`、`li_username`、`li_password`（哈希）、`li_nickname`、`li_avatar`、`li_email`、`li_role`、`li_created_at` | 用户与管理员 |
| `li_category` | `li_id`、`li_name`、`li_slug`、`li_icon`、`li_sort` | 分区（动画/游戏/知识/音乐…） |
| `li_video` | `li_id`、`li_title`、`li_cover`、`li_desc`、`li_category_id`、`li_author_id`、`li_views`、`li_likes`、`li_danmaku`、`li_duration`、`li_tags`、`li_created_at` | 主内容 |
| `li_comment` | `li_id`、`li_video_id`、`li_user_id`、`li_content`、`li_created_at` | 视频评论 |

关联：`li_video.li_category_id → li_category.li_id`，`li_video.li_author_id → li_user.li_id`，`li_comment.li_video_id → li_video.li_id`。每表插入 ≥8 条真实业务意义测试数据，SQL 按执行顺序追加到 `backend/li_database.md`，并导出 `23001011029-李佳.sql`。

#### Scenario: 数据库可重建
- **WHEN** 在新机器上依次执行 `backend/li_database.md` 中的 SQL
- **THEN** 能完整重建 4 张表且每表含 ≥8 条数据，接口立即可用

### Requirement: 接口设计（统一 `{code, msg, data}`）

前台接口（≥5，必须含列表/详情/搜索）：

| 路径 | 方法 | 说明 |
| --- | --- | --- |
| `/api/li_video/list` | GET | 分页列表，支持 `category_id`、`sort`，返回 `total` + `list` |
| `/api/li_video/detail` | GET | `?id=` 返回单条完整数据 + 作者信息 |
| `/api/li_video/search` | GET | `?kw=&page=&size=` 标题/标签模糊搜索 |
| `/api/li_video/ranking` | GET | 播放量排行（扩展） |
| `/api/li_category/list` | GET | 全部分区 |
| `/api/li_user/login` | POST | 账号密码 + 验证码，返回 token 与用户信息 |
| `/api/li_user/register` | POST | 用户名唯一校验、密码哈希入库 |
| `/api/li_user/info` | GET | 携带 token 获取当前用户 |
| `/api/li_comment/list` / `add` | GET / POST | 评论列表与发布（需登录） |
| `/api/li_llm/summary` | POST | AI 看点摘要（服务端代理调用 LLM） |

后台接口（全部需 token，未登录返回 401）：

| 路径 | 方法 | 说明 |
| --- | --- | --- |
| `/api/admin/li_video/list` | GET | 列表 + 搜索 + 分页 |
| `/api/admin/li_video` | POST / PUT / DELETE | 新增 / 修改 / 删除 |
| `/api/admin/li_category` | 同上 | 分区增删改查 |
| `/api/admin/li_user` | 同上 | 用户增删改查 |
| `/api/admin/li_comment` | 同上 | 评论管理（可选） |
| `/api/admin/stat/overview` | GET | 仪表盘数据（各分区视频数、近 7 天新增、总览指标） |

#### Scenario: 未登录拦截
- **WHEN** 清除 localStorage 中的 token 后访问 `/api/admin/li_video/list`
- **THEN** 返回 `code: 401`，前端统一跳转 `login.html`

### Requirement: 交互与动画

JavaScript 效果 8 个：轮播图、分区 Tab、搜索过滤、滚动监听（导航吸顶 + 返回顶部）、localStorage（搜索历史/收藏/登录态）、表单校验、分页组件、点赞/收藏交互。

动画 4 处：canvas 粒子背景（已有）、卡片 hover transition、轮播指示点 breathing animation、列表骨架屏/淡入 animation。

#### Scenario: 效果可触发
- **WHEN** 验收人逐项操作
- **THEN** 8 个 JS 效果 4 处动画均可演示，报告与 `readme.md` 中列明用途、触发方式、时长与缓动

### Requirement: 登录、鉴权与后台

- 密码使用 `bcryptjs` 哈希存储，登录返回 token（`jsonwebtoken`，密钥存 `.env`）
- 登录页图形验证码（后端生成 SVG/Canvas 验证码，session 或签名校验，实现高阶功能 ≥1 项）
- 后台页面与接口双重鉴权；3 个实体（视频、分区、用户）具备列表/搜索/分页/新增/编辑/删除
- 仪表盘使用本地 `frontend/js/lib/echarts.min.js`，数据来自 `/api/admin/stat/overview`

#### Scenario: 后台管理闭环
- **WHEN** 管理员登录后新增一个视频，再在前台列表页查看
- **THEN** 新视频出现在列表中，点击可进入详情页

### Requirement: LLM 能力接入

- 能力：为视频生成「AI 看点」摘要（详情页展示 + `llm.html` 独立演示页）
- 实现：前端 → 本项目后端 `/api/li_llm/summary` → 大模型 API；密钥仅存 `backend/.env`（`LLM_API_KEY` 等），前端不可见
- 降级：未配置密钥时返回基于标题/标签/简介拼装的本地摘要，保证功能可运行

#### Scenario: LLM 调用可运行
- **WHEN** 在详情页点击「AI 看点」
- **THEN** 页面展示摘要与生成状态，Network 中可见本项目接口请求，报告中附截图

### Requirement: 规范、资源与发布

- 前缀规则：CSS 类名、JS 变量/函数、表名与字段均 `li_` 开头；公共样式 `frontend/css/lijia.css`
- 每个文件头部注释含姓名/学号/时间/大模型
- 资源全部本地：新增封面、头像、banner；iconfont 在 ≥3 处使用；禁止 CDN、Vue/React/jQuery/Bootstrap
- 每个 HTML 页面在 `index.html` 追加导航入口（`detail` 页面除外）
- 发布：`git remote add origin https://github.com/18846980313/-2.git`，按功能粒度提交（≥3 次，Conventional Commits），推送 `master`
- 提交物：源码包（无 node_modules/.env/日志）、`li_prompt.md` ≥10 条、接口文档、数据库文档 + SQL 导出、演示视频、项目报告

#### Scenario: 交付自查
- **WHEN** 按附录 B 清单自查
- **THEN** 所有提交物齐备，源码包中无 CDN、无 node_modules、无中文文件名、无无关文件

## 开发阶段与产出（对应实验指导书 7 阶段）

| 阶段 | 内容 | 对应 Task | 产出物 |
| --- | --- | --- | --- |
| 1 选题与规划 | 确定模仿对象（哔哩哔哩）、端（PC）、路径（A）；页面清单；Git 与 AGENTS.md | 已有 + Task 5 | 本 spec、页面清单、仓库 |
| 2 数据与接口设计 | 4 张表、接口清单、统一响应、接口测试 | Task 1、2、3、4 | li_database.md、li_interface.md、测试截图 |
| 3 前台页面开发 | 10 个前台页、公共 CSS、资源本地化、JS 效果与动画 | Task 5、6、7 | 页面 + 运行截图 |
| 4 登录注册与后台 | 登录注册、token 鉴权、3 实体 CRUD、仪表盘 | Task 2、4、8 | 后台截图、Network 截图 |
| 5 AI 辅助与 LLM | 提示词 ≥10 条；AI 看点摘要 | Task 4、9 | li_prompt.md、LLM 页面截图 |
| 6 测试与发布 | 评分自查、兼容性测试、GitHub 发布 | Task 9 | 发布链接、自查记录 |
| 7 记录、视频与报告 | 过程记录、演示视频、项目报告 | Task 9 | 视频 MP4、报告 PDF/DOCX |

## 提交物清单（对应附录 B）

| # | 提交物 | 文件与命名 | 完成于 |
| --- | --- | --- | --- |
| 1 | 源码包 | `23001011029-李佳.zip`（无 node_modules/.env/日志） | Task 9.3 |
| 2 | 项目说明 | `readme.md`、`AGENTS.md`（根目录） | Task 9.2 |
| 3 | 提示词记录 | `li_prompt.md`（≥10 条） | Task 9.1 |
| 4 | 接口文档 | `backend/li_interface.md` | Task 2.5、3.7 |
| 5 | 数据库文档 | `backend/li_database.md` | Task 1.4 |
| 6 | 数据库导出 | `23001011029-李佳.sql` | Task 1.4 |
| 7 | 演示视频 | `23001011029-李佳.mp4`（1–3 分钟） | Task 9.5 |
| 8 | 项目报告 | `23001011029-李佳.pdf` / `.docx` | Task 9.5 |
| 9 | 发布链接 | `https://github.com/18846980313/-2.git` 写入 readme 与报告 | Task 9.4 |

## 项目报告与演示视频要点

- 报告结构（按 `高级网页设计I 三级项目报告2026.doc` 模板）：
  1. 项目需求和实现：项目名「bilibili 的模仿与制作」、选题来源（给定题目-哔哩哔哩）、PC 端、全栈路径、AI 工具与模型、发布地址、页面数、JS 效果数、动画数、接口数、后台实体数、扩展功能、起止时间
  2. 项目实现与发布：首页/列表/详情/个人中心/登录注册/AI 页 截图与原图对照；目录结构、提示词、数据库、接口测试、后台仪表盘、Git 提交与发布页、AI 使用过程截图
  3. AI 使用说明与项目总结：AI 辅助方式、验证与修改说明、收获与不足
- 演示视频分镜（1–3 分钟，真实运行不拼接）：项目介绍 15s → 首页轮播与动画 20s → 列表筛选与搜索 20s → 详情页 URL 传参与点赞/收藏 20s → AI 看点调用 20s → 登录注册与后台 CRUD 20s → 仪表盘与提交说明 15s

## 评分标准映射（20 项）

| # | 评分项 | 规划要点 |
| --- | --- | --- |
| 1 | 网站总体设计 | 10 个前台页 + 1 个后台页；每页页头/主体/页脚；viewport 正确；清理无关文件 |
| 2 | 目录结构 | `frontend/` 与 `backend/` 分离，css/js/images/fonts 分类；README 含概况/架构/运行步骤；全英文命名 |
| 3 | 项目规范与命名 | `li_` 统一前缀；AGENTS.md 已具备并持续遵守；文件头注释齐全 |
| 4 | 页面相似度 | 高精度还原 bilibili 首页 + 播放页；保留参考截图（报告 2.1.1） |
| 5 | 风格与美观 | 统一 `lijia.css` 设计令牌（配色、字号、间距、圆角），暗色主题 |
| 6 | 静态资源与图标 | 图片/字体全本地；iconfont ≥3 处；文字全部 HTML+CSS |
| 7 | 列表与详情 | Flex/Grid 布局；详情 URL 传参；详情信息多于列表 |
| 8 | JS 效果 | 8 个（轮播、Tab、搜索、滚动监听、localStorage、表单校验、分页、点赞收藏） |
| 9 | 动画 | 4 处，覆盖 canvas / transition / animation |
| 10 | 数据与接口 | 路径 A 真实 MySQL；接口 ≥5 且 RESTful 风格；统一 `{code,msg,data}` |
| 11 | 登录与注册 | 两页 + 两接口；正则校验；token 保持登录；bcrypt 哈希 + 图形验证码 |
| 12 | 后台管理 | 3 实体全 CRUD + 搜索 + 分页；JWT 鉴权拦截 |
| 13 | 图表设计 | ECharts 仪表盘，数据来自统计接口，附 Network 截图 |
| 14 | LLM 调用 | AI 看点摘要，后端代理，报告写目的/方式/效果 |
| 15 | 开发过程记录 | `li_prompt.md` ≥10 条；接口文档含请求/响应示例；数据库文档可重建 + 测试数据 |
| 16 | 视频与报告 | 1–3 分钟 MP4 真机演示；报告按模板结构完整 |
| 17 | 项目发布 | 推送到指定 GitHub 仓库，≥3 次规范提交（现 4 次，持续累加） |
| 18 | 扩展技术 | 自选扩展：AI 摘要、排行榜、骨架屏、验证码、Supabase 预留（可选） |
| 19 | 创新与实用 | 自有功能：AI 看点、观看历史/收藏、分区热度榜；报告写明创新点 |
| 20 | 项目问答 | 答辩前整理技术选型与关键代码说明（README 附「技术要点」章节） |

## MODIFIED Requirements

### Requirement: 公共样式统一

原 `frontend/css/li_index.css` 与 `frontend/css/li_database.css` 分散维护；改为单一 `frontend/css/lijia.css` 承载设计令牌、页头页脚、卡片、按钮、表单、后台与仪表盘样式，旧文件删除，所有页面统一引用。

### Requirement: 首页导航

`index.html` 由「开发中」占位卡片升级为真实入口列表，覆盖全部前台页面与后台管理页。

## REMOVED Requirements

无（`database.html` 保留为扩展工具页，并在首页提供入口）。
