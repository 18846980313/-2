/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：JWT 签发与校验，密钥仅从 backend/.env 的 JWT_SECRET 读取
 */
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// 未配置时使用进程内随机密钥（仅兜底，重启后旧 token 失效），密钥不会输出到日志
const li_jwtSecret = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
if (!process.env.JWT_SECRET) {
  console.warn('[li_jwt] 警告：.env 未配置 JWT_SECRET，已使用临时随机密钥');
}

const LI_JWT_EXPIRES = '7d';

function li_signToken(li_payload) {
  return jwt.sign(li_payload, li_jwtSecret, { expiresIn: LI_JWT_EXPIRES });
}

function li_verifyToken(li_token) {
  return jwt.verify(li_token, li_jwtSecret);
}

module.exports = { li_signToken, li_verifyToken, LI_JWT_EXPIRES };
