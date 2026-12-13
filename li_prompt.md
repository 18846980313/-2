# 提示词记录（李佳 23001011029）

> 规则：每次向 AI 发出开发指令后追加记录，禁止覆盖已有内容。
> 记录格式：时间 | 提示词全文 | 大模型名称

---

## 2026-11-30 13:20 | DeepSeek-V4.1-Flash

```text
在当前项目根目录创建 AGENTS.md，写入以下规则。

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
    fonts/ 存放 iconfont 图标文件（如果有）
- 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
  所有接口以 /api/ 为前缀，端口固定为 1029，
  并以 express.static 托管 frontend/ 目录
  后端支持所有跨域访问。
- 后端依赖安装：优先 cnpm i 包名；失败或超时则使用 npm i 包名
- 数据库： MySQL （用户名root、密码：root），
- 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、
  DB_HOST、DB_NAME），不得出现在代码或 AGENTS.md 中；
  .env 同时加入 .gitignore
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 li_ 开头
- 每个文件头部包含注释块：
  姓名：李佳 | 学号：23001011029 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）
- li_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- backend/li_interface.md：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- backend/li_database.md：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，
  code=0 表示成功，非 0 表示失败

## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log /
  console.error）；
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
  文件名包含 detail 的页面除外
```

---

## 2026-11-30 13:25 | DeepSeek-V4.1-Flash

```text
修改规则（supabase和eecharts可以用）
```

---

## 2026-11-30 13:30 | DeepSeek-V4.1-Flash

```text
（二） 初始化项目。
提示词参考：
请初始化本项目：
1、 git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页index.html，包括姓名李佳、学号23001011029、项目名称、项目类别（自选、模仿），所有完成的html页面的超链接。有canvas背景动画。主体是页面链接导航。页面美观。
4、创建readme.md，在根目录下，包括23001011029 李佳。
```

---

## 2026-11-30 14:35 | DeepSeek-V4.1-Flash

```text
（三）运行和查看项目。
创建运行后台的bat文件，在根目录下。
（四）测试数据库链接
创建database.html页面，输入用户名，密码，链接数据库，成功和错误都有提示。
```

---

## 2026-12-03 09:10 | DeepSeek-V4.1-Flash

```text
/spec 完成项目的规划，生成规划的文档，但不实际做，https://github.com/18846980313/-2.git
我的项目名是bilibili的模仿与制作，根据评分标准规划项目开发文档
```

产出：`.trae/specs/plan-bilibili-clone/` 下 spec.md、tasks.md、checklist.md

---

## 2026-12-03 09:15 | DeepSeek-V4.1-Flash

```text
执行 .trae/specs/plan-bilibili-clone/tasks.md 的 Task 1：数据库建表与测试数据
```

---

## 2026-12-03 10:30 | DeepSeek-V4.1-Flash

```text
执行 tasks.md 的 Task 6：首页/列表/详情/搜索页
```

---

## 2026-12-03 10:30 | DeepSeek-V4.1-Flash

```text
执行 tasks.md 的 Task 7：登录/注册/个人中心/排行/关于/AI 页
```


## 2026-12-03 10:30 | DeepSeek-V4.1-Flash

```text
执行 tasks.md 的 Task 8：后台管理页与仪表盘
```

---

## 2026-12-03 11:00 | DeepSeek-V4.1-Flash

```text
提供 SiliconFlow 大模型接口：POST https://api.siliconflow.cn/v1/chat/completions，
模型 deepseek-ai/DeepSeek-V4-Flash，并给出 API Key（Key 已写入 backend/.env，
按安全规范不在本记录中保存明文）。要求接入项目的 AI 看点摘要功能。
```

产出：`.env` 中配置 `LLM_API_URL`、`LLM_API_KEY`、`LLM_MODEL`；`/api/li_llm/summary` 实测返回 `source: "llm"`。

---

## 2026-12-03 11:10 | DeepSeek-V4.1-Flash

```text
（批准 spec 后）开始实施 spec：执行 tasks.md 的 Task 2-4（后端基础设施、前台接口、后台接口/统计/LLM）、
Task 5（公共样式 lijia.css 与资源）、Task 9（文档、清理、发布），并做整体验证。
```

产出：后端 12 个控制器/6 个模型/鉴权与验证码、`frontend/css/lijia.css`、全站页面联调与浏览器验收。


---

# 2026-12-07 10:30 | DeepSeek-V4.1-Flash

```text
补全 backend/li_interface.md 中全部业务与后台接口的请求参数、响应示例与鉴权说明
```

产出：`backend/li_interface.md` 追加「业务接口文档（2026-12-03 补全）」，覆盖 29 个实际注册接口。

---

## 2026-12-07 14:30 | DeepSeek-V4.1-Flash

```text
按 https://www.bilibili.com/ 高保真重写首页 index.html 与 li_index.js，样式追加到 lijia.css
```

产出：`frontend/index.html` 重写为浅色版式（顶部导航、1100×155 轮播、频道栏、白色推荐容器 + 4 列视频流、页脚站内导航）；
`frontend/js/li_index.js` 重写（banner 轮播、频道/分区 Tab、12 条视频流、搜索、吸顶与返回顶部）；
`frontend/css/lijia.css` 末尾追加 `li_bb_` 前缀样式段。

---

## 2026-12-07 15:20 | DeepSeek-V4.1-Flash

