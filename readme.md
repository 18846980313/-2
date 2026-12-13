# bilibili 的模仿与制作

> 23001011029 李佳 · 《高级网页设计I》三级项目

模仿哔哩哔哩（bilibili）PC 端的前后端分离项目：原生 HTML/CSS/JavaScript + Node.js/Express + MySQL，
实现首页、列表、详情、搜索、登录注册、个人中心、排行、关于、AI 看点与后台管理（含 ECharts 仪表盘）。

- 发布仓库：<https://github.com/18846980313/-2.git>
- 本地访问：<http://localhost:1029>
- 演示账号：`admin` / `123456`（后台管理需该账号）
- 项目报告：`23001011029-李佳-项目报告.docx`（11 页，含 15 张截图；同名 PDF 为方便查看的导出件）

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML5、CSS3、ES6+ JavaScript；ECharts（本地文件）、iconfont（本地字体） |
| 后端 | Node.js + Express（RESTful + MVC，端口 1029，CORS 全开，`express.static` 托管前端） |
| 数据库 | MySQL（`li_bilibili`，4 张表：`li_user`、`li_category`、`li_video`、`li_comment`） |
| AI | SiliconFlow 兼容 OpenAI 接口（`deepseek-ai/DeepSeek-V4-Flash`），后端代理调用 |

## 页面清单

| 文件 | 页面 | 说明 |
| --- | --- | --- |
| `index.html` | 首页 | 按官网 1440 视口 1:1 还原：叠层导航（64）、满宽 banner（155）、频道栏（110，圆形入口 + 两行胶囊）、5 列 248px 栅格 + 跨 2×2 轮播卡、换一换、页脚 |
| `list.html` | 列表页 | 分区筛选、排序、分页（URL 同步） |
| `detail.html` | 详情页 | `?id=` 传参、浅色播放器、点赞/收藏/投币、关注、评论、相关推荐、AI 看点 |
| `search.html` | 搜索页 | 关键词搜索、搜索历史、空态推荐 |
| `login.html` | 登录页 | 图形验证码、表单校验、token 登录态 |
| `register.html` | 注册页 | 用户名/邮箱/密码校验、用户名唯一性 |
| `profile.html` | 个人中心 | 用户信息、收藏、观看历史、退出登录 |
| `ranking.html` | 热门排行 | 播放量榜、分区榜 |
| `about.html` | 关于 | 项目介绍、技术栈、效果与动画说明 |
| `llm.html` | AI 看点实验室 | 选择视频生成 AI 摘要 |
| `admin.html` | 后台管理 | 仪表盘、视频/分区/用户/评论管理（需 admin） |
| `database.html` | 数据库连接测试 | 输入用户名密码测试 MySQL 连接 |

## 目录结构

```
.
├── AGENTS.md                   # 项目开发规则（命名、目录、代码风格）
├── li_prompt.md                # AI 提示词记录（≥10 条）
├── readme.md                   # 本文件
├── li_run_backend.bat          # 双击启动后端
├── li_bilibili.sql             # 数据库导出（可重建）
├── frontend/                   # 前端（由后端 express.static 托管）
│   ├── *.html                  # 各页面
│   ├── css/lijia.css           # 唯一公共样式（设计令牌 + 全部组件）
│   ├── js/                     # 各页面脚本 + lib/echarts.min.js
│   ├── fonts/                  # iconfont 图标字体
│   └── images/                 # 本地封面、banner、头像
└── backend/                    # 后端
    ├── app.js                  # Express 入口（端口 1029）
    ├── config/li_db.js         # MySQL 连接池
    ├── routes/                 # 路由（/api 前缀）
    ├── controllers/            # 控制器
    ├── models/                 # 数据访问
    ├── middlewares/li_auth.js  # JWT 鉴权
    ├── utils/                  # 响应封装、验证码、JWT
    ├── li_interface.md         # 接口文档（含请求/响应示例）
    ├── li_database.md          # 数据库变更文档（按顺序可重建）
    └── .env                    # 数据库/JWT/LLM 配置（已 gitignore）
```

## 本地运行

