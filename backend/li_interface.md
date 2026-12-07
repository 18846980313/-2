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

---

# 业务接口文档（2026-12-03 补全）

> 本节按 `backend/routes/li_index.js` 中实际注册的路由整理，共 29 个接口：
> 基础接口 2 个、前台接口 11 个、后台接口 15 个、AI 接口 1 个。

## 通用说明

- 服务地址：`http://localhost:1029`，所有接口统一以 `/api` 为前缀，支持跨域。
- 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code = 0` 表示成功，非 0 表示失败。
- 状态码约定：
  - `401`：未登录、token 无效/过期、非管理员访问后台接口（`code: 401`）。
  - `400`：参数错误（`code: 400`）。
  - `404`：资源不存在（`code: 1`，`msg` 说明原因）。
  - `500`：服务器内部错误（`code: 500`）。
- 需要登录的接口，请把登录返回的 token 放入请求头：
  `Authorization: Bearer <token>`（同时也兼容 `x-token` 请求头、`?token=`、`body.token`）。
- 分页参数：`page`（number，默认 1，最小 1）、`size`（number，默认值见各接口，范围 1～50）。
- 后台接口全部位于 `/api/admin` 下，均要求管理员角色，未登录 / 非管理员统一返回 401。

## 测试账号

| 账号 | 密码 | 角色 | 说明 |
| --- | --- | --- | --- |
| `admin` | `123456` | admin | 管理员，可访问全部后台接口 |
| 其余种子用户（如 `ballet`、`laofanqie`） | `123456` | user | 普通用户，仅可访问前台需登录接口 |

> 登录接口带图形验证码，需先调用 `GET /api/li_user/captcha` 获取 `captchaId` 与验证码图片（SVG），验证码 5 分钟内有效且一次性。

---

## 基础接口

### GET /api/li_ping

- 说明：健康检查，确认后端服务已启动。
- 鉴权：否
- 请求参数：无
- 请求示例：`/api/li_ping`
- 响应示例：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "server": "bilibili 模仿站后端",
    "time": "2026/12/7 13:25:19"
  }
}
```

- 修改时间：2026-12-07

### POST /api/li_db/test

- 说明：数据库连接测试，用前端传入的数据库账号连接 `.env` 中配置的主机与库名（详细响应见本文档第 2 节）。
- 鉴权：否
- 请求参数（body）：
  - `user`(string, 必填)：数据库用户名，如 `root`
  - `password`(string, 必填)：数据库密码（凭据见 `backend/.env`，此处用占位符）
- 请求示例：

```json
{ "user": "root", "password": "******" }
```

- 响应示例（成功）：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "host": "localhost:3306",
    "database": "li_bilibili",
    "version": "5.7.26",
    "tableCount": 4
  }
}
```

- 修改时间：2026-12-07

---

## 前台接口

### GET /api/li_video/list

- 说明：视频列表，支持分页、按分区筛选、按最新或播放量排序。
- 鉴权：否
- 请求参数（query）：
  - `page`(number, 可选, 默认 1)：页码
  - `size`(number, 可选, 默认 8, 最大 50)：每页条数
  - `category_id`(number, 可选)：分区 ID，不传表示全部
  - `sort`(string, 可选, 默认 `latest`)：`latest` 按发布时间倒序，`views` 按播放量倒序
- 请求示例：`/api/li_video/list?page=1&size=2&sort=views`
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取视频列表成功",
  "data": {
    "total": 12,
    "list": [
      {
        "li_id": 7,
        "li_title": "《甄嬛传》十大名场面盘点，第一名毫无悬念",
        "li_cover": "images/covers/c7.jpg",
        "li_views": 1520000,
        "li_likes": 96000,
        "li_danmaku": 31200,
        "li_duration": "22:09",
        "li_tags": "影视,甄嬛传,盘点,名场面",
        "li_created_at": "2026-12-03 09:30:00",
        "li_category_id": 5,
        "li_author_id": 8,
        "li_category_name": "影视",
        "li_author_name": "深夜刷题人"
      }
    ],
    "page": 1,
    "size": 2
  }
}
```

- 修改时间：2026-12-07