```text
根据官网截图继续精修首页：导航不放 logo、banner 左下角 bilibili 字标与左右箭头、动态/热门圆形入口 + 两行分区胶囊、左侧大卡 + 4 张小卡 + 竖排换一换
```

产出：`frontend/index.html` 重构导航与频道区；`frontend/js/li_index.js` 增加大卡渲染、换一换；`frontend/css/lijia.css` 追加 `li_bb_` 新版式段。

---

## 2026-12-07 16:05 | DeepSeek-V4.1-Flash

```text
详情页改成 bilibili 官网浅色风格：面包屑、播放器、标题数据、操作栏、UP 主卡片、简介、评论、右侧相关推荐
```

产出：`frontend/detail.html`、`frontend/js/li_detail.js` 重写为浅色版式；`frontend/css/lijia.css` 末尾追加 `li_dt_` 前缀样式段。

---

## 2026-12-10 14:10 | DeepSeek-V4.1-Flash

```text
现在帮我优化项目，接近满分
```

产出：全站统一为 bilibili 浅色主题（`lijia.css` 末尾追加设计令牌覆盖与组件修正，含登录/注册、个人中心、后台、关于页、页脚、导航窄屏适配）；首页在 1024/1440 下无重叠；清理开发缓存目录；`23001011029-李佳.sql` 重命名为 `li_bilibili.sql`；生成 `23001011029-李佳-项目报告.docx`（21 页、12 张运行截图、含效果/动画/AI/创新点/演示脚本）。

---

## 2026-12-10 16:20 | DeepSeek-V4.1-Flash

```text
根据指导书填写项目报告，注意项目报告的格式内容不能变，不要自己新写一份项目报告，就在我发给你的项目报告里填写
```

产出：以 `高级网页设计I 三级项目报告2026.doc` 为模板填写（保留封面、章节标题与 2.1.x/2.2.x 结构），补充「一、项目需求和实现」7 小节、「三、AI 使用说明与项目总结」4 小节；封面表格填写学号/姓名与项目信息；2.1~2.2 共 15 处截图占位填入官网原图、实现图、目录、提示词、数据库、接口、后台、Git、仓库在线访问与 AI 使用截图；输出 `23001011029-李佳-项目报告.docx`（11 页、15 张图）。

---

## 2026-12-10 17:10 | DeepSeek-V4.1-Flash

```text
报告打不快
```

产出：Word 实测确认文档未损坏（11 页、4 秒可打开）；将内嵌截图 PNG 转为 JPEG 并等比限宽 1400px（图片 3.87MB→1.20MB，整档 4.0MB→1.18MB），同步更新正文与页眉的关系文件引用；导出 `23001011029-李佳-项目报告.pdf` 备用；关闭截图遗留的无头 Chrome 进程释放内存。

---

## 2026-12-13 18:40 | DeepSeek-V4.1-Flash

```text
首页做的还是不像，我要一比一还原的，图片文字大小都要一样，区域大小也要一样
```

产出：用无头 Chrome + CDP 打开 bilibili 官网，在 1440 视口实测头部 64、banner 155、频道栏 110、内容区左右 60、5 列 248px + 20 间距、封面 248×140、标题 15/22、UP 行 13/17、轮播 516×449（跨 2×2）、胶囊 74×28 间距 9.6、圆形入口 46 等基准值；据此重写 `frontend/index.html`（新结构）与 `frontend/js/li_index.js`（轮播/卡片/换一换），并在 `frontend/css/lijia.css` 末尾新增 `li_hp_` 前缀样式段（399 行，全站浅色、内联 SVG 图标）；本地实测头部 0/64、搜索 443×40、banner 1440×155、频道栏 155~265、卡片 x=60/328/596、卡片 248×215、封面 248×140、标题 y=415 高 44、UP 行 y=463 高 17，与官网逐项一致；1920/1700/1440/1366/1280/1100/1024 七档宽度无横向溢出。

---

## 2026-12-13 19:20 | DeepSeek-V4.1-Flash

```text
非常好，重新截图·替换
```

产出：以 1440×1000 视口重新截取新版首页实现图（覆盖 `li_report_shots/home.png`），关闭占用报告的 WPS 窗口后重跑填写脚本，重新生成 `23001011029-李佳-项目报告.docx`（11 页、15 张图、2197 字），图片压缩后整档 1.30MB，同步导出同名 PDF（1.76MB）并逐页校验。

---

## 2026-12-13 19:55 | DeepSeek-V4.1-Flash

```text
我的页面截图和仪表盘截图都是登录截图，修改
```

产出：为无头 Chrome 注入管理员 token（localStorage 的 `li_token` / `li_user`）后重截三张实现图：个人中心 `profile.png`（已登录「管理员」、统计卡、6 张收藏卡片带标题与播放量）、后台仪表盘 `admin.png`（视频/用户/评论/播放量统计卡 + ECharts 分类与近 7 日趋势图）、后台视频管理 `db_admin.png`（数据表格）；顺带修复 `.li_video-cover { display:block }` 解决收藏卡片封面撑高导致标题被裁的问题；关闭占用报告文件的 WPS 后台进程后重跑填写与压缩脚本，报告仍为 11 页、15 张图（图片 4.86MB→1.39MB，整档 1.38MB），导出 PDF 并逐页核对第 5 页个人中心、第 9 页后台仪表盘均已换成登录态截图。

---
