/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台仪表盘统计，全部指标来自真实 SQL 聚合
 */
const { li_query, li_queryOne } = require('./li_baseModel');

// 补零：格式化为 YYYY-MM-DD
function li_formatDate(li_date) {
  const li_y = li_date.getFullYear();
  const li_m = String(li_date.getMonth() + 1).padStart(2, '0');
  const li_d = String(li_date.getDate()).padStart(2, '0');
  return `${li_y}-${li_m}-${li_d}`;
}

// 总览统计
async function li_overview() {
  const [li_videoRow, li_userRow, li_commentRow, li_viewRow, li_categoryStats, li_recentRows] = await Promise.all([
    li_queryOne('SELECT COUNT(*) AS li_total FROM li_video'),
    li_queryOne('SELECT COUNT(*) AS li_total FROM li_user'),
    li_queryOne('SELECT COUNT(*) AS li_total FROM li_comment'),
    li_queryOne('SELECT IFNULL(SUM(li_views), 0) AS li_total FROM li_video'),
    li_query(
      `SELECT c.li_name AS name, COUNT(v.li_id) AS count
       FROM li_category c
       LEFT JOIN li_video v ON v.li_category_id = c.li_id
       GROUP BY c.li_id, c.li_name
       ORDER BY count DESC, c.li_sort ASC`
    ),
    // 近 7 天新增视频数（按发布日期聚合）
    li_query(
      `SELECT DATE_FORMAT(li_created_at, '%Y-%m-%d') AS li_date, COUNT(*) AS li_count
       FROM li_video
       WHERE li_created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
       GROUP BY li_date
       ORDER BY li_date ASC`
    )
  ]);

  // 日期补零（无数据的日期返回 0）
  const li_recentMap = {};
  li_recentRows.forEach((li_row) => {
    li_recentMap[li_row.li_date] = Number(li_row.li_count);
  });

  const li_recent7 = [];
  const li_today = new Date();
  for (let li_i = 6; li_i >= 0; li_i -= 1) {
    const li_day = new Date(li_today.getFullYear(), li_today.getMonth(), li_today.getDate() - li_i);
    const li_key = li_formatDate(li_day);
    li_recent7.push({ date: li_key, count: li_recentMap[li_key] || 0 });
  }

  return {
    totalVideos: Number(li_videoRow ? li_videoRow.li_total : 0),
    totalUsers: Number(li_userRow ? li_userRow.li_total : 0),
    totalComments: Number(li_commentRow ? li_commentRow.li_total : 0),
    totalViews: Number(li_viewRow ? li_viewRow.li_total : 0),
    categoryStats: li_categoryStats.map((li_row) => ({
      name: li_row.name,
      count: Number(li_row.count)
    })),
    recent7: li_recent7
  };
}

module.exports = { li_overview };
