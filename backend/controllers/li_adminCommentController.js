/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台评论管理接口（列表 + 搜索 + 分页、删除）
 */
const li_commentModel = require('../models/li_commentModel');
const { li_pageParams, li_toPositiveInt } = require('../models/li_baseModel');
const { li_ok, li_fail, li_badRequest } = require('../utils/li_response');

// GET /api/admin/li_comment?kw=&page=1&size=10
async function li_list(req, res) {
  const { li_page, li_size } = li_pageParams(req.query, 10);
  const li_kw = String(req.query.kw || '').trim();

  const li_data = await li_commentModel.li_adminList({ li_kw, li_page, li_size });
  return li_ok(res, { total: li_data.total, list: li_data.list, page: li_page, size: li_size, kw: li_kw }, '获取评论列表成功');
}

// DELETE /api/admin/li_comment/:id
async function li_remove(req, res) {
  const li_id = li_toPositiveInt(req.params.id);
  if (!li_id) return li_badRequest(res, '评论 ID 不合法');

  const li_exist = await li_commentModel.li_findById(li_id);
  if (!li_exist) return li_fail(res, '评论不存在', 1, 404);

  const li_affected = await li_commentModel.li_remove(li_id);
  console.log('[admin_comment] 删除评论：li_id=', li_id);
  return li_ok(res, { li_id, affected: li_affected }, '删除评论成功');
}

module.exports = { li_list, li_remove };
