# 数据库变更记录（23001011029 李佳）

> 规则：每次建表、改表或插入数据后，按执行顺序追加 SQL 语句（含测试数据 INSERT），
> 仅凭本文件即可在新机器上完整重建数据库。
> 连接信息见 `backend/.env`（`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`）。

## 2026-11-30 14:45 创建数据库

```sql
CREATE DATABASE IF NOT EXISTS li_bilibili DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
```
