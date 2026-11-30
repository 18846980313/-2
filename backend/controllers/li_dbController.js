/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试控制器，使用页面输入的用户名/密码尝试连接 MySQL
 */
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function li_testDatabase(req, res) {
  const li_user = (req.body && req.body.user ? String(req.body.user) : '').trim();
  const li_password = req.body && req.body.password !== undefined ? String(req.body.password) : '';

  if (!li_user) {
    console.warn('[li_db] 用户名不能为空');
    return res.json({ code: 1, msg: '请填写数据库用户名', data: null });
  }

  const li_host = process.env.DB_HOST || 'localhost';
  const li_port = Number(process.env.DB_PORT) || 3306;
  const li_dbName = process.env.DB_NAME || 'li_bilibili';
  let li_conn = null;

  try {
    li_conn = await mysql.createConnection({
      host: li_host,
      port: li_port,
      user: li_user,
      password: li_password,
      database: li_dbName,
      connectTimeout: 5000,
      charset: 'utf8mb4'
    });

    const [li_rows] = await li_conn.query(
      'SELECT VERSION() AS li_version, DATABASE() AS li_database'
    );
    const [li_tables] = await li_conn.query('SHOW TABLES');

    const li_data = {
      host: `${li_host}:${li_port}`,
      database: li_rows[0].li_database,
      version: li_rows[0].li_version,
      tableCount: li_tables.length
    };

    console.log('[li_db] 数据库连接成功：', li_user, li_data);
    res.json({ code: 0, msg: '数据库连接成功', data: li_data });
  } catch (li_err) {
    console.error('[li_db] 数据库连接失败：', li_err.code, li_err.message);
    res.json({
      code: 1,
      msg: `数据库连接失败：${li_err.code ? li_err.code + ' - ' : ''}${li_err.message}`,
      data: null
    });
  } finally {
    if (li_conn) {
      await li_conn.end().catch((li_e) => console.error('[li_db] 关闭连接出错：', li_e.message));
    }
  }
}

module.exports = { li_testDatabase };
