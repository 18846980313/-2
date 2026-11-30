# 接口文档（23001011029 李佳）

> 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 成功，非 0 失败。
> 服务地址：`http://localhost:1029`，所有接口以 `/api` 为前缀。

| 接口路径 | HTTP 方法 | 请求参数 | 修改时间 |
| --- | --- | --- | --- |
| `/api/li_ping` | GET | 无 | 2026-11-30 13:30 |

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
