/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：JWT 鉴权中间件（前台登录校验 / 后台管理员校验）
 */
const { li_verifyToken } = require('../utils/li_jwt');
const { li_unauthorized } = require('../utils/li_response');
const li_userModel = require('../models/li_userModel');

// 依次从 Authorization: Bearer、x-token、query.token、body.token 中取 token
function li_getToken(req) {
  const li_auth = req.headers.authorization || '';
  if (li_auth.startsWith('Bearer ')) return li_auth.slice(7).trim();
  if (req.headers['x-token']) return String(req.headers['x-token']).trim();
  if (req.query && req.query.token) return String(req.query.token).trim();
  if (req.body && req.body.token) return String(req.body.token).trim();
  return '';
}

// 必须登录：校验 token 并把当前用户挂到 req.li_user
async function li_authRequired(req, res, next) {
  const li_token = li_getToken(req);
  if (!li_token) return li_unauthorized(res);

  try {
    const li_payload = li_verifyToken(li_token);
    const li_user = await li_userModel.li_findById(li_payload.li_id);
    if (!li_user) return li_unauthorized(res, '用户不存在或已被删除');

    req.li_user = li_user;
    return next();
  } catch (li_err) {
    const li_msg = li_err.name === 'TokenExpiredError' ? '登录已过期，请重新登录' : '登录凭证无效，请重新登录';
    return li_unauthorized(res, li_msg);
  }
}

// 必须是管理员：先校验登录，再校验角色
function li_authAdmin(req, res, next) {
  return li_authRequired(req, res, () => {
    if (!req.li_user || req.li_user.li_role !== 'admin') {
      return li_unauthorized(res, '需要管理员权限');
    }
    return next();
  });
}

// 可选登录：有 token 则解析，无 token 也放行
async function li_authOptional(req, res, next) {
  const li_token = li_getToken(req);
  if (!li_token) return next();
  try {
    const li_payload = li_verifyToken(li_token);
    req.li_user = await li_userModel.li_findById(li_payload.li_id);
  } catch (li_err) {
    req.li_user = null;
  }
  return next();
}

module.exports = { li_authRequired, li_authAdmin, li_authOptional };
