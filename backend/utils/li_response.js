/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：统一响应工具，所有接口统一返回 { code, msg, data }
 */

// 成功响应：code = 0
function li_ok(res, data = null, msg = '操作成功') {
  return res.json({ code: 0, msg, data });
}

// 业务失败（默认 HTTP 200，code 非 0）
function li_fail(res, msg = '操作失败', code = 1, httpStatus = 200) {
  return res.status(httpStatus).json({ code, msg, data: null });
}

// 未登录 / 无权限：HTTP 401 + code 401
function li_unauthorized(res, msg = '未登录或登录已过期') {
  return res.status(401).json({ code: 401, msg, data: null });
}

// 参数错误：HTTP 400 + code 400
function li_badRequest(res, msg = '参数错误') {
  return res.status(400).json({ code: 400, msg, data: null });
}

// 异步控制器包装：统一交给全局错误处理返回 500
const li_wrap = (li_fn) => (req, res, next) => {
  Promise.resolve(li_fn(req, res, next)).catch(next);
};

module.exports = { li_ok, li_fail, li_unauthorized, li_badRequest, li_wrap };
