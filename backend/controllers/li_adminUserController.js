/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台用户管理接口（列表 + 搜索 + 分页、新增、修改、删除；禁止删除自己）
 */
const bcrypt = require('bcryptjs');
const li_userModel = require('../models/li_userModel');
const { li_pageParams, li_toPositiveInt } = require('../models/li_baseModel');
const { li_ok, li_fail, li_badRequest } = require('../utils/li_response');

const LI_USERNAME_REG = /^[A-Za-z0-9_]{3,20}$/;
const LI_EMAIL_REG = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const LI_ROLES = ['admin', 'user'];
const LI_DEFAULT_AVATAR = 'images/avatars/a1.jpg';

// GET /api/admin/li_user?kw=&page=1&size=10
async function li_list(req, res) {
  const { li_page, li_size } = li_pageParams(req.query, 10);
  const li_kw = String(req.query.kw || '').trim();

  const li_data = await li_userModel.li_adminList({ li_kw, li_page, li_size });
  return li_ok(res, { total: li_data.total, list: li_data.list, page: li_page, size: li_size, kw: li_kw }, '获取用户列表成功');
}

// POST /api/admin/li_user
async function li_create(req, res) {
  const li_body = req.body || {};
  const li_username = String(li_body.li_username || '').trim();
  const li_password = li_body.li_password === undefined ? '' : String(li_body.li_password);
  const li_nickname = String(li_body.li_nickname || '').trim() || li_username;
  const li_avatar = String(li_body.li_avatar || '').trim() || LI_DEFAULT_AVATAR;
  const li_email = String(li_body.li_email || '').trim();
  const li_role = String(li_body.li_role || 'user').trim();

  if (!LI_USERNAME_REG.test(li_username)) return li_badRequest(res, '用户名需为 3-20 位字母、数字或下划线');
  if (li_password.length < 6) return li_badRequest(res, '密码长度不能少于 6 位');
  if (li_email && !LI_EMAIL_REG.test(li_email)) return li_badRequest(res, '邮箱格式不正确');
  if (!LI_ROLES.includes(li_role)) return li_badRequest(res, '角色只能是 admin 或 user');

  const li_exists = await li_userModel.li_findByUsername(li_username);
  if (li_exists) return li_fail(res, '用户名已存在，请更换', 1, 400);

  const li_hash = await bcrypt.hash(li_password, 10);
  const li_id = await li_userModel.li_create({
    li_username,
    li_password: li_hash,
    li_nickname,
    li_avatar,
    li_email,
    li_role
  });

  console.log('[admin_user] 新增用户：li_id=', li_id, 'username=', li_username);
  return li_ok(res, { li_id }, '新增用户成功');
}

// PUT /api/admin/li_user/:id
async function li_update(req, res) {
  const li_id = li_toPositiveInt(req.params.id);
  if (!li_id) return li_badRequest(res, '用户 ID 不合法');

  const li_exist = await li_userModel.li_findById(li_id);
  if (!li_exist) return li_fail(res, '用户不存在', 1, 404);

  const li_body = req.body || {};
  const li_data = {};

  if (li_body.li_username !== undefined) {
    const li_username = String(li_body.li_username).trim();
    if (!LI_USERNAME_REG.test(li_username)) return li_badRequest(res, '用户名需为 3-20 位字母、数字或下划线');
    const li_usernameExist = await li_userModel.li_findByUsername(li_username);
    if (li_usernameExist && li_usernameExist.li_id !== li_id) {
      return li_fail(res, '用户名已存在，请更换', 1, 400);
    }
    li_data.li_username = li_username;
  }
  if (li_body.li_password !== undefined && String(li_body.li_password) !== '') {
    const li_password = String(li_body.li_password);
    if (li_password.length < 6) return li_badRequest(res, '密码长度不能少于 6 位');
    li_data.li_password = await bcrypt.hash(li_password, 10);
  }
  if (li_body.li_nickname !== undefined) {
    const li_nickname = String(li_body.li_nickname).trim();
    if (li_nickname.length > 20) return li_badRequest(res, '昵称不能超过 20 个字符');
    li_data.li_nickname = li_nickname;
  }
  if (li_body.li_avatar !== undefined) li_data.li_avatar = String(li_body.li_avatar).trim();
  if (li_body.li_email !== undefined) {
    const li_email = String(li_body.li_email).trim();
    if (li_email && !LI_EMAIL_REG.test(li_email)) return li_badRequest(res, '邮箱格式不正确');
    li_data.li_email = li_email;
  }
  if (li_body.li_role !== undefined) {
    const li_role = String(li_body.li_role).trim();
    if (!LI_ROLES.includes(li_role)) return li_badRequest(res, '角色只能是 admin 或 user');
    li_data.li_role = li_role;
  }

  const li_affected = await li_userModel.li_update(li_id, li_data);
  if (!li_affected) return li_badRequest(res, '没有需要修改的字段');

  console.log('[admin_user] 修改用户：li_id=', li_id);
  return li_ok(res, { li_id, affected: li_affected }, '修改用户成功');
}

// DELETE /api/admin/li_user/:id（禁止删除自己）
async function li_remove(req, res) {
  const li_id = li_toPositiveInt(req.params.id);
  if (!li_id) return li_badRequest(res, '用户 ID 不合法');
  if (li_id === req.li_user.li_id) return li_fail(res, '不能删除当前登录的管理员账号', 1, 400);

  const li_exist = await li_userModel.li_findById(li_id);
  if (!li_exist) return li_fail(res, '用户不存在', 1, 404);

  const li_affected = await li_userModel.li_remove(li_id);
  console.log('[admin_user] 删除用户：li_id=', li_id);
  return li_ok(res, { li_id, affected: li_affected }, '删除用户成功');
}

module.exports = { li_list, li_create, li_update, li_remove };
