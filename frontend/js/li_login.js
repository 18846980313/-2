/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：登录页脚本（图形验证码、表单校验、登录接口、localStorage 登录态与跳转）
 */
(function () {
  const li_API_CAPTCHA = '/api/li_user/captcha';
  const li_API_LOGIN = '/api/li_user/login';
  const li_REMEMBER_KEY = 'li_remember_username';

  const li_form = document.getElementById('li_loginForm');
  const li_usernameInput = document.getElementById('li_username');
  const li_passwordInput = document.getElementById('li_password');
  const li_captchaInput = document.getElementById('li_captchaCode');
  const li_captchaBox = document.getElementById('li_captchaBox');
  const li_rememberInput = document.getElementById('li_remember');
  const li_submitBtn = document.getElementById('li_submitBtn');
  const li_toast = document.getElementById('li_toast');
  const li_formError = document.getElementById('li_formError');
  const li_errBox = {
    username: document.getElementById('li_usernameErr'),
    password: document.getElementById('li_passwordErr'),
    captcha: document.getElementById('li_captchaErr')
  };

  let li_captchaId = '';
  let li_toastTimer = 0;
  let li_submitting = false;

  /** 顶部提示 */
  function li_showToast(li_msg) {
    li_toast.textContent = li_msg;
    li_toast.classList.add('li_toast--show');
    window.clearTimeout(li_toastTimer);
    li_toastTimer = window.setTimeout(function () {
      li_toast.classList.remove('li_toast--show');
    }, 2600);
  }

  /** 清空全部错误提示 */
  function li_clearErrors() {
    Object.keys(li_errBox).forEach(function (li_key) {
      li_errBox[li_key].textContent = '';
    });
    li_formError.textContent = '';
  }

  /** 获取并渲染图形验证码 */
  async function li_loadCaptcha() {
    li_captchaId = '';
    li_captchaBox.innerHTML = '<span class="li_loading"></span>';
    try {
      const li_resp = await fetch(li_API_CAPTCHA, { method: 'GET' });
      const li_res = await li_resp.json();
      console.log('获取验证码接口返回：', li_res);
      if (li_res.code !== 0 || !li_res.data) throw new Error(li_res.msg || '获取验证码失败');

      li_captchaId = li_res.data.captchaId;
      li_captchaBox.innerHTML = li_res.data.svg;
      const li_svg = li_captchaBox.querySelector('svg');
      if (li_svg) {
        li_svg.setAttribute('width', '100%');
        li_svg.setAttribute('height', '100%');
      }
    } catch (li_err) {
      console.error('获取验证码失败：', li_err);
      li_captchaBox.textContent = '加载失败，点击重试';
      li_showToast('验证码加载失败，请点击验证码刷新');
    }
  }

  /** 前端表单校验 */
  function li_validate() {
    li_clearErrors();
    const li_username = li_usernameInput.value.trim();
    const li_password = li_passwordInput.value;
    const li_captchaCode = li_captchaInput.value.trim();
    let li_firstInvalid = null;

    if (!/^[A-Za-z0-9_]{3,20}$/.test(li_username)) {
      li_errBox.username.textContent = '用户名需为 3-20 位字母、数字或下划线';
      li_firstInvalid = li_firstInvalid || li_usernameInput;
    }
    if (li_password.length < 6) {
      li_errBox.password.textContent = '密码长度不能少于 6 位';
      li_firstInvalid = li_firstInvalid || li_passwordInput;
    }
    if (!/^[A-Za-z0-9]{4}$/.test(li_captchaCode)) {
      li_errBox.captcha.textContent = '请输入 4 位图形验证码';
      li_firstInvalid = li_firstInvalid || li_captchaInput;
    }
    if (li_firstInvalid) li_firstInvalid.focus();
    return !li_firstInvalid;
  }

  /** 登录成功后的跳转地址（仅允许站内 .html 页面） */
  function li_getRedirect() {
    const li_params = new URLSearchParams(window.location.search);
    const li_target = li_params.get('redirect') || 'index.html';
    if (/^[A-Za-z0-9_-]+\.html(\?[A-Za-z0-9_=&%.-]*)?$/.test(li_target)) {
      return './' + li_target;
    }
    return './index.html';
  }

  /** 提交登录 */
  async function li_handleSubmit(li_event) {
    li_event.preventDefault();
    if (li_submitting) return;
    if (!li_validate()) {
      li_showToast('请检查表单填写是否完整');
      return;
    }
    if (!li_captchaId) {
      li_formError.textContent = '验证码尚未加载，请点击验证码刷新后重试';
      li_showToast('验证码尚未加载');
      li_loadCaptcha();
      return;
    }

    const li_username = li_usernameInput.value.trim();
    const li_password = li_passwordInput.value;
    const li_captchaCode = li_captchaInput.value.trim().toUpperCase();

    li_submitting = true;
    li_submitBtn.disabled = true;
    li_submitBtn.textContent = '登录中…';

    try {
      const li_resp = await fetch(li_API_LOGIN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: li_username,
          password: li_password,
          captchaId: li_captchaId,
          captchaCode: li_captchaCode
        })
      });
      const li_res = await li_resp.json();
      console.log('登录接口返回：', li_res);

      if (li_res.code !== 0 || !li_res.data) {
        const li_msg = li_res.msg || '登录失败，请重试';
        li_formError.textContent = li_msg;
        li_showToast(li_msg);
        console.error('登录失败：', li_msg);
        li_captchaInput.value = '';
        li_loadCaptcha();
        return;
      }

      const li_token = li_res.data.token;
      const li_user = li_res.data.user || {};
      localStorage.setItem('li_token', li_token);
      localStorage.setItem('li_user', JSON.stringify(li_user));
      if (li_rememberInput.checked) {
        localStorage.setItem(li_REMEMBER_KEY, li_username);
      } else {
        localStorage.removeItem(li_REMEMBER_KEY);
      }

      console.log('登录成功，当前用户：', li_user);
      li_showToast('登录成功，正在跳转…');
      window.setTimeout(function () {
        window.location.href = li_getRedirect();
      }, 500);
    } catch (li_err) {
      console.error('登录请求失败：', li_err);
      const li_msg = '无法连接后端接口，请确认服务已在端口 1029 启动';
      li_formError.textContent = li_msg;
      li_showToast(li_msg);
      li_captchaInput.value = '';
      li_loadCaptcha();
    } finally {
      li_submitting = false;
      li_submitBtn.disabled = false;
      li_submitBtn.textContent = '登录';
    }
  }

  /** 回填“记住我”的账号 */
  function li_fillRemembered() {
    const li_saved = localStorage.getItem(li_REMEMBER_KEY);
    if (li_saved) {
      li_usernameInput.value = li_saved;
      li_rememberInput.checked = true;
    }
  }

  /** 页头登录态展示 */
  function li_updateNavUser() {
    const li_nav = document.getElementById('li_navUser');
    if (!li_nav) return;
    let li_user = null;
    try {
      li_user = JSON.parse(localStorage.getItem('li_user') || 'null');
    } catch (li_err) {
      console.error('解析本地登录用户失败：', li_err);
    }
    if (localStorage.getItem('li_token') && li_user) {
      li_nav.textContent = li_user.li_nickname || li_user.li_username || '个人中心';
      li_nav.href = './profile.html';
    }
  }

  li_form.addEventListener('submit', li_handleSubmit);
  li_captchaBox.addEventListener('click', li_loadCaptcha);
  li_usernameInput.addEventListener('input', function () {
    li_errBox.username.textContent = '';
    li_formError.textContent = '';
  });
  li_passwordInput.addEventListener('input', function () {
    li_errBox.password.textContent = '';
    li_formError.textContent = '';
  });
  li_captchaInput.addEventListener('input', function () {
    li_errBox.captcha.textContent = '';
    li_formError.textContent = '';
  });

  window.addEventListener('scroll', function () {
    const li_topbar = document.getElementById('li_topbar');
    if (!li_topbar) return;
    li_topbar.classList.toggle('li_topbar--stuck', window.scrollY > 10);
  });

  li_fillRemembered();
  li_updateNavUser();
  li_loadCaptcha();
  console.log('登录页加载完成：23001011029 李佳');
})();
