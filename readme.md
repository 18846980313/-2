# bilibili 模仿站

> 23001011029 李佳

## 项目简介

模仿 bilibili（哔哩哔哩）网站的前后端分离练习项目，用于课程实训。
项目类别：**模仿**。

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML、CSS、JavaScript（另允许 Supabase、ECharts） |
| 后端 | Node.js + Express（RESTful + MVC，端口 1029，全开放跨域） |
| 数据库 | MySQL |

## 目录结构

```
.
├── AGENTS.md              # 项目开发规则
├── li_prompt.md           # AI 开发指令记录
├── readme.md              # 项目说明
├── frontend/              # 前端（由后端 express.static 托管）
│   ├── index.html         # 首页：canvas 背景动画 + 页面导航
│   ├── css/
│   ├── js/
│   ├── fonts/             # iconfont 图标文件
│   └── images/
└── backend/               # 后端
    ├── app.js             # Express 入口
    ├── config/li_db.js    # MySQL 连接池
    ├── routes/            # 路由（/api 前缀）
    ├── controllers/       # 控制器
    ├── models/            # 数据模型
    ├── li_interface.md    # 接口文档
    └── .env               # 数据库凭据（已 gitignore）
```

## 本地运行

1. 安装后端依赖（在 `backend/` 下）：

   ```bash
   cnpm i        # 失败或超时则使用 npm i
   ```

2. 按 `backend/.env` 中的变量名配置数据库连接：
   `DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`。

3. 启动服务（任选其一）：

   - 双击根目录的 `li_run_backend.bat`（自动安装依赖并启动）
   - 或在 `backend/` 下执行 `npm start`

4. 浏览器访问 <http://localhost:1029>，接口健康检查为 <http://localhost:1029/api/li_ping>；
   数据库连接测试页为 <http://localhost:1029/database.html>。

## 作者信息

- 姓名：李佳
- 学号：23001011029
