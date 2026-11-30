/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：健康检查控制器，用于验证服务是否正常启动
 */
function li_ping(req, res) {
  const li_data = {
    server: 'bilibili 模仿站后端',
    time: new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })
  };
  console.log('[li_ping] 收到健康检查请求：', li_data);
  res.json({ code: 0, msg: '服务运行正常', data: li_data });
}

module.exports = { li_ping };