### GET /api/li_video/detail

- 说明：视频详情，返回视频完整信息、作者信息与同分区相关推荐（不足时用热门视频补齐，最多 6 条）。
- 鉴权：否
- 请求参数（query）：
  - `id`(number, 必填)：视频 ID，正整数
- 请求示例：`/api/li_video/detail?id=3`
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取视频详情成功",
  "data": {
    "video": {
      "li_id": 3,
      "li_title": "【全程高能】用 Python 爬取全网番剧评分并做可视化分析",
      "li_cover": "images/covers/c3.jpg",
      "li_desc": "写了个小爬虫把近五年的番剧评分抓下来，用 ECharts 做了趋势和分布图，顺便聊聊数据清洗里踩过的坑。代码已开源，初学者也能跑通。",
      "li_category_id": 3,
      "li_author_id": 4,
      "li_views": 432000,
      "li_likes": 31000,
      "li_danmaku": 3100,
      "li_duration": "18:45",
      "li_tags": "Python,爬虫,数据可视化,番剧",
      "li_created_at": "2026-11-25 21:05:00",
      "li_category_name": "知识",
      "li_category_slug": "zhishi",
      "li_author_name": "一只小仙若",
      "li_author_avatar": "images/avatars/a1.jpg",
      "li_author": {
        "li_id": 4,
        "li_nickname": "一只小仙若",
        "li_avatar": "images/avatars/a1.jpg"
      }
    },
    "related": [
      {
        "li_id": 9,
        "li_title": "【知识】为什么熬夜越熬越清醒？聊聊褪黑素与生物钟",
        "li_cover": "images/covers/c1.jpg",
        "li_views": 743000,
        "li_likes": 58000,
        "li_danmaku": 5200,
        "li_duration": "13:56",
        "li_tags": "知识,熬夜,生物钟,健康",
        "li_created_at": "2026-11-19 23:20:00",
        "li_category_id": 3,
        "li_author_id": 2,
        "li_category_name": "知识",
        "li_author_name": "老番茄的搬运工"
      }
    ]
  }
}
```

- 失败示例：`id` 缺失 → HTTP 400 `{ "code": 400, "msg": "视频 ID 不合法", "data": null }`；`id` 不存在 → HTTP 404 `{ "code": 1, "msg": "视频不存在", "data": null }`
- 修改时间：2026-12-07

### GET /api/li_video/search

- 说明：视频搜索，按标题 / 标签 / 简介模糊匹配，按播放量倒序。关键词为空时返回空列表（code 仍为 0）。
- 鉴权：否
- 请求参数（query）：
  - `kw`(string, 可选)：搜索关键词，如 `灵笼`
  - `page`(number, 可选, 默认 1)：页码
  - `size`(number, 可选, 默认 8, 最大 50)：每页条数
- 请求示例：`/api/li_video/search?kw=灵笼&page=1&size=1`
- 响应示例：

```json
{
  "code": 0,
  "msg": "搜索成功",
  "data": {
    "total": 1,
    "list": [
      {
        "li_id": 1,
        "li_title": "【4K】这可能是今年最好看的国创动画！《灵笼》第二季名场面合集",
        "li_cover": "images/covers/c1.jpg",
        "li_views": 1286000,
        "li_likes": 86000,
        "li_danmaku": 24300,
        "li_duration": "12:36",
        "li_tags": "国创,灵笼,4K,燃向",
        "li_created_at": "2026-12-02 20:15:00",
        "li_category_id": 1,
        "li_author_id": 2,
        "li_category_name": "动画",
        "li_author_name": "老番茄的搬运工"
      }
    ],
    "page": 1,
    "size": 1,
    "kw": "灵笼"
  }
}
```

- 修改时间：2026-12-07

### GET /api/li_video/ranking

- 说明：播放量排行榜，可按分区筛选，最多返回 50 条。
- 鉴权：否
- 请求参数（query）：
  - `limit`(number, 可选, 默认 10, 范围 1～50)：返回条数
  - `category_id`(number, 可选)：分区 ID
- 请求示例：`/api/li_video/ranking?limit=2`
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取播放量排行成功",
  "data": {
    "list": [
      {
        "li_id": 8,
        "li_title": "【鬼畜】当老板开会时突然开始念 Rap，全公司都绷不住了",
        "li_cover": "images/covers/c8.jpg",
        "li_views": 2340000,
        "li_likes": 158000,
        "li_danmaku": 45600,
        "li_duration": "03:28",
        "li_tags": "鬼畜,职场,说唱,搞笑",
        "li_created_at": "2026-11-29 12:45:00",
        "li_category_id": 8,
        "li_author_id": 9,
        "li_category_name": "鬼畜",
        "li_author_name": "芭蕾小胖妞"
      }
    ],
    "limit": 2,
    "category_id": null
  }
}
```