1. 配置 `backend/.env`（变量名固定）：

   ```ini
   DB_USER=...        # MySQL 用户名
   DB_PASSWORD=...    # MySQL 密码
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=li_bilibili
   PORT=1029
   JWT_SECRET=...     # token 签名密钥
   LLM_API_URL=...    # 可选，OpenAI 兼容接口地址
   LLM_API_KEY=...    # 可选，未配置时使用本地降级摘要
   LLM_MODEL=...      # 可选
   ```

2. 按 `backend/li_database.md` 依次执行 SQL（或导入 `li_bilibili.sql`），重建表与测试数据。

3. 安装依赖并启动（任选其一）：

   ```bash
   cd backend
   cnpm i        # 失败或超时则用 npm i
   npm start
   ```

   或双击根目录 `li_run_backend.bat`（自动安装依赖并启动）。

4. 访问 <http://localhost:1029>；健康检查 `/api/li_ping`；数据库测试 `/database.html`。

## 测试账号

| 账号 | 密码 | 角色 |
| --- | --- | --- |
| `admin` | `123456` | 管理员（可进后台） |
| 其余种子用户 | `123456` | 普通用户 |

登录需输入页面上的 4 位图形验证码。

## 接口一览（统一 `{ code, msg, data }`）

| 接口 | 方法 | 说明 |
| --- | --- | --- |
| `/api/li_video/list` | GET | 视频分页列表（分区、排序） |
| `/api/li_video/detail` | GET | 视频详情 + 作者 + 相关推荐 |
| `/api/li_video/search` | GET | 标题/标签/简介搜索 |
| `/api/li_video/ranking` | GET | 播放量排行 |
| `/api/li_category/list` | GET | 分区列表 |
| `/api/li_user/captcha` | GET | 图形验证码 |
| `/api/li_user/login` / `register` / `info` | POST/POST/GET | 登录、注册、当前用户 |
| `/api/li_comment/list` / `add` | GET/POST | 评论列表与发布 |
| `/api/li_llm/summary` | POST | AI 看点摘要（大模型/本地降级） |
| `/api/admin/li_video`、`li_category`、`li_user`、`li_comment` | GET/POST/PUT/DELETE | 后台 CRUD（需 admin token） |
| `/api/admin/stat/overview` | GET | 仪表盘统计 |

详细请求与响应示例见 [backend/li_interface.md](backend/li_interface.md)。

## JavaScript 效果与动画

| # | 类型 | 效果 | 触发方式 |
| --- | --- | --- | --- |
| 1 | JS | 轮播图 | 自动 4s + 箭头/指示点，悬停暂停 |
| 2 | JS | 分区 Tab 切换 | 点击标签，局部刷新推荐 |
| 3 | JS | 搜索过滤与搜索历史 | input/回车 + localStorage |
| 4 | JS | 滚动监听 | scroll：导航吸顶、返回顶部 |
| 5 | JS | 本地存储 | 点赞/收藏/投币/观看历史/搜索历史 |
| 6 | JS | 表单校验 | 登录、注册、评论、后台表单 submit |
| 7 | JS | 分页组件 | 列表/搜索/评论/后台表格 |
| 8 | JS | 点赞收藏交互 | 点击按钮，状态持久化 |
| 9 | 动画 | banner 轮播切换 | 自动 5s、圆点点击、悬停暂停（opacity + transform） |
| 10 | 动画 | 卡片 hover transition | hover，0.3s ease |
| 11 | 动画 | 指示点呼吸 animation | 自动，1.5s infinite |
| 12 | 动画 | 骨架屏 / 淡入 animation | 数据加载时 |

## 技术要点

- **URL 传参**：`detail.html?id=3` 由 `URLSearchParams` 解析后请求详情接口，一份模板对应多条数据。
- **鉴权**：登录返回 JWT（7 天），前端存 `localStorage.li_token`，后台接口与页面双重校验，401 统一跳登录页。
- **安全**：密码 bcrypt 哈希；登录需图形验证码（一次性、5 分钟有效）；密钥仅存 `.env`。
- **AI 看点**：`/api/li_llm/summary` 由服务端调用大模型，失败自动降级为本地摘要，前端无任何密钥。
- **统计图表**：ECharts 数据全部来自 `/api/admin/stat/overview` 的真实 SQL 统计。

## 作者信息

- 姓名：李佳
- 学号：23001011029
