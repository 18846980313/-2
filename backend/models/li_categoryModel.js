/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：分区数据访问层（列表、含视频数、后台 CRUD）
 */
const { li_query, li_queryOne, li_execute } = require('./li_baseModel');

const LI_FIELDS = 'li_id, li_name, li_slug, li_icon, li_sort';

function li_likeKw(li_kw) {
  return '%' + String(li_kw).replace(/[%_\\]/g, '\\$&') + '%';
}

// 全部分区（后台支持 kw 搜索）
async function li_list(li_kw) {
  if (li_kw) {
    const li_like = li_likeKw(li_kw);
    return li_query(
      `SELECT ${LI_FIELDS} FROM li_category
       WHERE li_name LIKE ? OR li_slug LIKE ?
       ORDER BY li_sort ASC, li_id ASC`,
      [li_like, li_like]
    );
  }
  return li_query(`SELECT ${LI_FIELDS} FROM li_category ORDER BY li_sort ASC, li_id ASC`);
}

// 分区列表 + 每个分区的视频数
async function li_listWithCount() {
  return li_query(
    `SELECT c.li_id, c.li_name, c.li_slug, c.li_icon, c.li_sort,
            COUNT(v.li_id) AS li_video_count
     FROM li_category c
     LEFT JOIN li_video v ON v.li_category_id = c.li_id
     GROUP BY c.li_id, c.li_name, c.li_slug, c.li_icon, c.li_sort
     ORDER BY c.li_sort ASC, c.li_id ASC`
  );
}

async function li_findById(li_id) {
  return li_queryOne(`SELECT ${LI_FIELDS} FROM li_category WHERE li_id = ?`, [li_id]);
}

async function li_findBySlug(li_slug) {
  return li_queryOne(`SELECT ${LI_FIELDS} FROM li_category WHERE li_slug = ?`, [li_slug]);
}

async function li_create(li_data) {
  const li_result = await li_execute(
    'INSERT INTO li_category (li_name, li_slug, li_icon, li_sort) VALUES (?, ?, ?, ?)',
    [li_data.li_name, li_data.li_slug, li_data.li_icon, li_data.li_sort]
  );
  return li_result.insertId;
}

async function li_update(li_id, li_data) {
  const li_sets = [];
  const li_params = [];
  ['li_name', 'li_slug', 'li_icon', 'li_sort'].forEach((li_field) => {
    if (li_data[li_field] !== undefined) {
      li_sets.push(`${li_field} = ?`);
      li_params.push(li_data[li_field]);
    }
  });
  if (!li_sets.length) return 0;

  li_params.push(li_id);
  const li_result = await li_execute(`UPDATE li_category SET ${li_sets.join(', ')} WHERE li_id = ?`, li_params);
  return li_result.affectedRows;
}

async function li_remove(li_id) {
  const li_result = await li_execute('DELETE FROM li_category WHERE li_id = ?', [li_id]);
  return li_result.affectedRows;
}

module.exports = { li_list, li_listWithCount, li_findById, li_findBySlug, li_create, li_update, li_remove };
