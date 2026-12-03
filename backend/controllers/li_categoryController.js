/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：前台分区接口控制器
 */
const li_categoryModel = require('../models/li_categoryModel');
const { li_ok } = require('../utils/li_response');

// GET /api/li_category/list
async function li_list(req, res) {
  const li_list = await li_categoryModel.li_listWithCount();
  return li_ok(res, { list: li_list, total: li_list.length }, '获取分区列表成功');
}

module.exports = { li_list };
