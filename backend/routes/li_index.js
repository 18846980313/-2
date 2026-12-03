/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：路由入口，所有接口统一挂载在 /api 前缀下（前台 + 后台）
 */
const express = require('express');

const li_pingController = require('../controllers/li_pingController');
const li_dbController = require('../controllers/li_dbController');
const li_videoController = require('../controllers/li_videoController');
const li_categoryController = require('../controllers/li_categoryController');
const li_userController = require('../controllers/li_userController');
const li_commentController = require('../controllers/li_commentController');
const li_llmController = require('../controllers/li_llmController');

const li_adminVideoController = require('../controllers/li_adminVideoController');
const li_adminCategoryController = require('../controllers/li_adminCategoryController');
const li_adminUserController = require('../controllers/li_adminUserController');
const li_adminCommentController = require('../controllers/li_adminCommentController');
const li_statController = require('../controllers/li_statController');

const { li_authRequired, li_authAdmin } = require('../middlewares/li_auth');
const { li_wrap } = require('../utils/li_response');

const li_router = express.Router();

// ===== 基础接口（保留）=====
li_router.get('/li_ping', li_pingController.li_ping);
li_router.post('/li_db/test', li_dbController.li_testDatabase);

// ===== 前台：视频 =====
li_router.get('/li_video/list', li_wrap(li_videoController.li_list));
li_router.get('/li_video/detail', li_wrap(li_videoController.li_detail));
li_router.get('/li_video/search', li_wrap(li_videoController.li_search));
li_router.get('/li_video/ranking', li_wrap(li_videoController.li_ranking));

// ===== 前台：分区 =====
li_router.get('/li_category/list', li_wrap(li_categoryController.li_list));

// ===== 前台：用户 =====
li_router.get('/li_user/captcha', li_wrap(li_userController.li_captcha));
li_router.post('/li_user/login', li_wrap(li_userController.li_login));
li_router.post('/li_user/register', li_wrap(li_userController.li_register));
li_router.get('/li_user/info', li_authRequired, li_wrap(li_userController.li_info));

// ===== 前台：评论 =====
li_router.get('/li_comment/list', li_wrap(li_commentController.li_list));
li_router.post('/li_comment/add', li_authRequired, li_wrap(li_commentController.li_add));

// ===== 前台：AI 看点摘要 =====
li_router.post('/li_llm/summary', li_wrap(li_llmController.li_summary));

// ===== 后台：统一管理员鉴权（未登录 / 非管理员返回 401）=====
const li_adminRouter = express.Router();
li_adminRouter.use(li_authAdmin);

// 视频管理
li_adminRouter.get('/li_video/list', li_wrap(li_adminVideoController.li_list));
li_adminRouter.post('/li_video', li_wrap(li_adminVideoController.li_create));
li_adminRouter.put('/li_video/:id', li_wrap(li_adminVideoController.li_update));
li_adminRouter.delete('/li_video/:id', li_wrap(li_adminVideoController.li_remove));

// 分区管理
li_adminRouter.get('/li_category', li_wrap(li_adminCategoryController.li_list));
li_adminRouter.post('/li_category', li_wrap(li_adminCategoryController.li_create));
li_adminRouter.put('/li_category/:id', li_wrap(li_adminCategoryController.li_update));
li_adminRouter.delete('/li_category/:id', li_wrap(li_adminCategoryController.li_remove));

// 用户管理
li_adminRouter.get('/li_user', li_wrap(li_adminUserController.li_list));
li_adminRouter.post('/li_user', li_wrap(li_adminUserController.li_create));
li_adminRouter.put('/li_user/:id', li_wrap(li_adminUserController.li_update));
li_adminRouter.delete('/li_user/:id', li_wrap(li_adminUserController.li_remove));

// 评论管理
li_adminRouter.get('/li_comment', li_wrap(li_adminCommentController.li_list));
li_adminRouter.delete('/li_comment/:id', li_wrap(li_adminCommentController.li_remove));

// 仪表盘统计
li_adminRouter.get('/stat/overview', li_wrap(li_statController.li_overview));

li_router.use('/admin', li_adminRouter);

module.exports = li_router;
