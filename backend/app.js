/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：Express 应用入口，端口 1029，CORS 全开，托管 frontend 目录
 */
const path = require('path');
const express = require('express');
const cors = require('cors');

require('dotenv').config({ path: path.join(__dirname, '.env') });

const li_router = require('./routes/li_index');

const li_app = express();
const li_port = Number(process.env.PORT) || 1029;

// 支持所有跨域访问
li_app.use(cors());
li_app.use(express.json());
li_app.use(express.urlencoded({ extended: true }));

// 以 /api 为前缀的接口
li_app.use('/api', li_router);

// 托管前端页面
li_app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 404 处理（统一 JSON 格式）
li_app.use((req, res) => {
  console.warn('[404] 未匹配的请求：', req.method, req.originalUrl);
  res.status(404).json({ code: 404, msg: '接口不存在或页面未找到', data: null });
});

// 错误处理（统一 JSON 格式）
li_app.use((li_err, req, res, next) => {
  console.error('[500] 服务器错误：', li_err);
  res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

li_app.listen(li_port, () => {
  console.log(`bilibili 模仿站后端已启动：http://localhost:${li_port}`);
});
