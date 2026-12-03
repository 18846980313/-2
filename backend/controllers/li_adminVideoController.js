/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台视频管理接口（列表 + 搜索 + 分页、新增、修改、删除）
 */
const li_videoModel = require('../models/li_videoModel');
const li_categoryModel = require('../models/li_categoryModel');
const li_userModel = require('../models/li_userModel');
const { li_pageParams, li_toPositiveInt } = require('../models/li_baseModel');
const { li_ok, li_fail, li_badRequest } = require('../utils/li_response');

function li_toNonNegativeInt(li_value, li_default = 0) {
  const li_num = parseInt(li_value, 10);
  return Number.isInteger(li_num) && li_num >= 0 ? li_num : li_default;
}

// GET /api/admin/li_video/list?kw=&page=1&size=10
async function li_list(req, res) {
  const { li_page, li_size } = li_pageParams(req.query, 10);
  const li_kw = String(req.query.kw || '').trim();

  const li_data = await li_videoModel.li_adminList({ li_kw, li_page, li_size });
  return li_ok(res, { total: li_data.total, list: li_data.list, page: li_page, size: li_size, kw: li_kw }, '获取视频列表成功');
}

// POST /api/admin/li_video
async function li_create(req, res) {
  const li_body = req.body || {};
  const li_title = String(li_body.li_title || '').trim();
  const li_categoryId = li_toPositiveInt(li_body.li_category_id);
  const li_authorId = li_toPositiveInt(li_body.li_author_id) || req.li_user.li_id;

  if (!li_title) return li_badRequest(res, '视频标题不能为空');
  if (!li_categoryId) return li_badRequest(res, '请选择视频分区');

  const li_category = await li_categoryModel.li_findById(li_categoryId);
  if (!li_category) return li_badRequest(res, '所选分区不存在');

  const li_author = await li_userModel.li_findById(li_authorId);
  if (!li_author) return li_badRequest(res, '所选作者不存在');

  const li_id = await li_videoModel.li_create({
    li_title,
    li_cover: String(li_body.li_cover || '').trim(),
    li_desc: String(li_body.li_desc || '').trim(),
    li_category_id: li_categoryId,
    li_author_id: li_authorId,
    li_views: li_toNonNegativeInt(li_body.li_views, 0),
    li_likes: li_toNonNegativeInt(li_body.li_likes, 0),
    li_danmaku: li_toNonNegativeInt(li_body.li_danmaku, 0),
    li_duration: String(li_body.li_duration || '').trim(),
    li_tags: String(li_body.li_tags || '').trim()
  });

  console.log('[admin_video] 新增视频：li_id=', li_id, 'title=', li_title);
  return li_ok(res, { li_id }, '新增视频成功');
}

// PUT /api/admin/li_video/:id
async function li_update(req, res) {
  const li_id = li_toPositiveInt(req.params.id);
  if (!li_id) return li_badRequest(res, '视频 ID 不合法');

  const li_exist = await li_videoModel.li_detailById(li_id);
  if (!li_exist) return li_fail(res, '视频不存在', 1, 404);

  const li_body = req.body || {};
  const li_data = {};

  if (li_body.li_title !== undefined) {
    const li_title = String(li_body.li_title).trim();
    if (!li_title) return li_badRequest(res, '视频标题不能为空');
    li_data.li_title = li_title;
  }
  if (li_body.li_category_id !== undefined) {
    const li_categoryId = li_toPositiveInt(li_body.li_category_id);
    if (!li_categoryId) return li_badRequest(res, '视频分区不合法');
    const li_category = await li_categoryModel.li_findById(li_categoryId);
    if (!li_category) return li_badRequest(res, '所选分区不存在');
    li_data.li_category_id = li_categoryId;
  }
  if (li_body.li_author_id !== undefined) {
    const li_authorId = li_toPositiveInt(li_body.li_author_id);
    if (!li_authorId) return li_badRequest(res, '作者 ID 不合法');
    const li_author = await li_userModel.li_findById(li_authorId);
    if (!li_author) return li_badRequest(res, '所选作者不存在');
    li_data.li_author_id = li_authorId;
  }
  if (li_body.li_views !== undefined) li_data.li_views = li_toNonNegativeInt(li_body.li_views, 0);
  if (li_body.li_likes !== undefined) li_data.li_likes = li_toNonNegativeInt(li_body.li_likes, 0);
  if (li_body.li_danmaku !== undefined) li_data.li_danmaku = li_toNonNegativeInt(li_body.li_danmaku, 0);
  ['li_cover', 'li_desc', 'li_duration', 'li_tags'].forEach((li_field) => {
    if (li_body[li_field] !== undefined) li_data[li_field] = String(li_body[li_field]).trim();
  });

  const li_affected = await li_videoModel.li_update(li_id, li_data);
  if (!li_affected) return li_badRequest(res, '没有需要修改的字段');

  console.log('[admin_video] 修改视频：li_id=', li_id);
  return li_ok(res, { li_id, affected: li_affected }, '修改视频成功');
}

// DELETE /api/admin/li_video/:id
async function li_remove(req, res) {
  const li_id = li_toPositiveInt(req.params.id);
  if (!li_id) return li_badRequest(res, '视频 ID 不合法');

  const li_exist = await li_videoModel.li_detailById(li_id);
  if (!li_exist) return li_fail(res, '视频不存在', 1, 404);

  const li_affected = await li_videoModel.li_remove(li_id);
  console.log('[admin_video] 删除视频：li_id=', li_id);
  return li_ok(res, { li_id, affected: li_affected }, '删除视频成功');
}

module.exports = { li_list, li_create, li_update, li_remove };