- 修改时间：2026-12-07

### GET /api/li_category/list

- 说明：前台分区列表，返回全部分区及每个分区下的视频数量，按 `li_sort` 升序。
- 鉴权：否
- 请求参数：无
- 请求示例：`/api/li_category/list`
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取分区列表成功",
  "data": {
    "list": [
      { "li_id": 1, "li_name": "动画", "li_slug": "donghua", "li_icon": "🎬", "li_sort": 1, "li_video_count": 2 },
      { "li_id": 2, "li_name": "游戏", "li_slug": "youxi", "li_icon": "🎮", "li_sort": 2, "li_video_count": 2 }
    ],
    "total": 8
  }
}
```

- 修改时间：2026-12-07

### GET /api/li_user/captcha

- 说明：获取图形验证码（SVG 图片字符串），内存存储，5 分钟内有效，校验一次后立即失效。
- 鉴权：否
- 请求参数：无
- 请求示例：`/api/li_user/captcha`
- 响应示例（`svg` 字段为完整 SVG 源码，此处截断）：

```json
{
  "code": 0,
  "msg": "获取验证码成功",
  "data": {
    "captchaId": "c310c5e20064fa41dc6fd3d9",
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"120\" height=\"40\" viewBox=\"0 0 120 40\">...</svg>",
    "expire": 1796621558
  }
}
```

- 字段说明：`expire` 为过期时间的秒级时间戳。
- 修改时间：2026-12-07

### POST /api/li_user/login

- 说明：用户登录，校验图形验证码后返回 JWT token 与用户信息。
- 鉴权：否
- 请求参数（body）：
  - `username`(string, 必填)：用户名，如 `admin`
  - `password`(string, 必填)：密码，如 `123456`
  - `captchaId`(string, 必填)：验证码接口返回的 ID
  - `captchaCode`(string, 必填)：用户输入的验证码（不区分大小写）
- 请求示例：

```json
{
  "username": "admin",
  "password": "123456",
  "captchaId": "c310c5e20064fa41dc6fd3d9",
  "captchaCode": "GRC7"
}
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJsaV9pZCI6MSwibGlfcm9sZSI6ImFkbWluIn0.xxxx",
    "user": {
      "li_id": 1,
      "li_username": "admin",
      "li_nickname": "管理员",
      "li_avatar": "images/avatars/a1.jpg",
      "li_role": "admin"
    }
  }
}
```

- 失败示例：缺少字段 → HTTP 400 `{ "code": 400, "msg": "请输入用户名和密码", "data": null }`；验证码错误 → HTTP 400 `{ "code": 400, "msg": "验证码错误", "data": null }`；账号或密码错误 → `{ "code": 1, "msg": "用户名或密码错误", "data": null }`
- 修改时间：2026-12-07

### POST /api/li_user/register

- 说明：用户注册，密码使用 bcrypt 加密存储，注册角色固定为 `user`。
- 鉴权：否
- 请求参数（body）：
  - `username`(string, 必填)：3～20 位字母、数字或下划线
  - `password`(string, 必填)：长度 6～30 位
  - `email`(string, 可选)：邮箱，需符合邮箱格式
  - `nickname`(string, 可选, 默认同用户名)：不超过 20 个字符
- 请求示例：

```json
{
  "username": "li_newuser",
  "password": "123456",
  "email": "li_newuser@li-bilibili.com",
  "nickname": "新同学"
}
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "注册成功",
  "data": {
    "li_id": 10,
    "li_username": "li_newuser",
    "li_nickname": "新同学",
    "li_avatar": "images/avatars/a1.jpg",
    "li_role": "user"
  }
}
```

- 失败示例：用户名已存在 → HTTP 400 `{ "code": 1, "msg": "用户名已存在，请更换", "data": null }`；格式错误 → HTTP 400 `{ "code": 400, "msg": "密码长度不能少于 6 位", "data": null }`
- 修改时间：2026-12-07

### GET /api/li_user/info

- 说明：获取当前登录用户信息（不含密码字段）。
- 鉴权：是（任意登录用户）
- 请求参数：无（通过请求头携带 token）
- 请求示例：

```http
GET /api/li_user/info
Authorization: Bearer <token>
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "获取当前用户信息成功",
  "data": {
    "li_id": 1,
    "li_username": "admin",
    "li_nickname": "管理员",
    "li_avatar": "images/avatars/a1.jpg",
    "li_email": "admin@li-bilibili.com",
    "li_role": "admin",
    "li_created_at": "2026-11-20 09:00:00"
  }
}
```

- 失败示例：未携带 token → HTTP 401 `{ "code": 401, "msg": "未登录或登录已过期", "data": null }`
- 修改时间：2026-12-07

### GET /api/li_comment/list

- 说明：某视频的评论列表，按发布时间倒序，联查用户昵称与头像。
- 鉴权：否
- 请求参数（query）：
  - `video_id`(number, 必填)：视频 ID
  - `page`(number, 可选, 默认 1)：页码
  - `size`(number, 可选, 默认 10, 最大 50)：每页条数
- 请求示例：`/api/li_comment/list?video_id=1&page=1&size=1`
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取评论列表成功",
  "data": {
    "total": 2,
    "list": [
      {
        "li_id": 2,
        "li_video_id": 1,
        "li_user_id": 3,
        "li_content": "已经三刷了，4K 画质确实顶，建议出个纯享版。",
        "li_created_at": "2026-12-02 22:12:00",
        "li_nickname": "凉风Kaze的课代表",
        "li_avatar": "images/avatars/a1.jpg"
      }
    ],
    "page": 1,
    "size": 1,
    "video_id": 1
  }
}
```

