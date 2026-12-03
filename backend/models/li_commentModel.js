/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：评论数据访问层（按视频查询、发布、后台管理）
 */
const { li_query, li_queryOne, li_execute } = require('./li_baseModel');

function li_likeKw(li_kw) {
  return '%' + String(li_kw).replace(/[%_\\]/g, '\\$&') + '%';
}

// 某视频的评论列表（联查用户昵称/头像）
async function li_listByVideo(li_videoId, li_page, li_size) {
  const li_totalRow = await li_queryOne('SELECT COUNT(*) AS li_total FROM li_comment WHERE li_video_id = ?', [li_videoId]);
  const li_list = await li_query(
    `SELECT c.li_id, c.li_video_id, c.li_user_id, c.li_content,
            DATE_FORMAT(c.li_created_at, '%Y-%m-%d %H:%i:%s') AS li_created_at,
            u.li_nickname AS li_nickname, u.li_avatar AS li_avatar
     FROM li_comment c
     LEFT JOIN li_user u ON u.li_id = c.li_user_id
     WHERE c.li_video_id = ?
     ORDER BY c.li_created_at DESC, c.li_id DESC
     LIMIT ? OFFSET ?`,
    [li_videoId, li_size, (li_page - 1) * li_size]
  );

  return { total: Number(li_totalRow ? li_totalRow.li_total : 0), list: li_list };
}

// 发布评论
async function li_create(li_videoId, li_userId, li_content) {
  const li_result = await li_execute(
    'INSERT INTO li_comment (li_video_id, li_user_id, li_content) VALUES (?, ?, ?)',
    [li_videoId, li_userId, li_content]
  );
  return li_result.insertId;
}

// 查询单条评论（含用户昵称/头像），用于发布后回显
async function li_findById(li_id) {
  return li_queryOne(
    `SELECT c.li_id, c.li_video_id, c.li_user_id, c.li_content,
            DATE_FORMAT(c.li_created_at, '%Y-%m-%d %H:%i:%s') AS li_created_at,
            u.li_nickname AS li_nickname, u.li_avatar AS li_avatar
     FROM li_comment c
     LEFT JOIN li_user u ON u.li_id = c.li_user_id
     WHERE c.li_id = ?`,
    [li_id]
  );
}

// 后台评论列表：内容 / 用户昵称 / 视频标题模糊搜索
async function li_adminList({ li_kw, li_page, li_size }) {
  const li_where = [];
  const li_params = [];
  if (li_kw) {
    const li_like = li_likeKw(li_kw);
    li_where.push('(c.li_content LIKE ? OR u.li_nickname LIKE ? OR v.li_title LIKE ?)');
    li_params.push(li_like, li_like, li_like);
  }
  const li_whereSql = li_where.length ? 'WHERE ' + li_where.join(' AND ') : '';

  const li_totalRow = await li_queryOne(
    `SELECT COUNT(*) AS li_total
     FROM li_comment c
     LEFT JOIN li_user u ON u.li_id = c.li_user_id
     LEFT JOIN li_video v ON v.li_id = c.li_video_id
     ${li_whereSql}`,
    li_params
  );

  const li_list = await li_query(
    `SELECT c.li_id, c.li_video_id, c.li_user_id, c.li_content,
            DATE_FORMAT(c.li_created_at, '%Y-%m-%d %H:%i:%s') AS li_created_at,
            u.li_nickname AS li_nickname, v.li_title AS li_video_title
     FROM li_comment c
     LEFT JOIN li_user u ON u.li_id = c.li_user_id
     LEFT JOIN li_video v ON v.li_id = c.li_video_id
     ${li_whereSql}
     ORDER BY c.li_id DESC
     LIMIT ? OFFSET ?`,
    [...li_params, li_size, (li_page - 1) * li_size]
  );

  return { total: Number(li_totalRow ? li_totalRow.li_total : 0), list: li_list };
}

async function li_remove(li_id) {
  const li_result = await li_execute('DELETE FROM li_comment WHERE li_id = ?', [li_id]);
  return li_result.affectedRows;
}

module.exports = { li_listByVideo, li_create, li_findById, li_adminList, li_remove };
