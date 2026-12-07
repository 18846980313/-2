# Checklist

## 总体设计与目录
- [x] 前台页面 ≥8 个（index/list/detail/login/register/profile/search/ranking/about/llm 共 10 个），后台 `admin.html` 单独计算
- [x] 每页含页头、主体、页脚，`<meta name="viewport">` 正确（12 个页面全覆盖）
- [x] 前后端分离，`frontend/` 下 css、js、images、fonts 分类清晰，无中文文件名/目录名（交付物 SQL 除外）
- [x] `readme.md` 含项目概况、技术架构、本地运行步骤、页面清单
- [x] 项目根目录无无关文件（日志、临时文本已清理；课程文档已加入 .gitignore）

## 规范与命名
- [x] CSS 类名、JS 变量/函数、表名及字段统一 `li_` 前缀
- [x] 根目录 `AGENTS.md` 含命名约定、目录约定、代码风格且与实现一致
- [x] 每个 HTML/CSS/JS/后端文件头部含姓名、学号、时间、大模型

## 页面还原与风格
- [x] 首页与详情页还原 bilibili PC 端观感（轮播、分区 Tab、卡片、播放页两栏布局）
- [x] 全部页面引用同一份 `frontend/css/lijia.css`，配色/字号/间距/圆角统一（旧 li_index.css、li_database.css 已删除）
- [x] 图片、字体、图标全部本地；12 个页面均引入 iconfont，共 92 处图标使用；无 CDN、无 Vue/React/jQuery/Bootstrap
- [x] 页面文字全部由 HTML+CSS 实现，未使用带文字截图充当图片

## 列表与详情
- [x] 列表页使用 Grid 布局，桌面端显示正常，含分区筛选、排序与分页
- [x] 详情页从 `location.search` 取 id 并请求详情接口，非写死数据
- [x] 详情内容（简介、标签、评论、相关推荐、AI 看点）多于列表卡片信息

## 交互与动画
- [x] JavaScript 效果 ≥6（轮播、Tab、搜索历史、滚动监听、localStorage、表单校验、分页、点赞收藏共 8 类）
- [x] 动画 ≥3 且覆盖 2 类：banner 轮播 transition、悬停过渡、指示点呼吸/骨架屏 animation（首页改为 B 站高保真版式后移除 canvas）
- [x] `readme.md` 中列明每个效果的用途、触发方式，每个动画的分类与实现方式

## 数据与接口
- [x] 路径 A：MySQL 真实建库建表，4 张表、外键关联正确（用户 9、分区 8、视频 12、评论 12）
- [x] 前端调用接口 ≥5，含列表、详情、搜索、排行、登录注册、评论、LLM，风格接近 RESTful
- [x] 所有接口统一返回 `{ code, msg, data }`，成功 0、未登录 401
- [x] `backend/li_interface.md` 覆盖 29 个接口，含路径、方法、鉴权、请求示例、响应 JSON 示例
- [x] `backend/li_database.md` 可按顺序重建数据库，且已导出 `23001011029-李佳.sql`；每表 ≥8 条测试数据

## 登录注册与鉴权
- [x] 登录、注册页面与接口齐备，表单含自定义样式与正则校验
- [x] 密码 bcrypt 哈希存储；图形验证码可用（SVG、一次性、5 分钟有效）
- [x] 登录后 token 存 localStorage（`li_token`、`li_user`），刷新后仍保持登录态
- [x] 未登录访问后台页面跳转登录页；未登录调用管理接口返回 401，401 统一拦截跳登录页

## 后台与图表
- [x] 后台管理 4 个实体（视频、分区、用户、评论），均具备列表、搜索、分页、新增、编辑、删除
- [x] 管理字段覆盖前台列表与详情主要内容（标题、封面、分区、简介、播放量、时长、标签等）
- [x] 仪表盘使用本地 `js/lib/echarts.min.js`，图表数据来自 `/api/admin/stat/overview`，非写死
- [x] 图表与数据匹配（分区柱状图、近 7 天折线图），浏览器实测正常

## LLM
- [x] 大模型能力实际接入（AI 看点摘要，SiliconFlow deepseek-ai/DeepSeek-V4-Flash），前端经本项目后端代理调用，实测 `source: "llm"`
- [x] API Key 仅存 `backend/.env`（已 gitignore），前端源码与文档中无密钥
- [x] 无密钥或调用失败时自动降级为本地摘要；详情页与 `llm.html` 均可演示

## 发布与文档
- [x] 远程仓库 `origin = https://github.com/18846980313/-2.git` 已推送，`master` 跟踪 `origin/master`，远端 HEAD 与本地一致（6 次提交）
- [x] 本地提交 5 次，按功能拆分，commit message 使用 feat/chore 规范
- [x] `li_prompt.md` 12 条，含时间、提示词全文、模型名称，与代码对应
- [ ] 项目报告含发布链接、参考截图、提示词截图、各页运行截图（待线下撰写）
- [ ] 演示视频为 MP4、1–3 分钟、本人出镜或语音、内容真实未拼接（待线下录制）
- [x] 源码包不含 node_modules、`.env`、日志等无关文件（`.gitignore` 已覆盖）