- 失败示例：`video_id` 缺失 → HTTP 400 `{ "code": 400, "msg": "视频 ID 不合法", "data": null }`
- 修改时间：2026-12-07

### POST /api/li_comment/add

- 说明：发布评论，当前登录用户即为评论人。
- 鉴权：是（任意登录用户）
- 请求参数（body）：
  - `video_id`(number, 必填)：视频 ID
  - `content`(string, 必填)：评论内容，不超过 200 个字符
- 请求示例：

```http
POST /api/li_comment/add
Authorization: Bearer <token>
Content-Type: application/json

{ "video_id": 1, "content": "接口文档验证用评论，稍后删除。" }
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "评论发布成功",
  "data": {
    "li_id": 13,
    "li_video_id": 1,
    "li_user_id": 1,
    "li_content": "接口文档验证用评论，稍后删除。",
    "li_created_at": "2026-12-07 13:28:18",
    "li_nickname": "管理员",
    "li_avatar": "images/avatars/a1.jpg"
  }
}
```

- 失败示例：内容为空 → HTTP 400 `{ "code": 400, "msg": "评论内容不能为空", "data": null }`；视频不存在 → HTTP 404 `{ "code": 1, "msg": "视频不存在", "data": null }`
- 修改时间：2026-12-07

---

## 后台接口

> 以下接口均挂载在 `/api/admin` 下，统一经过管理员鉴权：
> 未携带 token → `{ "code": 401, "msg": "未登录或登录已过期", "data": null }`；
> 普通用户 token → `{ "code": 401, "msg": "需要管理员权限", "data": null }`。

### GET /api/admin/li_video/list

- 说明：后台视频列表，支持标题 / 标签模糊搜索与分页，按 ID 倒序，额外返回 `li_desc`。
- 鉴权：是（管理员）
- 请求参数（query）：
  - `kw`(string, 可选)：搜索关键词（匹配标题或标签）
  - `page`(number, 可选, 默认 1)：页码
  - `size`(number, 可选, 默认 10, 最大 50)：每页条数
