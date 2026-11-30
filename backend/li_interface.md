# 接口文档（23001011029 李佳）

> 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 成功，非 0 失败。
> 服务地址：`http://localhost:1029`，所有接口以 `/api` 为前缀。

| 接口路径 | HTTP 方法 | 请求参数 | 修改时间 |
| --- | --- | --- | --- |
| `/api/li_ping` | GET | 无 | 2026-11-30 13:30 |
| `/api/li_db/test` | POST | `{ "user": "root", "password": "root" }` | 2026-11-30 14:40 |

## 1. GET /api/li_ping

用途：健康检查，确认后端服务已正常启动。

请求参数（无）：

```http
GET http://localhost:1029/api/li_ping
```

响应示例：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "server": "bilibili 模仿站后端",
    "time": "2026-11-30 13:30:00"
  }
}
```

## 2. POST /api/li_db/test

用途：数据库连接测试，用前端输入的用户名/密码连接 `.env` 中配置的主机与库名。

请求体：

```json
{
  "user": "root",
  "password": "root"
}
```

成功响应示例：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "host": "localhost:3306",
    "database": "li_bilibili",
    "version": "8.0.36",
    "tableCount": 0
  }
}
```

失败响应示例（账号或密码错误）：

```json
{
  "code": 1,
  "msg": "数据库连接失败：ER_ACCESS_DENIED_ERROR - Access denied for user 'root'@'localhost' (using password: YES)",
  "data": null
}
```
