# Tasks

- [x] Task 1：数据库建表与测试数据
  - [x] 1.1 在 `backend/config/li_db.js` 基础上提供 `mysql2` 连接池导出
  - [x] 1.2 建表 `li_user`、`li_category`、`li_video`、`li_comment`（字段与外键按 spec）
  - [x] 1.3 每表插入 ≥8 条真实业务数据（用户 9、分区 8、视频 12、评论 12）
  - [x] 1.4 将全部 SQL 按执行顺序追加到 `backend/li_database.md`，并导出 `23001011029-李佳.sql`

- [x] Task 2：后端基础设施
  - [x] 2.1 模型层 `backend/models/` 封装分页查询与 CRUD 通用方法（`li_` 前缀）
  - [x] 2.2 统一响应工具：`{ code, msg, data }`，成功 0、未登录 401、异常 500
  - [x] 2.3 JWT 鉴权中间件（`backend/middlewares/li_auth.js`），密钥读 `.env`
  - [x] 2.4 图形验证码接口与校验（`GET /api/li_user/captcha`，SVG + 内存有效期）
  - [x] 2.5 在 `backend/li_interface.md` 追加每个接口的请求示例与响应 JSON

- [x] Task 3：前台业务接口
  - [x] 3.1 视频列表（分页 + 分区筛选 + 排序）
  - [x] 3.2 视频详情（含作者、分区、相关推荐）
  - [x] 3.3 视频搜索（标题/标签/简介模糊 + 分页）
  - [x] 3.4 分区列表、播放量排行
  - [x] 3.5 登录（验证码 + bcrypt 校验 + 返回 token）、注册（唯一性校验 + 哈希入库）、当前用户信息
  - [x] 3.6 评论列表与发布（发布需登录）
  - [x] 3.7 用 curl 逐接口自测，结果与示例写入接口文档

- [x] Task 4：后台接口、统计与 LLM
  - [x] 4.1 后台鉴权：除登录外全部校验 token，未登录返回 401
  - [x] 4.2 视频/分区/用户/评论后台列表 + 搜索 + 分页
  - [x] 4.3 四个实体新增、编辑、删除接口
  - [x] 4.4 `GET /api/admin/stat/overview`：总视频数、总用户数、总评论数、各分区视频数、近 7 天新增
  - [x] 4.5 `POST /api/li_llm/summary`：SiliconFlow 大模型（DeepSeek-V4-Flash），无密钥/失败时本地降级；实测 `source: llm`

- [x] Task 5：公共样式与静态资源
  - [x] 5.1 新建 `frontend/css/lijia.css`：设计令牌、页头/页脚、导航、卡片、按钮、表单、分页、后台、仪表盘
  - [x] 5.2 迁移并删除 `li_index.css`、`li_database.css`，所有页面统一引用 `lijia.css`
  - [x] 5.3 复用本地图片：封面 c1~c8、banner b1~b3、头像 a1
  - [x] 5.4 iconfont 接入并在各页面实际使用（导航、点赞、收藏、操作按钮等 ≥3 处）

- [x] Task 6：前台核心页面（首页/列表/详情/搜索）
  - [x] 6.1 `index.html`：轮播图、分区 Tab、推荐列表、导航（全部页面入口）、canvas 粒子背景
  - [x] 6.2 `list.html`：分区筛选、排序、卡片列表、分页（URL 同步参数）
  - [x] 6.3 `detail.html`：URL 取 id、播放占位、点赞/收藏/投币/关注、评论、相关推荐、AI 看点
  - [x] 6.4 `search.html`：关键词搜索、搜索历史 chips、空态与推荐

- [x] Task 7：前台其余页面（登录/注册/个人中心/排行/关于/AI）
  - [x] 7.1 `login.html`：正则校验、验证码、登录态写入 localStorage
  - [x] 7.2 `register.html`：用户名/密码/邮箱校验与注册
  - [x] 7.3 `profile.html`：用户信息、收藏、观看历史、退出登录；未登录跳登录页
  - [x] 7.4 `ranking.html`：播放量榜、分区榜
  - [x] 7.5 `about.html`：项目介绍、技术栈、效果与动画说明
  - [x] 7.6 `llm.html`：选择视频 → 请求 AI 摘要，展示状态与结果

- [x] Task 8：后台管理页与仪表盘
  - [x] 8.1 `admin.html`：未登录/非管理员拦截跳转登录页，页头展示管理员
  - [x] 8.2 视频管理：列表、搜索、分页、新增/编辑弹窗、删除确认
  - [x] 8.3 分区管理：同上
  - [x] 8.4 用户管理：同上（禁止删除自己）
  - [x] 8.5 仪表盘：ECharts 柱状图/折线图 + 概览指标卡，数据来自统计接口

- [x] Task 9：文档、发布与交付物
  - [x] 9.1 `li_prompt.md` 补足 ≥10 条（时间、提示词全文、模型名称）
  - [x] 9.2 `readme.md` 补齐项目概况、技术架构、本地运行步骤、技术要点、页面清单
  - [x] 9.3 全项目检查：无 CDN、无 node_modules、无 `.env`、无无关日志文件
  - [x] 9.4 关联远程 `https://github.com/18846980313/-2.git`，按功能拆分提交并推送
  - [ ] 9.5 按模板撰写项目报告，录制 1–3 分钟演示视频（需本人出镜/录音，待线下完成）

# 验收证据对照

| Task | 对应评分项 | 验收证据 |
| --- | --- | --- |
| Task 1 | 10、15 | 建表 SQL、测试数据、SQL 导出文件、数据库截图 |
| Task 2 | 10、11、12 | 接口文档示例、401 拦截记录、验证码截图 |
| Task 3 | 7、10、11 | curl 测试响应、列表/详情/搜索 JSON |
| Task 4 | 12、13、14 | 后台接口返回、统计接口 JSON、LLM 请求与结果 |
| Task 5 | 2、5、6 | 目录截图、`lijia.css`、iconfont 使用处截图 |
| Task 6 | 1、4、7、8、9 | 页面截图、参考图对照、Network 面板截图 |
| Task 7 | 1、8、11 | 登录注册校验截图、登录态刷新截图、个人中心截图 |
| Task 8 | 12、13 | 3 实体 CRUD 截图、仪表盘图表与 Network 数据 |
| Task 9 | 15、16、17、18、19、20 | prompt/interface/database 文档、提交记录、视频、报告 |

# Task Dependencies

- Task 3 依赖 Task 1、Task 2
- Task 4 依赖 Task 1、Task 2
- Task 6 依赖 Task 3、Task 5
- Task 7 依赖 Task 3、Task 5
- Task 8 依赖 Task 4、Task 5
- Task 9 依赖 Task 1–8 全部完成
- Task 5 与 Task 1/2 可并行；Task 6 与 Task 7 可并行；Task 8 与 Task 7 可并行