- 请求示例：`/api/admin/li_video/list?kw=&page=1&size=1`
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取视频列表成功",
  "data": {
    "total": 12,
    "list": [
      {
        "li_id": 12,
        "li_title": "原创手绘短片《山海邮局》：送给每个离开故乡的人",
        "li_cover": "images/covers/c4.jpg",
        "li_views": 612000,
        "li_likes": 51000,
        "li_danmaku": 7800,
        "li_duration": "09:41",
        "li_tags": "动画,原创短片,手绘,治愈",
        "li_created_at": "2026-11-12 21:50:00",
        "li_category_id": 1,
        "li_author_id": 5,
        "li_category_name": "动画",
        "li_author_name": "影视飓风的器材党",
        "li_desc": "全片手绘完成，讲一个在山海之间送信的女孩。制作周期四个月，感谢每一位帮忙配音和配乐的朋友。"
      }
    ],
    "page": 1,
    "size": 1,
    "kw": ""
  }
}
```

- 修改时间：2026-12-07

### POST /api/admin/li_video

- 说明：新增视频。
- 鉴权：是（管理员）
- 请求参数（body）：
  - `li_title`(string, 必填)：视频标题
  - `li_category_id`(number, 必填)：分区 ID，必须存在
  - `li_author_id`(number, 可选, 默认当前登录管理员)：作者用户 ID，必须存在
  - `li_cover`(string, 可选)：封面图路径
  - `li_desc`(string, 可选)：视频简介
  - `li_views`(number, 可选, 默认 0)：播放量
  - `li_likes`(number, 可选, 默认 0)：点赞数
  - `li_danmaku`(number, 可选, 默认 0)：弹幕数
  - `li_duration`(string, 可选)：时长，如 `03:00`
  - `li_tags`(string, 可选)：标签，英文逗号分隔
- 请求示例：

```json
{
  "li_title": "【测试】接口文档验证用视频",
  "li_cover": "images/covers/c1.jpg",
  "li_desc": "用于验证后台新增视频接口的临时数据。",
  "li_category_id": 1,
  "li_views": 100,
  "li_likes": 10,
  "li_danmaku": 5,
  "li_duration": "03:00",
  "li_tags": "测试,接口,临时"
}
```

- 响应示例：

```json
{ "code": 0, "msg": "新增视频成功", "data": { "li_id": 13 } }
```

- 失败示例：标题为空 → HTTP 400 `{ "code": 400, "msg": "视频标题不能为空", "data": null }`；分区不存在 → HTTP 400 `{ "code": 400, "msg": "所选分区不存在", "data": null }`
- 修改时间：2026-12-07

### PUT /api/admin/li_video/:id

- 说明：修改视频，仅提交需要修改的字段（白名单字段：`li_title`、`li_cover`、`li_desc`、`li_category_id`、`li_author_id`、`li_views`、`li_likes`、`li_danmaku`、`li_duration`、`li_tags`）。
- 鉴权：是（管理员）
- 请求参数：
  - 路径参数 `id`(number, 必填)：视频 ID
  - body：上述白名单字段，均为可选，类型同新增接口
- 请求示例：

```http
PUT /api/admin/li_video/13
Authorization: Bearer <token>
Content-Type: application/json

