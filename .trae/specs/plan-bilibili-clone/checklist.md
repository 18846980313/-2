# Checklist

## 总体设计与目录
- [ ] 前台页面 ≥8 个（index/list/detail/login/register/profile/search/ranking/about/llm），后台 `admin.html` 单独计算
- [ ] 每页含页头、主体、页脚，`<meta name="viewport">` 正确
- [ ] 前后端分离，`frontend/` 下 css、js、images、fonts 分类清晰，无中文文件名/目录名
- [ ] `readme.md` 含项目概况、技术架构、本地运行步骤、页面清单
- [ ] 项目根目录无无关文件（日志、临时文本、`.trae-html-share-packages` 不入库）

## 规范与命名
- [ ] CSS 类名、JS 变量/函数、表名及字段统一 `li_` 前缀
- [ ] 根目录 `AGENTS.md` 含命名约定、目录约定、代码风格且与实现一致
- [ ] 每个 HTML/CSS/JS/后端文件头部含姓名、学号、时间、大模型

## 页面还原与风格
- [ ] 至少 1 页（首页/详情页）高精度还原 bilibili 参考页面，参考截图可查
- [ ] 全部页面引用同一份 `frontend/css/lijia.css`，配色/字号/间距/圆角统一
- [ ] 图片、字体、图标全部本地；iconfont 实际使用 ≥3 处；无 CDN、无 Vue/React/jQuery/Bootstrap
- [ ] 页面文字全部由 HTML+CSS 实现，未使用带文字截图充当图片

## 列表与详情
- [ ] 列表页使用 Flex/Grid 布局，桌面端显示正常，含筛选与分页
- [ ] 详情页从 `location.search` 取 id 并请求详情接口，非写死数据
- [ ] 详情内容（简介、标签、评论、相关推荐）多于列表卡片信息

## 交互与动画
- [ ] JavaScript 效果 ≥6：轮播图、Tab、搜索过滤、滚动监听、localStorage、表单校验、分页、点赞收藏
- [ ] 动画 ≥3 且至少覆盖 2 类：canvas 粒子、transition 悬停、animation 呼吸/骨架屏
- [ ] `readme.md`/报告中列明每个效果的用途、触发方式，每个动画的触发条件、时长、缓动

## 数据与接口
- [ ] 路径 A：MySQL 真实建库建表，4 张表、外键关联正确
- [ ] 前端调用接口 ≥5，含列表、详情、搜索；风格接近 RESTful
- [ ] 所有接口统一返回 `{ code, msg, data }`，成功 0、未登录 401
- [ ] `backend/li_interface.md` 每个接口含路径、方法、请求示例、响应 JSON 示例
- [ ] `backend/li_database.md` 可按顺序重建数据库，且导出 `.sql`；每表 ≥8 条测试数据

## 登录注册与鉴权
- [ ] 登录、注册页面与接口齐备，表单含自定义样式与正则校验
- [ ] 密码 bcrypt 哈希存储；图形验证码可用（高阶功能 ≥1 项）
- [ ] 登录后 token 存 localStorage，刷新后仍保持登录态
- [ ] 未登录访问后台页面跳转登录页；未登录调用管理接口返回 401 且前端统一拦截

## 后台与图表
- [ ] 后台管理 3 个实体（视频、分区、用户），每个实体具备列表、搜索、分页、新增、编辑、删除
- [ ] 管理字段覆盖前台列表与详情主要内容（标题、封面、分区、简介、播放量等）
- [ ] 仪表盘使用本地 ECharts，图表数据来自 `/api/admin/stat/overview`，非写死
- [ ] 图表与数据匹配、可读性良好，保留 Network 截图

## LLM
- [ ] 至少 1 项大模型能力实际接入（AI 看点摘要），前端经本项目后端代理调用
- [ ] API key 仅存 `backend/.env`，前端源码中无密钥
- [ ] 无密钥时降级摘要可用；详情页与 `llm.html` 均可演示

## 发布与文档
- [ ] 远程仓库为 `https://github.com/18846980313/-2.git`，代码已推送且公开可 clone
- [ ] 提交 ≥3 次且按功能拆分，commit message 符合 feat/fix/docs 规范（当前已 4 次，持续累加）
- [ ] `li_prompt.md` ≥10 条，含时间、提示词全文、模型名称，与代码对应
- [ ] 项目报告含发布链接、参考截图、提示词截图、各页运行截图
- [ ] 演示视频为 MP4、1–3 分钟、本人出镜或语音、内容真实未拼接
- [ ] 源码包不含 node_modules、`.env`、日志等无关文件
