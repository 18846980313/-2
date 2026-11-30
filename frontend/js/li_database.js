/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试页脚本，调用后端 /api/li_db/test 接口
 */
(function () {
  const li_API_URL = 'http://localhost:1029/api/li_db/test';

  const li_form = document.getElementById('li_dbForm');
  const li_userInput = document.getElementById('li_userInput');
  const li_passwordInput = document.getElementById('li_passwordInput');
  const li_submitBtn = document.getElementById('li_submitBtn');
  const li_resetBtn = document.getElementById('li_resetBtn');
  const li_result = document.getElementById('li_result');

  /** 渲染提示状态 */
  function li_showResult(li_type, li_html) {
    li_result.className = 'li_result li_result--' + li_type;
    li_result.innerHTML = li_html;
  }

  /** 渲染成功提示 */
  function li_showSuccess(li_data) {
    li_showResult(
      'success',
      '<strong>✔ 数据库连接成功</strong><br>' +
        '主机：<code>' + li_data.host + '</code><br>' +
        '数据库：<code>' + li_data.database + '</code><br>' +
        '版本：<code>MySQL ' + li_data.version + '</code><br>' +
        '现有数据表数量：<code>' + li_data.tableCount + '</code>'
    );
  }

  /** 提交测试 */
  async function li_handleSubmit(li_event) {
    li_event.preventDefault();

    const li_user = li_userInput.value.trim();
    const li_password = li_passwordInput.value;

    if (!li_user) {
      li_showResult('error', '请填写数据库用户名');
      li_userInput.focus();
      return;
    }
    if (!li_password) {
      li_showResult('error', '请填写数据库密码');
      li_passwordInput.focus();
      return;
    }

    li_submitBtn.disabled = true;
    li_showResult('loading', '正在连接数据库，请稍候...');

    try {
      const li_resp = await fetch(li_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: li_user, password: li_password })
      });
      const li_res = await li_resp.json();
      console.log('数据库连接测试返回：', li_res);

      if (li_res.code === 0) {
        li_showSuccess(li_res.data);
      } else {
        console.error('数据库连接失败：', li_res.msg);
        li_showResult('error', '<strong>✘ ' + li_res.msg + '</strong>');
      }
    } catch (li_err) {
      console.error('请求后端接口失败：', li_err);
      li_showResult(
        'error',
        '<strong>✘ 无法访问后端接口</strong><br>请确认已双击根目录的 li_run_backend.bat 启动服务（端口 1029）'
      );
    } finally {
      li_submitBtn.disabled = false;
    }
  }

  li_form.addEventListener('submit', li_handleSubmit);

  li_resetBtn.addEventListener('click', function () {
    li_showResult('idle', '请输入用户名和密码后点击「连接数据库」');
  });

  console.log('数据库连接测试页加载完成：bilibili 模仿站 | 23001011029 李佳');
})();
