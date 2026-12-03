/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：视频数据访问层（列表、详情、搜索、排行、后台 CRUD）
 */
const { li_query, li_queryOne, li_execute } = require('./li_baseModel');

// 列表卡片字段 + 分区名 + 作者昵称
const LI_CARD = `
  v.li_id, v.li_title, v.li_cover, v.li_views, v.li_likes, v.li_danmaku,
  v.li_duration, v.li_tags, DATE_FORMAT(v.li_created_at, '%Y-%m-%d %H:%i:%s') AS li_created_at,
  v.li_category_id, v.li_author_id,
  c.li_name AS li_category_name, u.li_nickname AS li_author_name
`;

const LI_JOIN = `
  FROM li_video v
  LEFT JOIN li_category c ON c.li_id = v.li_category_id
  LEFT JOIN li_user u ON u.li_id = v.li_author_id
`;

// 后台可编辑字段白名单
const LI_EDIT_FIELDS = [
  'li_title', 'li_cover', 'li_desc', 'li_category_id', 'li_author_id',
  'li_views', 'li_likes', 'li_danmaku', 'li_duration', 'li_tags'
];

function li_likeKw(li_kw) {
  return '%' + String(li_kw).replace(/[%_\\]/g, '\\$&') + '%';
}

// 前台列表：分页 + 分区筛选 + 排序（latest / views）
async function li_list({ li_page, li_size, li_categoryId, li_sort }) {
  const li_where = [];
  const li_params = [];
  if (li_categoryId) {
    li_where.push('v.li_category_id = ?');
    li_params.push(li_categoryId);
  }
  const li_whereSql = li_where.length ? 'WHERE ' + li_where.join(' AND ') : '';
  const li_orderSql = li_sort === 'views'
    ? 'ORDER BY v.li_views DESC, v.li_id DESC'
    : 'ORDER BY v.li_created_at DESC, v.li_id DESC';

  const li_totalRow = await li_queryOne(`SELECT COUNT(*) AS li_total ${LI_JOIN} ${li_whereSql}`, li_params);
  const li_list = await li_query(
    `SELECT ${LI_CARD} ${LI_JOIN} ${li_whereSql} ${li_orderSql} LIMIT ? OFFSET ?`,
    [...li_params, li_size, (li_page - 1) * li_size]
  );

  return { total: Number(li_totalRow ? li_totalRow.li_total : 0), list: li_list };
}

// 视频详情（完整字段 + 作者昵称/头像 + 分区名）
async function li_detailById(li_id) {
  return li_queryOne(
    `SELECT v.li_id, v.li_title, v.li_cover, v.li_desc, v.li_category_id, v.li_author_id,
            v.li_views, v.li_likes, v.li_danmaku, v.li_duration, v.li_tags,
            DATE_FORMAT(v.li_created_at, '%Y-%m-%d %H:%i:%s') AS li_created_at,
            c.li_name AS li_category_name, c.li_slug AS li_category_slug,
            u.li_nickname AS li_author_name, u.li_avatar AS li_author_avatar
     ${LI_JOIN}
     WHERE v.li_id = ?`,
    [li_id]
  );
}

// 相关推荐：优先同分区（排除自身），不足 4 条时用其他热门视频补齐
async function li_related(li_categoryId, li_excludeId, li_limit = 6) {
  const li_rows = await li_query(
    `SELECT ${LI_CARD} ${LI_JOIN}
     WHERE v.li_category_id = ? AND v.li_id <> ?
     ORDER BY v.li_views DESC, v.li_id DESC
     LIMIT ?`,
    [li_categoryId, li_excludeId, li_limit]
  );

  if (li_rows.length >= 4) return li_rows.slice(0, li_limit);

  const li_excludeIds = [li_excludeId, ...li_rows.map((li_row) => li_row.li_id)];
  const li_placeholders = li_excludeIds.map(() => '?').join(',');
  const li_fill = await li_query(
    `SELECT ${LI_CARD} ${LI_JOIN}
     WHERE v.li_id NOT IN (${li_placeholders})
     ORDER BY v.li_views DESC, v.li_id DESC
     LIMIT ?`,
    [...li_excludeIds, li_limit - li_rows.length]
  );

  return li_rows.concat(li_fill);
}

