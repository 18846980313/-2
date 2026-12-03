/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：图形验证码（SVG），内存 Map 存储 captchaId → { code, expire }，5 分钟有效、一次性
 */
const crypto = require('crypto');

const LI_CAPTCHA_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const LI_CAPTCHA_TTL = 5 * 60 * 1000;
const li_captchaStore = new Map();

function li_randomInt(li_min, li_max) {
  return Math.floor(Math.random() * (li_max - li_min + 1)) + li_min;
}

// 按过期时间清理，避免内存持续增长
function li_cleanExpired() {
  const li_now = Date.now();
  for (const [li_key, li_item] of li_captchaStore) {
    if (li_item.expire <= li_now) li_captchaStore.delete(li_key);
  }
}

function li_buildSvg(li_code) {
  const li_width = 120;
  const li_height = 40;
  const li_colors = ['#00aeec', '#fb7299', '#f5a623', '#7bc96f', '#9b59b6'];
  let li_texts = '';

  for (let li_i = 0; li_i < li_code.length; li_i += 1) {
    const li_x = 14 + li_i * 26;
    const li_y = li_randomInt(25, 31);
    const li_rotate = li_randomInt(-22, 22);
    const li_color = li_colors[li_randomInt(0, li_colors.length - 1)];
    const li_fontSize = li_randomInt(22, 27);
    li_texts += `<text x="${li_x}" y="${li_y}" fill="${li_color}" font-size="${li_fontSize}" font-family="Consolas,monospace" font-weight="bold" transform="rotate(${li_rotate} ${li_x} ${li_y})">${li_code[li_i]}</text>`;
  }

  let li_lines = '';
  for (let li_i = 0; li_i < 3; li_i += 1) {
    li_lines += `<line x1="${li_randomInt(0, li_width)}" y1="${li_randomInt(0, li_height)}" x2="${li_randomInt(0, li_width)}" y2="${li_randomInt(0, li_height)}" stroke="${li_colors[li_randomInt(0, li_colors.length - 1)]}" stroke-width="1" opacity="0.45"/>`;
  }

  let li_dots = '';
  for (let li_i = 0; li_i < 28; li_i += 1) {
    li_dots += `<circle cx="${li_randomInt(2, li_width - 2)}" cy="${li_randomInt(2, li_height - 2)}" r="${li_randomInt(1, 2)}" fill="${li_colors[li_randomInt(0, li_colors.length - 1)]}" opacity="0.5"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${li_width}" height="${li_height}" viewBox="0 0 ${li_width} ${li_height}"><rect width="100%" height="100%" fill="#f4f5f7" rx="6"/>${li_lines}${li_dots}${li_texts}</svg>`;
}

// 生成验证码：返回 { captchaId, svg, expire }
function li_createCaptcha() {
  li_cleanExpired();

  let li_code = '';
  for (let li_i = 0; li_i < 4; li_i += 1) {
    li_code += LI_CAPTCHA_CHARS[li_randomInt(0, LI_CAPTCHA_CHARS.length - 1)];
  }

  const li_captchaId = crypto.randomBytes(12).toString('hex');
  const li_expire = Date.now() + LI_CAPTCHA_TTL;
  li_captchaStore.set(li_captchaId, { code: li_code, expire: li_expire });

  // 仅打印验证码内容，便于接口自测；不涉及密码等敏感信息
  console.log('[li_captcha] 已生成验证码：', li_captchaId, li_code);

  return { captchaId: li_captchaId, svg: li_buildSvg(li_code), expire: Math.floor(li_expire / 1000) };
}

// 校验验证码（一次性，校验后立即失效）
function li_verifyCaptcha(li_captchaId, li_inputCode) {
  const li_item = li_captchaStore.get(String(li_captchaId || ''));
  if (!li_item) return { ok: false, msg: '验证码已失效，请刷新' };

  li_captchaStore.delete(String(li_captchaId));

  if (li_item.expire <= Date.now()) return { ok: false, msg: '验证码已过期，请刷新' };
  if (String(li_inputCode || '').trim().toUpperCase() !== li_item.code) {
    return { ok: false, msg: '验证码错误' };
  }
  return { ok: true };
}

module.exports = { li_createCaptcha, li_verifyCaptcha };
