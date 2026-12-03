/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：用户数据访问层（注册、登录查询、后台 CRUD），对外字段不包含密码
 */
const { li_query, li_queryOne, li_execute } = require('./li_baseModel');

const LI_PUBLIC_FIELDS = `li_id, li_username, li_nickname, li_avatar, li_email, li_role,
  DATE_FORMAT(li_created_at, '%Y-%m-%d %H:%i:%s') AS li_created_at`;

function li_likeKw(li_kw) {
  return '%' + String(li_kw).replace(/[%_\\]/g, '\\$&') + '%';
}

// 登录用：包含密码哈希
async function li_findByUsername(li_username) {
  return li_queryOne('SELECT * FROM li_user WHERE li_username = ?', [li_username]);
}

// 对外信息：不包含密码
async function li_findById(li_id) {
  return li_queryOne(`SELECT ${LI_PUBLIC_FIELDS} FROM li_user WHERE li_id = ?`, [li_id]);
}

async function li_create(li_data) {
  const li_result = await li_execute(
    `INSERT INTO li_user (li_username, li_password, li_nickname, li_avatar, li_email, li_role)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [li_data.li_username, li_data.li_password, li_data.li_nickname, li_data.li_avatar, li_data.li_email, li_data.li_role]
  );
  return li_result.insertId;
}

async function li_update(li_id, li_data) {
  const li_sets = [];
  const li_params = [];
  ['li_username', 'li_password', 'li_nickname', 'li_avatar', 'li_email', 'li_role'].forEach((li_field) => {
    if (li_data[li_field] !== undefined && li_data[li_field] !== '') {
      li_sets.push(`${li_field} = ?`);
      li_params.push(li_data[li_field]);
    }
  });
  if (!li_sets.length) return 0;

  li_params.push(li_id);
  const li_result = await li_execute(`UPDATE li_user SET ${li_sets.join(', ')} WHERE li_id = ?`, li_params);
  return li_result.affectedRows;
}

async function li_remove(li_id) {
  const li_result = await li_execute('DELETE FROM li_user WHERE li_id = ?', [li_id]);
  return li_result.affectedRows;
}

// 后台用户列表：用户名 / 昵称 / 邮箱模糊搜索 + 分页
async function li_adminList({ li_kw, li_page, li_size }) {
  const li_where = [];
  const li_params = [];
  if (li_kw) {
    const li_like = li_likeKw(li_kw);
    li_where.push('(li_username LIKE ? OR li_nickname LIKE ? OR li_email LIKE ?)');
    li_params.push(li_like, li_like, li_like);
  }
  const li_whereSql = li_where.length ? 'WHERE ' + li_where.join(' AND ') : '';

  const li_totalRow = await li_queryOne(`SELECT COUNT(*) AS li_total FROM li_user ${li_whereSql}`, li_params);
  const li_list = await li_query(
    `SELECT ${LI_PUBLIC_FIELDS} FROM li_user ${li_whereSql}
     ORDER BY li_id DESC
     LIMIT ? OFFSET ?`,
    [...li_params, li_size, (li_page - 1) * li_size]
  );

  return { total: Number(li_totalRow ? li_totalRow.li_total : 0), list: li_list };
}

module.exports = { li_findByUsername, li_findById, li_create, li_update, li_remove, li_adminList };