// 搜索：标题 / 标签 / 简介 模糊匹配
async function li_search(li_kw, li_page, li_size) {
  const li_like = li_likeKw(li_kw);
  const li_whereSql = 'WHERE (v.li_title LIKE ? OR v.li_tags LIKE ? OR v.li_desc LIKE ?)';
  const li_params = [li_like, li_like, li_like];

  const li_totalRow = await li_queryOne(`SELECT COUNT(*) AS li_total ${LI_JOIN} ${li_whereSql}`, li_params);
  const li_list = await li_query(
    `SELECT ${LI_CARD} ${LI_JOIN} ${li_whereSql}
     ORDER BY v.li_views DESC, v.li_id DESC
     LIMIT ? OFFSET ?`,
    [...li_params, li_size, (li_page - 1) * li_size]
  );

  return { total: Number(li_totalRow ? li_totalRow.li_total : 0), list: li_list };
}

// 播放量排行
async function li_ranking(li_limit, li_categoryId) {
  const li_where = [];
  const li_params = [];
  if (li_categoryId) {
    li_where.push('v.li_category_id = ?');
    li_params.push(li_categoryId);
  }
  const li_whereSql = li_where.length ? 'WHERE ' + li_where.join(' AND ') : '';

  return li_query(
    `SELECT ${LI_CARD} ${LI_JOIN} ${li_whereSql}
     ORDER BY v.li_views DESC, v.li_id DESC
     LIMIT ?`,
    [...li_params, li_limit]
  );
}

// 后台列表：标题模糊搜索 + 分页
async function li_adminList({ li_kw, li_page, li_size }) {
  const li_where = [];
  const li_params = [];
  if (li_kw) {
    li_where.push('(v.li_title LIKE ? OR v.li_tags LIKE ?)');
    const li_like = li_likeKw(li_kw);
    li_params.push(li_like, li_like);
  }
  const li_whereSql = li_where.length ? 'WHERE ' + li_where.join(' AND ') : '';

  const li_totalRow = await li_queryOne(`SELECT COUNT(*) AS li_total ${LI_JOIN} ${li_whereSql}`, li_params);
  const li_list = await li_query(
    `SELECT ${LI_CARD}, v.li_desc ${LI_JOIN} ${li_whereSql}
     ORDER BY v.li_id DESC
     LIMIT ? OFFSET ?`,
    [...li_params, li_size, (li_page - 1) * li_size]
  );

  return { total: Number(li_totalRow ? li_totalRow.li_total : 0), list: li_list };
}

// 新增视频
async function li_create(li_data) {
  const li_result = await li_execute(
    `INSERT INTO li_video
       (li_title, li_cover, li_desc, li_category_id, li_author_id, li_views, li_likes, li_danmaku, li_duration, li_tags)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      li_data.li_title,
      li_data.li_cover,
      li_data.li_desc,
      li_data.li_category_id,
      li_data.li_author_id,
      li_data.li_views,
      li_data.li_likes,
      li_data.li_danmaku,
      li_data.li_duration,
      li_data.li_tags
    ]
  );
  return li_result.insertId;
}

// 修改视频（仅白名单字段）
async function li_update(li_id, li_data) {
  const li_sets = [];
  const li_params = [];
  LI_EDIT_FIELDS.forEach((li_field) => {
    if (li_data[li_field] !== undefined) {
      li_sets.push(`${li_field} = ?`);
      li_params.push(li_data[li_field]);
    }
  });

  if (!li_sets.length) return 0;

  li_params.push(li_id);
  const li_result = await li_execute(`UPDATE li_video SET ${li_sets.join(', ')} WHERE li_id = ?`, li_params);
  return li_result.affectedRows;
}

// 删除视频
async function li_remove(li_id) {
  const li_result = await li_execute('DELETE FROM li_video WHERE li_id = ?', [li_id]);
  return li_result.affectedRows;
}

// 统计某分区下视频数（删除分区前检查）
async function li_countByCategory(li_categoryId) {
  const li_row = await li_queryOne('SELECT COUNT(*) AS li_total FROM li_video WHERE li_category_id = ?', [li_categoryId]);
  return Number(li_row ? li_row.li_total : 0);
}

module.exports = {
  li_list,
  li_detailById,
  li_related,
  li_search,
  li_ranking,
  li_adminList,
  li_create,
  li_update,
  li_remove,
  li_countByCategory
};