{ "li_title": "【测试】修改后的标题", "li_views": 200, "li_tags": "测试,已修改" }
```

- 响应示例：

```json
{ "code": 0, "msg": "修改视频成功", "data": { "li_id": 13, "affected": 1 } }
```

- 失败示例：ID 不存在 → HTTP 404 `{ "code": 1, "msg": "视频不存在", "data": null }`；未提交字段 → HTTP 400 `{ "code": 400, "msg": "没有需要修改的字段", "data": null }`
- 修改时间：2026-12-07

### DELETE /api/admin/li_video/:id

- 说明：删除视频。
- 鉴权：是（管理员）
- 请求参数：路径参数 `id`(number, 必填)：视频 ID
- 请求示例：

```http
DELETE /api/admin/li_video/13
Authorization: Bearer <token>
```

- 响应示例：

```json
{ "code": 0, "msg": "删除视频成功", "data": { "li_id": 13, "affected": 1 } }
```

- 失败示例：ID 不存在 → HTTP 404 `{ "code": 1, "msg": "视频不存在", "data": null }`
- 修改时间：2026-12-07

### GET /api/admin/li_category

- 说明：后台分区列表，支持名称 / 标识模糊搜索，不分页。
- 鉴权：是（管理员）
- 请求参数（query）：
  - `kw`(string, 可选)：搜索关键词（匹配 `li_name` 或 `li_slug`）
- 请求示例：`/api/admin/li_category?kw=`
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取分区列表成功",
  "data": {
    "total": 8,
    "list": [
      { "li_id": 1, "li_name": "动画", "li_slug": "donghua", "li_icon": "🎬", "li_sort": 1 },
      { "li_id": 2, "li_name": "游戏", "li_slug": "youxi", "li_icon": "🎮", "li_sort": 2 }
    ],
    "kw": ""
  }
}
```

- 修改时间：2026-12-07

### POST /api/admin/li_category

- 说明：新增分区。
- 鉴权：是（管理员）
- 请求参数（body）：
  - `li_name`(string, 必填)：分区名称，如 `测试分区`
  - `li_slug`(string, 必填)：分区标识，1～50 位小写字母、数字或短横线，且唯一
  - `li_icon`(string, 可选)：图标，可为 emoji，如 `🧪`
  - `li_sort`(number, 可选, 默认 0)：排序值，越小越靠前
- 请求示例：

```json
{ "li_name": "测试分区", "li_slug": "li-test-cat", "li_icon": "🧪", "li_sort": 99 }
```

- 响应示例：

```json
{ "code": 0, "msg": "新增分区成功", "data": { "li_id": 9 } }
```

- 失败示例：标识格式不合法 → HTTP 400 `{ "code": 400, "msg": "分区标识需为 1-50 位小写字母、数字或短横线", "data": null }`；标识重复 → HTTP 400 `{ "code": 1, "msg": "分区标识已存在，请更换", "data": null }`
- 修改时间：2026-12-07

### PUT /api/admin/li_category/:id

- 说明：修改分区，仅提交需要修改的字段。
- 鉴权：是（管理员）
- 请求参数：
  - 路径参数 `id`(number, 必填)：分区 ID
  - body：`li_name`(string)、`li_slug`(string)、`li_icon`(string)、`li_sort`(number)，均为可选
- 请求示例：

```http
PUT /api/admin/li_category/9
Authorization: Bearer <token>
Content-Type: application/json

{ "li_name": "测试分区（改）", "li_sort": 98 }
```

- 响应示例：

```json
{ "code": 0, "msg": "修改分区成功", "data": { "li_id": 9, "affected": 1 } }
```

- 失败示例：ID 不存在 → HTTP 404 `{ "code": 1, "msg": "分区不存在", "data": null }`；标识重复 → HTTP 400 `{ "code": 1, "msg": "分区标识已存在，请更换", "data": null }`
- 修改时间：2026-12-07

### DELETE /api/admin/li_category/:id

- 说明：删除分区。分区下仍有视频时禁止删除。
- 鉴权：是（管理员）
- 请求参数：路径参数 `id`(number, 必填)：分区 ID
- 请求示例：

```http
DELETE /api/admin/li_category/9
Authorization: Bearer <token>
```

- 响应示例：

```json
{ "code": 0, "msg": "删除分区成功", "data": { "li_id": 9, "affected": 1 } }
```

- 失败示例：分区下有视频 → HTTP 400 `{ "code": 1, "msg": "该分区下仍有 2 个视频，无法删除", "data": null }`；ID 不存在 → HTTP 404 `{ "code": 1, "msg": "分区不存在", "data": null }`
- 修改时间：2026-12-07

### GET /api/admin/li_user

- 说明：后台用户列表，支持用户名 / 昵称 / 邮箱模糊搜索与分页，按 ID 倒序，不返回密码。
- 鉴权：是（管理员）
- 请求参数（query）：
  - `kw`(string, 可选)：搜索关键词
  - `page`(number, 可选, 默认 1)：页码
  - `size`(number, 可选, 默认 10, 最大 50)：每页条数
