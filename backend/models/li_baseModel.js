/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：模型层通用查询与分页工具（统一 li_ 前缀）
 */
const li_pool = require('../config/li_db');

// 查询多行
async function li_query(li_sql, li_params = []) {
  const [li_rows] = await li_pool.query(li_sql, li_params);
  return li_rows;
}

// 查询单行
async function li_queryOne(li_sql, li_params = []) {
  const li_rows = await li_query(li_sql, li_params);
  return li_rows.length ? li_rows[0] : null;
}

// 执行写操作（INSERT / UPDATE / DELETE）
async function li_execute(li_sql, li_params = []) {
  const [li_result] = await li_pool.query(li_sql, li_params);
  return li_result;
}

// 解析分页参数，size 限制在 1 ~ 50
function li_pageParams(li_queryObj = {}, li_defaultSize = 10, li_maxSize = 50) {
  const li_page = Math.max(1, parseInt(li_queryObj.page, 10) || 1);
  let li_size = parseInt(li_queryObj.size, 10) || li_defaultSize;
  li_size = Math.min(Math.max(li_size, 1), li_maxSize);
  return { li_page, li_size, li_offset: (li_page - 1) * li_size };
}

// 取正整数（用于 id、外键等参数）
function li_toPositiveInt(li_value) {
  const li_num = parseInt(li_value, 10);
  return Number.isInteger(li_num) && li_num > 0 ? li_num : 0;
}

module.exports = { li_query, li_queryOne, li_execute, li_pageParams, li_toPositiveInt };
