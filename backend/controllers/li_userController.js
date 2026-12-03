/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：用户接口控制器（验证码、登录、注册、当前用户信息）
 */
const bcrypt = require('bcryptjs');
const li_userModel = require('../models/li_userModel');
const { li_createCaptcha, li_verifyCaptcha } = require('../utils/li_captcha');
const { li_signToken } = require('../utils/li_jwt');
const { li_ok, li_fail, li_badRequest } = require('../utils/li_response');

const LI_DEFAULT_AVATAR = 'images/avatars/a1.jpg';
const LI_USERNAME_REG = /^[A-Za-z0-9_]{3,20}$/;
const LI_EMAIL_REG = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

// GET /api/li_user/captcha
function li_captcha(req, res) {
  const li_captchaData = li_createCaptcha();
  return li_ok(res, li_captchaData, '获取验证码成功');
}

// POST /api/li_user/login { username, password, captchaId, captchaCode }
async function li_login(req, res) {
  const li_body = req.body || {};
  const li_username = String(li_body.username || '').trim();
  const li_password = li_body.password === undefined ? '' : String(li_body.password);
  const li_captchaId = String(li_body.captchaId || '').trim();
  const li_captchaCode = String(li_body.captchaCode || '').trim();

  if (!li_username || !li_password) return li_badRequest(res, '请输入用户名和密码');
  if (!li_captchaId || !li_captchaCode) return li_badRequest(res, '请输入图形验证码');

  // 验证码一次性校验（5 分钟内有效）
  const li_check = li_verifyCaptcha(li_captchaId, li_captchaCode);
  if (!li_check.ok) return li_badRequest(res, li_check.msg);

  const li_user = await li_userModel.li_findByUsername(li_username);
  if (!li_user) return li_fail(res, '用户名或密码错误');

  const li_matched = await bcrypt.compare(li_password, li_user.li_password);
  if (!li_matched) return li_fail(res, '用户名或密码错误');

  const li_token = li_signToken({ li_id: li_user.li_id, li_role: li_user.li_role });
  console.log('[li_user] 登录成功：li_id=', li_user.li_id, 'role=', li_user.li_role);

  return li_ok(res, {
    token: li_token,
    user: {
      li_id: li_user.li_id,
      li_username: li_user.li_username,
      li_nickname: li_user.li_nickname,
      li_avatar: li_user.li_avatar,
      li_role: li_user.li_role
    }
  }, '登录成功');
}

// POST /api/li_user/register { username, password, email, nickname }
async function li_register(req, res) {
  const li_body = req.body || {};
  const li_username = String(li_body.username || '').trim();
  const li_password = li_body.password === undefined ? '' : String(li_body.password);
  const li_email = String(li_body.email || '').trim();
  const li_nickname = String(li_body.nickname || '').trim() || li_username;

  if (!LI_USERNAME_REG.test(li_username)) {
    return li_badRequest(res, '用户名需为 3-20 位字母、数字或下划线');
  }
  if (li_password.length < 6) return li_badRequest(res, '密码长度不能少于 6 位');
  if (li_password.length > 30) return li_badRequest(res, '密码长度不能超过 30 位');
  if (li_email && !LI_EMAIL_REG.test(li_email)) return li_badRequest(res, '邮箱格式不正确');
  if (li_nickname.length > 20) return li_badRequest(res, '昵称不能超过 20 个字符');

  const li_exists = await li_userModel.li_findByUsername(li_username);
  if (li_exists) return li_fail(res, '用户名已存在，请更换', 1, 400);

  const li_hash = await bcrypt.hash(li_password, 10);

  try {
    const li_id = await li_userModel.li_create({
      li_username,
      li_password: li_hash,
      li_nickname,
      li_avatar: LI_DEFAULT_AVATAR,
      li_email,
      li_role: 'user'
    });

    console.log('[li_user] 注册成功：li_id=', li_id, 'username=', li_username);
    return li_ok(res, {
      li_id,
      li_username,
      li_nickname,
      li_avatar: LI_DEFAULT_AVATAR,
      li_role: 'user'
    }, '注册成功');
  } catch (li_err) {
    if (li_err.code === 'ER_DUP_ENTRY') return li_fail(res, '用户名已存在，请更换', 1, 400);
    throw li_err;
  }
}

// GET /api/li_user/info（需 token）
async function li_info(req, res) {
  const li_user = await li_userModel.li_findById(req.li_user.li_id);
  if (!li_user) return li_fail(res, '用户不存在', 1, 404);
  return li_ok(res, li_user, '获取当前用户信息成功');
}

module.exports = { li_captcha, li_login, li_register, li_info };