- 请求示例：`/api/admin/li_user?kw=&page=1&size=1`
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取用户列表成功",
  "data": {
    "total": 9,
    "list": [
      {
        "li_id": 9,
        "li_username": "ballet",
        "li_nickname": "芭蕾小胖妞",
        "li_avatar": "images/avatars/a1.jpg",
        "li_email": "ballet@li-bilibili.com",
        "li_role": "user",
        "li_created_at": "2026-11-28 09:25:00"
      }
    ],
    "page": 1,
    "size": 1,
    "kw": ""
  }
}
```

- 修改时间：2026-12-07

### POST /api/admin/li_user

- 说明：新增用户（可指定角色）。
- 鉴权：是（管理员）
- 请求参数（body）：
  - `li_username`(string, 必填)：3～20 位字母、数字或下划线
  - `li_password`(string, 必填)：长度不少于 6 位
  - `li_nickname`(string, 可选, 默认同用户名)：不超过 20 个字符
  - `li_avatar`(string, 可选, 默认 `images/avatars/a1.jpg`)：头像路径
  - `li_email`(string, 可选)：邮箱
  - `li_role`(string, 可选, 默认 `user`)：`admin` 或 `user`
- 请求示例：

```json
{
  "li_username": "li_test_user",
  "li_password": "123456",
  "li_nickname": "测试用户",
  "li_email": "li_test@li-bilibili.com",
  "li_role": "user"
}
```

- 响应示例：

```json
{ "code": 0, "msg": "新增用户成功", "data": { "li_id": 10 } }
```

- 失败示例：用户名重复 → HTTP 400 `{ "code": 1, "msg": "用户名已存在，请更换", "data": null }`；角色非法 → HTTP 400 `{ "code": 400, "msg": "角色只能是 admin 或 user", "data": null }`
- 修改时间：2026-12-07

### PUT /api/admin/li_user/:id

- 说明：修改用户信息，仅提交需要修改的字段；`li_password` 传空字符串表示不修改密码。
- 鉴权：是（管理员）
- 请求参数：
  - 路径参数 `id`(number, 必填)：用户 ID
  - body：`li_username`(string)、`li_password`(string)、`li_nickname`(string)、`li_avatar`(string)、`li_email`(string)、`li_role`(string)，均为可选
- 请求示例：

```http
PUT /api/admin/li_user/10
Authorization: Bearer <token>
Content-Type: application/json

{ "li_nickname": "测试用户（改）", "li_role": "user" }
```

- 响应示例：

```json
{ "code": 0, "msg": "修改用户成功", "data": { "li_id": 10, "affected": 1 } }
```

- 失败示例：ID 不存在 → HTTP 404 `{ "code": 1, "msg": "用户不存在", "data": null }`；用户名重复 → HTTP 400 `{ "code": 1, "msg": "用户名已存在，请更换", "data": null }`
- 修改时间：2026-12-07

### DELETE /api/admin/li_user/:id

- 说明：删除用户。禁止删除当前登录的管理员账号。
- 鉴权：是（管理员）
- 请求参数：路径参数 `id`(number, 必填)：用户 ID
- 请求示例：

```http
DELETE /api/admin/li_user/10
Authorization: Bearer <token>
```

- 响应示例：

```json
{ "code": 0, "msg": "删除用户成功", "data": { "li_id": 10, "affected": 1 } }
```

- 失败示例：删除自己 → HTTP 400 `{ "code": 1, "msg": "不能删除当前登录的管理员账号", "data": null }`；ID 不存在 → HTTP 404 `{ "code": 1, "msg": "用户不存在", "data": null }`
- 修改时间：2026-12-07

### GET /api/admin/li_comment

- 说明：后台评论列表，支持评论内容 / 用户昵称 / 视频标题模糊搜索与分页，联查视频标题。
- 鉴权：是（管理员）
- 请求参数（query）：
  - `kw`(string, 可选)：搜索关键词
  - `page`(number, 可选, 默认 1)：页码
  - `size`(number, 可选, 默认 10, 最大 50)：每页条数
- 请求示例：`/api/admin/li_comment?kw=&page=1&size=1`
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取评论列表成功",
  "data": {
    "total": 12,
    "list": [
      {
        "li_id": 12,
        "li_video_id": 4,
        "li_user_id": 4,
        "li_content": "这个改编版本的和弦走向很讲究，求个谱子。",
        "li_created_at": "2026-11-30 21:15:00",
        "li_nickname": "一只小仙若",
        "li_video_title": "【钢琴】《原神》璃月主题曲钢琴改编，听完想去璃月旅行"
      }
    ],
    "page": 1,
    "size": 1,
    "kw": ""
  }
}
```

