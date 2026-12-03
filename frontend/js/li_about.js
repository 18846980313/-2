/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：关于页脚本（发布地址、页头登录态、滚动吸顶）
 */
(function () {
  const li_REPO_URL = 'https://github.com/18846980313/-2.git';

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

  /** 发布地址以文本展示，避免页面出现外部链接 */
  function li_renderRepo() {
    const li_repoEl = document.getElementById('li_repoUrl');
    if (li_repoEl) li_repoEl.textContent = li_REPO_URL;
  }

  window.addEventListener('scroll', function () {
    const li_topbar = document.getElementById('li_topbar');
    if (!li_topbar) return;
    li_topbar.classList.toggle('li_topbar--stuck', window.scrollY > 10);
  });

  li_updateNavUser();
  li_renderRepo();
  console.log('关于页加载完成：bilibili 的模仿与制作 | 23001011029 李佳');
})();
