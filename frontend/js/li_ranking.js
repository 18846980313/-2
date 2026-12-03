/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：热门排行页脚本（播放量 Top10、分区切换、排名徽章与详情跳转）
 */
(function () {
  const li_API_RANKING = '/api/li_video/ranking';
  const li_API_CATEGORY = '/api/li_category/list';
  const li_LIMIT = 10;

  const li_categoryTabs = document.getElementById('li_categoryTabs');
  const li_rankList = document.getElementById('li_rankList');
  const li_rankSummary = document.getElementById('li_rankSummary');
  const li_toast = document.getElementById('li_toast');

  let li_currentCategory = 0;
  let li_toastTimer = 0;

  /** 顶部提示 */
  function li_showToast(li_msg) {
    li_toast.textContent = li_msg;
    li_toast.classList.add('li_toast--show');
    window.clearTimeout(li_toastTimer);
    li_toastTimer = window.setTimeout(function () {
      li_toast.classList.remove('li_toast--show');
    }, 2600);
  }

  /** HTML 转义 */
  function li_escape(li_str) {
    return String(li_str === undefined || li_str === null ? '' : li_str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** 数字友好展示 */
  function li_formatCount(li_num) {
    const li_n = Number(li_num) || 0;
    if (li_n >= 100000000) return (li_n / 100000000).toFixed(1).replace(/\.0$/, '') + ' 亿';
    if (li_n >= 10000) return (li_n / 10000).toFixed(1).replace(/\.0$/, '') + ' 万';
    return String(li_n);
  }

  /** 加载分区标签 */
  async function li_loadCategories() {
    try {
      const li_resp = await fetch(li_API_CATEGORY, { method: 'GET' });
      const li_res = await li_resp.json();
      console.log('分区列表接口返回：', li_res);
      if (li_res.code !== 0 || !li_res.data) throw new Error(li_res.msg || '获取分区失败');

      const li_html = ['<div class="li_tab li_tab--active" data-id="0" role="tab" tabindex="0">全部</div>'];
      (li_res.data.list || []).forEach(function (li_category) {
        li_html.push(
          '<div class="li_tab" data-id="' + li_category.li_id + '" role="tab" tabindex="0">' +
          li_escape(li_category.li_icon || '') + ' ' + li_escape(li_category.li_name) +
          '</div>'
        );
      });
      li_categoryTabs.innerHTML = li_html.join('');
    } catch (li_err) {
      console.error('加载分区失败：', li_err);
      li_showToast('分区加载失败，仅展示全部排行');
    }
  }

  /** 加载排行榜 */
  async function li_loadRanking() {
    li_rankList.innerHTML = '<div class="li_empty"><span class="li_loading"></span><p>正在加载排行榜…</p></div>';
    li_rankSummary.textContent = '加载中…';

    let li_url = li_API_RANKING + '?limit=' + li_LIMIT;
    if (li_currentCategory > 0) li_url += '&category_id=' + li_currentCategory;

    try {
      const li_resp = await fetch(li_url, { method: 'GET' });
      const li_res = await li_resp.json();
      console.log('排行接口返回：', li_res);
      if (li_res.code !== 0 || !li_res.data) throw new Error(li_res.msg || '获取排行失败');

      const li_list = li_res.data.list || [];
      li_rankSummary.textContent = '共 ' + li_list.length + ' 条 · 播放量 Top' + li_LIMIT;

      if (!li_list.length) {
        li_rankList.innerHTML = '<div class="li_empty"><span class="iconfont icon-shoucang"></span><p>该分区暂无排行数据</p></div>';
        return;
      }

      li_rankList.innerHTML = li_list.map(function (li_video, li_index) {
        const li_rank = li_index + 1;
        const li_topClass = li_rank <= 3 ? ' li_rank-no--top' : '';
        return '<a class="li_rank-item li_fade-in" href="./detail.html?id=' + li_video.li_id + '">' +
          '<span class="li_rank-no' + li_topClass + '">' + li_rank + '</span>' +
          '<img src="' + li_escape(li_video.li_cover) + '" alt="' + li_escape(li_video.li_title) + '">' +
          '<div>' +
          '<h4>' + li_escape(li_video.li_title) + '</h4>' +
          '<p>' + li_escape(li_video.li_author_name || '未知 UP 主') +
          ' · ' + li_escape(li_video.li_category_name || '综合') +
          ' · ' + li_formatCount(li_video.li_views) + ' 播放' +
          ' · ' + li_formatCount(li_video.li_danmaku) + ' 弹幕' +
          ' · 时长 ' + li_escape(li_video.li_duration || '--:--') + '</p>' +
          '</div>' +
          '</a>';
      }).join('');
    } catch (li_err) {
      console.error('加载排行失败：', li_err);
      li_rankSummary.textContent = '加载失败';
      li_rankList.innerHTML = '<div class="li_empty"><span class="iconfont icon-fanhui"></span><p>排行榜加载失败</p><small>' +
        li_escape(li_err.message || '请确认后端服务已启动') + '</small></div>';
      li_showToast('排行榜加载失败');
    }
  }

  /** 切换分区 */
  function li_handleCategoryClick(li_event) {
    const li_tab = li_event.target.closest('[data-id]');
    if (!li_tab) return;
    const li_id = parseInt(li_tab.getAttribute('data-id'), 10) || 0;
    if (li_id === li_currentCategory) return;

    li_currentCategory = li_id;
    li_categoryTabs.querySelectorAll('[data-id]').forEach(function (li_item) {
      li_item.classList.toggle('li_tab--active', li_item === li_tab);
    });
    li_loadRanking();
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

  li_categoryTabs.addEventListener('click', li_handleCategoryClick);
  li_categoryTabs.addEventListener('keydown', function (li_event) {
    if (li_event.key !== 'Enter' && li_event.key !== ' ') return;
    const li_tab = li_event.target.closest('[data-id]');
    if (!li_tab) return;
    li_event.preventDefault();
    li_handleCategoryClick(li_event);
  });

  window.addEventListener('scroll', function () {
    const li_topbar = document.getElementById('li_topbar');
    if (!li_topbar) return;
    li_topbar.classList.toggle('li_topbar--stuck', window.scrollY > 10);
  });

  li_updateNavUser();
  li_loadCategories();
  li_loadRanking();
  console.log('排行页加载完成：23001011029 李佳');
})();
