/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台仪表盘统计接口控制器
 */
const li_statModel = require('../models/li_statModel');
const { li_ok } = require('../utils/li_response');

// GET /api/admin/stat/overview
async function li_overview(req, res) {
  const li_data = await li_statModel.li_overview();
  return li_ok(res, li_data, '获取统计数据成功');
}

module.exports = { li_overview };
