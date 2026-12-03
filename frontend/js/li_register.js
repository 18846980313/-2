/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：注册页脚本（用户名/昵称/邮箱/密码正则校验、注册接口、成功延迟跳转登录页）
 */
(function () {
  const li_API_REGISTER = '/api/li_user/register';
  const li_SUCCESS_DELAY = 1500;

  const li_form = document.getElementById('li_registerForm');
  const li_usernameInput = document.getElementById('li_username');
  const li_nicknameInput = document.getElementById('li_nickname');
  const li_emailInput = document.getElementById('li_email');
  const li_passwordInput = document.getElementById('li_password');
  const li_confirmInput = document.getElementById('li_confirm');
  const li_submitBtn = document.getElementById('li_submitBtn');
  const li_toast = document.getElementById('li_toast');
  const li_formError = document.getElementById('li_formError');
  const li_successBox = document.getElementById('li_successBox');
  const li_errBox = {
    username: document.getElementById('li_usernameErr'),
    nickname: document.getElementById('li_nicknameErr'),
    email: document.getElementById('li_emailErr'),
    password: document.getElementById('li_passwordErr'),
    confirm: document.getElementById('li_confirmErr')
  };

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

  /** 前端表单校验 */
  function li_validate() {
    li_clearErrors();
    const li_username = li_usernameInput.value.trim();
    const li_nickname = li_nicknameInput.value.trim();
    const li_email = li_emailInput.value.trim();
    const li_password = li_passwordInput.value;
    const li_confirm = li_confirmInput.value;
    let li_firstInvalid = null;

    if (!/^[A-Za-z0-9_]{3,20}$/.test(li_username)) {
      li_errBox.username.textContent = '用户名需为 3-20 位字母、数字或下划线';
      li_firstInvalid = li_firstInvalid || li_usernameInput;
    }
    if (li_nickname.length > 20) {
      li_errBox.nickname.textContent = '昵称不能超过 20 个字符';
      li_firstInvalid = li_firstInvalid || li_nicknameInput;
    }
    if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(li_email)) {
      li_errBox.email.textContent = '请输入正确的邮箱地址';
      li_firstInvalid = li_firstInvalid || li_emailInput;
    }
    if (li_password.length < 6) {
      li_errBox.password.textContent = '密码长度不能少于 6 位';
      li_firstInvalid = li_firstInvalid || li_passwordInput;
    } else if (li_password.length > 30) {
      li_errBox.password.textContent = '密码长度不能超过 30 位';
      li_firstInvalid = li_firstInvalid || li_passwordInput;
    }
    if (!li_confirm) {
      li_errBox.confirm.textContent = '请再次输入密码';
      li_firstInvalid = li_firstInvalid || li_confirmInput;
    } else if (li_confirm !== li_password) {
      li_errBox.confirm.textContent = '两次输入的密码不一致';
      li_firstInvalid = li_firstInvalid || li_confirmInput;
    }
    if (li_firstInvalid) li_firstInvalid.focus();
    return !li_firstInvalid;
  }

  /** 提交注册 */
  async function li_handleSubmit(li_event) {
    li_event.preventDefault();
    if (li_submitting) return;
    if (!li_validate()) {
      li_showToast('请检查表单填写是否规范');
      return;
    }

    const li_payload = {
      username: li_usernameInput.value.trim(),
      nickname: li_nicknameInput.value.trim(),
      email: li_emailInput.value.trim(),
      password: li_passwordInput.value
    };

    li_submitting = true;
    li_submitBtn.disabled = true;
    li_submitBtn.textContent = '注册中…';

    try {
      const li_resp = await fetch(li_API_REGISTER, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(li_payload)
      });
      const li_res = await li_resp.json();
      console.log('注册接口返回：', li_res);

      if (li_res.code !== 0) {
        const li_msg = li_res.msg || '注册失败，请稍后重试';
        li_formError.textContent = li_msg;
        li_showToast(li_msg);
        console.error('注册失败：', li_msg);
        if (String(li_msg).indexOf('用户名') !== -1) {
          li_errBox.username.textContent = li_msg;
          li_usernameInput.focus();
        }
        return;
      }

      console.log('注册成功：', li_res.data);
      li_successBox.hidden = false;
      li_successBox.textContent = '注册成功，1.5 秒后自动前往登录页…';
      li_showToast('注册成功');
      li_form.querySelectorAll('input, button').forEach(function (li_el) {
        li_el.disabled = true;
      });
      window.setTimeout(function () {
        window.location.href = './login.html';
      }, li_SUCCESS_DELAY);
    } catch (li_err) {
      console.error('注册请求失败：', li_err);
      const li_msg = '无法连接后端接口，请确认服务已在端口 1029 启动';
      li_formError.textContent = li_msg;
      li_showToast(li_msg);
    } finally {
      li_submitting = false;
      if (!li_successBox.hidden) return;
      li_submitBtn.disabled = false;
      li_submitBtn.textContent = '注册';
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

  Object.keys(li_errBox).forEach(function (li_key) {
    const li_inputMap = {
      username: li_usernameInput,
      nickname: li_nicknameInput,
      email: li_emailInput,
      password: li_passwordInput,
      confirm: li_confirmInput
    };
    li_inputMap[li_key].addEventListener('input', function () {
      li_errBox[li_key].textContent = '';
      li_formError.textContent = '';
    });
  });

  window.addEventListener('scroll', function () {
    const li_topbar = document.getElementById('li_topbar');
    if (!li_topbar) return;
    li_topbar.classList.toggle('li_topbar--stuck', window.scrollY > 10);
  });

  li_updateNavUser();
  console.log('注册页加载完成：23001011029 李佳');
})();
