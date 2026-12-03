/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台分区管理接口（列表 + 搜索、新增、修改、删除）
 */
const li_categoryModel = require('../models/li_categoryModel');
const li_videoModel = require('../models/li_videoModel');
const { li_toPositiveInt } = require('../models/li_baseModel');
const { li_ok, li_fail, li_badRequest } = require('../utils/li_response');

const LI_SLUG_REG = /^[a-z0-9-]{1,50}$/;

// GET /api/admin/li_category?kw=
async function li_list(req, res) {
  const li_kw = String(req.query.kw || '').trim();
  const li_list = await li_categoryModel.li_list(li_kw);
  return li_ok(res, { total: li_list.length, list: li_list, kw: li_kw }, '获取分区列表成功');
}

// POST /api/admin/li_category
async function li_create(req, res) {
  const li_body = req.body || {};
  const li_name = String(li_body.li_name || '').trim();
  const li_slug = String(li_body.li_slug || '').trim();
  const li_icon = String(li_body.li_icon || '').trim();
  const li_sort = parseInt(li_body.li_sort, 10) || 0;

  if (!li_name) return li_badRequest(res, '分区名称不能为空');
  if (!LI_SLUG_REG.test(li_slug)) return li_badRequest(res, '分区标识需为 1-50 位小写字母、数字或短横线');

  const li_slugExist = await li_categoryModel.li_findBySlug(li_slug);
  if (li_slugExist) return li_fail(res, '分区标识已存在，请更换', 1, 400);

  const li_id = await li_categoryModel.li_create({ li_name, li_slug, li_icon, li_sort });
  console.log('[admin_category] 新增分区：li_id=', li_id, 'name=', li_name);
  return li_ok(res, { li_id }, '新增分区成功');
}

// PUT /api/admin/li_category/:id
async function li_update(req, res) {
  const li_id = li_toPositiveInt(req.params.id);
  if (!li_id) return li_badRequest(res, '分区 ID 不合法');

  const li_exist = await li_categoryModel.li_findById(li_id);
  if (!li_exist) return li_fail(res, '分区不存在', 1, 404);

  const li_body = req.body || {};
  const li_data = {};

  if (li_body.li_name !== undefined) {
    const li_name = String(li_body.li_name).trim();
    if (!li_name) return li_badRequest(res, '分区名称不能为空');
    li_data.li_name = li_name;
  }
  if (li_body.li_slug !== undefined) {
    const li_slug = String(li_body.li_slug).trim();
    if (!LI_SLUG_REG.test(li_slug)) return li_badRequest(res, '分区标识需为 1-50 位小写字母、数字或短横线');
    const li_slugExist = await li_categoryModel.li_findBySlug(li_slug);
    if (li_slugExist && li_slugExist.li_id !== li_id) return li_fail(res, '分区标识已存在，请更换', 1, 400);
    li_data.li_slug = li_slug;
  }
  if (li_body.li_icon !== undefined) li_data.li_icon = String(li_body.li_icon).trim();
  if (li_body.li_sort !== undefined) li_data.li_sort = parseInt(li_body.li_sort, 10) || 0;

  const li_affected = await li_categoryModel.li_update(li_id, li_data);
  if (!li_affected) return li_badRequest(res, '没有需要修改的字段');

  console.log('[admin_category] 修改分区：li_id=', li_id);
  return li_ok(res, { li_id, affected: li_affected }, '修改分区成功');
}

// DELETE /api/admin/li_category/:id
async function li_remove(req, res) {
  const li_id = li_toPositiveInt(req.params.id);
  if (!li_id) return li_badRequest(res, '分区 ID 不合法');

  const li_exist = await li_categoryModel.li_findById(li_id);
  if (!li_exist) return li_fail(res, '分区不存在', 1, 404);

  const li_videoCount = await li_videoModel.li_countByCategory(li_id);
  if (li_videoCount > 0) {
    return li_fail(res, `该分区下仍有 ${li_videoCount} 个视频，无法删除`, 1, 400);
  }

  try {
    const li_affected = await li_categoryModel.li_remove(li_id);
    console.log('[admin_category] 删除分区：li_id=', li_id);
    return li_ok(res, { li_id, affected: li_affected }, '删除分区成功');
  } catch (li_err) {
    if (li_err.code === 'ER_ROW_IS_REFERENCED_2') {
      return li_fail(res, '该分区仍被视频引用，无法删除', 1, 400);
    }
    throw li_err;
  }
}

module.exports = { li_list, li_create, li_update, li_remove };