- 修改时间：2026-12-07

### DELETE /api/admin/li_comment/:id

- 说明：删除评论。
- 鉴权：是（管理员）
- 请求参数：路径参数 `id`(number, 必填)：评论 ID
- 请求示例：

```http
DELETE /api/admin/li_comment/13
Authorization: Bearer <token>
```

- 响应示例：

```json
{ "code": 0, "msg": "删除评论成功", "data": { "li_id": 13, "affected": 1 } }
```

- 失败示例：ID 不存在 → HTTP 404 `{ "code": 1, "msg": "评论不存在", "data": null }`
- 修改时间：2026-12-07

### GET /api/admin/stat/overview

- 说明：仪表盘总览统计，全部指标来自真实 SQL 聚合，`recent7` 为近 7 天新增视频数（无数据日期补 0）。
- 鉴权：是（管理员）
- 请求参数：无
- 请求示例：`/api/admin/stat/overview`
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取统计数据成功",
  "data": {
    "totalVideos": 12,
    "totalUsers": 9,
    "totalComments": 12,
    "totalViews": 11462000,
    "categoryStats": [
      { "name": "动画", "count": 2 },
      { "name": "游戏", "count": 2 }
    ],
    "recent7": [
      { "date": "2026-12-01", "count": 1 },
      { "date": "2026-12-02", "count": 1 },
      { "date": "2026-12-03", "count": 1 },
      { "date": "2026-12-04", "count": 0 },
      { "date": "2026-12-05", "count": 0 },
      { "date": "2026-12-06", "count": 0 },
      { "date": "2026-12-07", "count": 0 }
    ]
  }
}
```

- 修改时间：2026-12-07

---

## AI 接口

### POST /api/li_llm/summary

- 说明：生成视频 AI 看点摘要。优先调用 `.env` 中配置的大模型（`LLM_API_URL` / `LLM_API_KEY` / `LLM_MODEL`，超时 10 秒）；未配置或调用失败时自动降级为本地规则摘要。
- 鉴权：否
- 请求参数（body）：
  - `video_id`(number, 必填)：视频 ID，正整数
- 请求示例：

```json
{ "video_id": 1 }
```

- 响应示例（大模型生成，`source` 为 `llm`）：

```json
{
  "code": 0,
  "msg": "生成 AI 看点成功",
  "data": {
    "summary": "· 4K 60帧极致画质，全屏观看更震撼\n· 两月三刷精选，燃向名场面一次看够\n· 跟随马克冲向地面，高燃剧情重温\n· 建议佩戴耳机，沉浸式体验战斗音效\n一句话总结：国创巅峰之作，燃到头皮发麻的视觉盛宴。",
    "source": "llm"
  }
}
```

- 响应示例（本地降级，`source` 为 `local`）：

```json
{
  "code": 0,
  "msg": "生成 AI 看点成功",
  "data": {
    "summary": "AI 看点（本地生成）\n· 主题聚焦：视频标题\n· 所属分区：动画，标签：国创 / 灵笼\n\n一句话总结：想快速了解《视频标题》的核心内容，这条视频值得一看。",
    "source": "local"
  }
}
```

- 失败示例：`video_id` 不合法 → HTTP 400 `{ "code": 400, "msg": "视频 ID 不合法", "data": null }`；视频不存在 → HTTP 404 `{ "code": 1, "msg": "视频不存在", "data": null }`
- 修改时间：2026-12-07
