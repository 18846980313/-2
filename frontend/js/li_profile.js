/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：个人中心脚本（用户信息、收藏/历史统计、Tab 切换、取消收藏、清空历史、退出登录）
 */
(function () {
  const li_API_INFO = '/api/li_user/info';
  const li_API_LIST = '/api/li_video/list';
  const li_LOGIN_URL = './login.html?redirect=profile.html';

  const li_avatarEl = document.getElementById('li_avatar');
  const li_nicknameEl = document.getElementById('li_nickname');
  const li_metaEl = document.getElementById('li_meta');
  const li_roleLine = document.getElementById('li_roleLine');
  const li_profileError = document.getElementById('li_profileError');
  const li_favCountEl = document.getElementById('li_favCount');
  const li_historyCountEl = document.getElementById('li_historyCount');
  const li_likeCountEl = document.getElementById('li_likeCount');
  const li_favList = document.getElementById('li_favList');
  const li_historyList = document.getElementById('li_historyList');
  const li_accountBox = document.getElementById('li_accountBox');
  const li_toast = document.getElementById('li_toast');

  let li_userInfo = null;
  let li_videoMap = {};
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

  /** HTML 转义，避免本地数据注入 */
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

  /** 时间戳或字符串统一格式化展示 */
  function li_formatTime(li_value) {
    if (!li_value) return '刚刚';
    const li_num = Number(li_value);
    if (li_num && String(li_value).length >= 10) {
      const li_date = new Date(li_num);
      if (!isNaN(li_date.getTime())) {
        const li_pad = function (li_n) { return li_n < 10 ? '0' + li_n : String(li_n); };
        return li_date.getFullYear() + '-' + li_pad(li_date.getMonth() + 1) + '-' + li_pad(li_date.getDate()) +
          ' ' + li_pad(li_date.getHours()) + ':' + li_pad(li_date.getMinutes());
      }
    }
    return String(li_value);
  }

  function li_isTrue(li_value) {
    return li_value === 'true' || li_value === '1' || li_value === 'yes';
  }

  /** 统计 localStorage 中值为 true 的键数量 */
  function li_countBoolKeys(li_prefix) {
    let li_count = 0;
    for (let li_i = 0; li_i < localStorage.length; li_i += 1) {
      const li_key = localStorage.key(li_i);
      if (li_key && li_key.indexOf(li_prefix) === 0 && li_isTrue(localStorage.getItem(li_key))) {
        li_count += 1;
      }
    }
    return li_count;
  }

  /** 读取收藏视频 id 列表 */
  function li_getFavoriteIds() {
    const li_ids = [];
    for (let li_i = 0; li_i < localStorage.length; li_i += 1) {
      const li_key = localStorage.key(li_i);
      if (!li_key || li_key.indexOf('li_fav_') !== 0) continue;
      if (!li_isTrue(localStorage.getItem(li_key))) continue;
      const li_id = parseInt(li_key.slice('li_fav_'.length), 10);
      if (li_id > 0) li_ids.push(li_id);
    }
    return li_ids;
  }

  /** 读取观看历史并规范化 */
  function li_getHistory() {
    let li_raw = [];
    try {
      li_raw = JSON.parse(localStorage.getItem('li_history') || '[]');
    } catch (li_err) {
      console.error('解析观看历史失败：', li_err);
      return [];
    }
    if (!Array.isArray(li_raw)) return [];

    const li_seen = {};
    const li_list = [];
    li_raw.forEach(function (li_item) {
      if (!li_item) return;
      const li_id = parseInt(li_item.id !== undefined ? li_item.id : li_item.li_id, 10);
      if (!li_id || li_seen[li_id]) return;
      li_seen[li_id] = true;
      li_list.push({
        id: li_id,
        title: li_item.title || li_item.li_title || ('视频 #' + li_id),
        cover: li_item.cover || li_item.li_cover || 'images/covers/c1.jpg',
        views: li_item.views !== undefined ? li_item.views : li_item.li_views,
        duration: li_item.duration || li_item.li_duration || '',
        time: li_item.time || li_item.li_time || ''
      });
    });
    return li_list;
  }

  /** 空状态模板 */
  function li_emptyHtml(li_icon, li_title, li_tip, li_link) {
    return '<div class="li_empty">' +
      '<span class="iconfont ' + li_icon + '"></span>' +
      '<p>' + li_escape(li_title) + '</p>' +
      '<small>' + li_escape(li_tip) + '</small>' +
      (li_link ? '<a class="li_btn li_btn--sm" href="' + li_link + '">去逛逛</a>' : '') +
      '</div>';
  }

  /** 获取当前用户信息 */
  async function li_fetchUserInfo(li_token) {
    const li_resp = await fetch(li_API_INFO, {
      method: 'GET',
      headers: { Authorization: 'Bearer ' + li_token }
    });
    const li_res = await li_resp.json();
    console.log('用户信息接口返回：', li_res);

    if (li_res.code === 401 || li_resp.status === 401) {
      localStorage.removeItem('li_token');
      localStorage.removeItem('li_user');
      console.error('登录已失效，跳转登录页');
      window.location.replace(li_LOGIN_URL);
      return null;
    }
    if (li_res.code !== 0 || !li_res.data) {
      throw new Error(li_res.msg || '获取用户信息失败');
    }
    return li_res.data;
  }

  /** 获取视频列表，构建 id → 视频 映射 */
  async function li_fetchVideos() {
    try {
      const li_resp = await fetch(li_API_LIST + '?page=1&size=50', { method: 'GET' });
      const li_res = await li_resp.json();
      console.log('视频列表接口返回：', li_res);
      if (li_res.code !== 0 || !li_res.data) throw new Error(li_res.msg || '获取视频列表失败');
      (li_res.data.list || []).forEach(function (li_video) {
        li_videoMap[li_video.li_id] = {
          id: li_video.li_id,
          title: li_video.li_title,
          cover: li_video.li_cover,
          views: li_video.li_views,
          duration: li_video.li_duration
        };
      });
    } catch (li_err) {
      console.error('获取视频列表失败，将仅使用观看历史数据：', li_err);
    }
  }

  /** 渲染用户基本信息 */
  function li_renderUserInfo() {
    if (!li_userInfo) return;
    const li_avatar = li_userInfo.li_avatar || 'images/avatars/a1.jpg';
    const li_roleText = li_userInfo.li_role === 'admin' ? '管理员' : '普通用户';
    const li_created = li_userInfo.li_created_at || '未知';

    li_avatarEl.src = li_avatar;
    li_avatarEl.alt = (li_userInfo.li_nickname || '用户') + ' 的头像';
    li_nicknameEl.textContent = li_userInfo.li_nickname || li_userInfo.li_username || '用户';
    li_metaEl.textContent = '@' + (li_userInfo.li_username || '-') + ' · 注册于 ' + li_created;
    li_roleLine.innerHTML = '<span class="li_tag">' + li_escape(li_roleText) + '</span>';

    li_accountBox.innerHTML =
      '<h3>账号信息</h3>' +
      '<p>用户名：' + li_escape(li_userInfo.li_username) + '</p>' +
      '<p>昵称：' + li_escape(li_userInfo.li_nickname) + '</p>' +
      '<p>邮箱：' + li_escape(li_userInfo.li_email || '未填写') + '</p>' +
      '<p>角色：' + li_escape(li_roleText) + '</p>' +
      '<p>注册时间：' + li_escape(li_created) + '</p>' +
      '<p>用户 ID：' + li_escape(li_userInfo.li_id) + '</p>';
  }

  /** 渲染统计卡 */
  function li_renderStats() {
    li_favCountEl.textContent = String(li_getFavoriteIds().length);
    li_historyCountEl.textContent = String(li_getHistory().length);
    li_likeCountEl.textContent = String(li_countBoolKeys('li_like_'));
  }

  /** 渲染收藏列表 */
  function li_renderFavorites() {
    const li_ids = li_getFavoriteIds();
    if (!li_ids.length) {
      li_favList.innerHTML = li_emptyHtml('icon-shoucang', '还没有收藏任何视频', '在视频详情页点击收藏后，会出现在这里', './list.html');
      return;
    }

    const li_historyMap = {};
    li_getHistory().forEach(function (li_item) {
      li_historyMap[li_item.id] = li_item;
    });

    const li_cards = li_ids.map(function (li_id) {
      const li_video = li_videoMap[li_id] || li_historyMap[li_id] || {};
      const li_title = li_video.title || ('视频 #' + li_id);
      const li_cover = li_video.cover || 'images/covers/c1.jpg';
      const li_duration = li_video.duration || '--:--';
      const li_views = li_video.views === undefined ? '播放量未知' : li_formatCount(li_video.views) + ' 播放';
      const li_url = './detail.html?id=' + li_id;

      return '<div class="li_video-card li_fade-in">' +
        '<a class="li_video-cover" href="' + li_url + '">' +
        '<img src="' + li_escape(li_cover) + '" alt="' + li_escape(li_title) + '">' +
        '<span class="li_video-duration">' + li_escape(li_duration) + '</span>' +
        '</a>' +
        '<div class="li_video-body">' +
        '<a class="li_video-title" href="' + li_url + '">' + li_escape(li_title) + '</a>' +
        '<div class="li_video-meta">' +
        '<span class="li_video-stat"><span class="iconfont icon-dianzan_kuai"></span>' + li_escape(li_views) + '</span>' +
        '<button class="li_btn li_btn--ghost li_btn--sm" type="button" data-fav-id="' + li_id + '">取消收藏</button>' +
        '</div>' +
        '</div>' +
        '</div>';
    });

    li_favList.innerHTML = '<div class="li_grid">' + li_cards.join('') + '</div>';
  }

  /** 渲染观看历史 */
  function li_renderHistory() {
    const li_history = li_getHistory();
    if (!li_history.length) {
      li_historyList.innerHTML = li_emptyHtml('icon-shouye', '暂无观看历史', '浏览视频详情页后会自动记录在这里', './index.html');
      return;
    }

    const li_rows = li_history.map(function (li_item) {
      const li_url = './detail.html?id=' + li_item.id;
      const li_views = li_item.views === undefined ? '播放量未知' : li_formatCount(li_item.views) + ' 播放';
      const li_time = li_formatTime(li_item.time);
      const li_duration = li_item.duration || '--:--';

      return '<a class="li_history-item" href="' + li_url + '">' +
        '<img src="' + li_escape(li_item.cover) + '" alt="' + li_escape(li_item.title) + '">' +
        '<div>' +
        '<h4>' + li_escape(li_item.title) + '</h4>' +
        '<p>' + li_escape(li_views) + ' · 时长 ' + li_escape(li_duration) + ' · 观看于 ' + li_escape(li_time) + '</p>' +
        '</div>' +
        '</a>';
    });

    li_historyList.innerHTML = li_rows.join('');
  }

  /** 切换 Tab */
  function li_switchTab(li_name) {
    const li_tabs = document.querySelectorAll('#li_tabs .li_tab');
    li_tabs.forEach(function (li_tab) {
      li_tab.classList.toggle('li_tab--active', li_tab.getAttribute('data-tab') === li_name);
    });

    const li_panels = document.querySelectorAll('[data-panel]');
    li_panels.forEach(function (li_panel) {
      li_panel.hidden = li_panel.getAttribute('data-panel') !== li_name;
    });
  }

  /** 退出登录 */
  function li_logout() {
    localStorage.removeItem('li_token');
    localStorage.removeItem('li_user');
    console.log('已退出登录，返回首页');
    window.location.href = './index.html';
  }

  /** 绑定交互事件 */
  function li_bindEvents() {
    const li_tabs = document.getElementById('li_tabs');

    li_tabs.addEventListener('click', function (li_event) {
      const li_tab = li_event.target.closest('[data-tab]');
      if (!li_tab) return;
      li_switchTab(li_tab.getAttribute('data-tab'));
    });

    li_tabs.addEventListener('keydown', function (li_event) {
      if (li_event.key !== 'Enter' && li_event.key !== ' ') return;
      const li_tab = li_event.target.closest('[data-tab]');
      if (!li_tab) return;
      li_event.preventDefault();
      li_switchTab(li_tab.getAttribute('data-tab'));
    });

    li_favList.addEventListener('click', function (li_event) {
      const li_btn = li_event.target.closest('[data-fav-id]');
      if (!li_btn) return;
      li_event.preventDefault();
      const li_id = li_btn.getAttribute('data-fav-id');
      localStorage.removeItem('li_fav_' + li_id);
      console.log('取消收藏成功：video_id=', li_id);
      li_showToast('已取消收藏');
      li_renderStats();
      li_renderFavorites();
    });

    document.getElementById('li_clearHistoryBtn').addEventListener('click', function () {
      if (!window.confirm('确定要清空全部观看历史吗？')) return;
      localStorage.removeItem('li_history');
      console.log('观看历史已清空');
      li_showToast('观看历史已清空');
      li_renderStats();
      li_renderHistory();
    });

    document.getElementById('li_logoutBtn').addEventListener('click', li_logout);
    document.getElementById('li_logoutBtn2').addEventListener('click', li_logout);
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

  /** 初始化 */
  async function li_init() {
    const li_token = localStorage.getItem('li_token');
    if (!li_token) {
      console.log('未登录，跳转登录页');
      window.location.replace(li_LOGIN_URL);
      return;
    }

    li_updateNavUser();

    try {
      li_userInfo = await li_fetchUserInfo(li_token);
    } catch (li_err) {
      console.error('获取用户信息失败：', li_err);
      li_profileError.textContent = li_err.message || '获取用户信息失败，请重新登录';
      return;
    }
    if (!li_userInfo) return;

    li_renderUserInfo();
    li_renderStats();

    await li_fetchVideos();
    li_renderFavorites();
    li_renderHistory();
    li_bindEvents();

    console.log('个人中心加载完成：', li_userInfo.li_username);
  }

  window.addEventListener('scroll', function () {
    const li_topbar = document.getElementById('li_topbar');
    if (!li_topbar) return;
    li_topbar.classList.toggle('li_topbar--stuck', window.scrollY > 10);
  });

  li_init();
})();
