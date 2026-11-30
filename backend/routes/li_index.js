/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：路由入口，所有接口统一挂载在 /api 前缀下
 */
const express = require('express');
const li_pingController = require('../controllers/li_pingController');
const li_dbController = require('../controllers/li_dbController');

const li_router = express.Router();

// 健康检查
li_router.get('/li_ping', li_pingController.li_ping);

// 数据库连接测试
li_router.post('/li_db/test', li_dbController.li_testDatabase);

module.exports = li_router;
