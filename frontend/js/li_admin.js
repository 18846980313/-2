/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理页逻辑（登录守卫 / 单页 Tab / 仪表盘 / 视频、分区、用户、评论 CRUD）
 *       所有请求统一携带 Authorization: Bearer <li_token>
 */
(function () {
  'use strict';

  const LI_API_BASE = '/api/admin';
  const LI_PAGE_SIZE = 10;
  const LI_COVERS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'];
  const LI_DEFAULT_COVER = 'images/covers/c1.jpg';
  const LI_DEFAULT_AVATAR = 'images/avatars/a1.jpg';
  const LI_MAX_COUNT = 99999999;
  const LI_USERNAME_REG = /^[A-Za-z0-9_]{3,20}$/;
  const LI_EMAIL_REG = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  const LI_SLUG_REG = /^[a-z0-9-]{1,50}$/;
  const LI_DURATION_REG = /^\d{1,3}:[0-5]\d$/;
  const LI_PANEL_TITLES = {
    dashboard: '仪表盘',
    video: '视频管理',
    category: '分区管理',
    user: '用户管理',
    comment: '评论管理'
  };
  const LI_ENTITY_NAMES = { video: '视频', category: '分区', user: '用户' };

  const li_state = {
    token: '',
    admin: null,
    currentPanel: 'dashboard',
    redirecting: false,
    videoCategories: [],
    authors: [],
    video: { page: 1, kw: '', total: 0, list: [] },
    category: { page: 1, kw: '', total: 0, list: [] },
    user: { page: 1, kw: '', total: 0, list: [] },
    comment: { page: 1, kw: '', total: 0, list: [] },
    modal: null
  };

  let li_toastTimer = null;

  // ============ 通用工具 ============
  function li_$(li_id) {
    return document.getElementById(li_id);
  }

  function li_esc(li_value) {
    return String(li_value === null || li_value === undefined ? '' : li_value).replace(/[&<>"']/g, function (li_char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[li_char];
    });
  }

  function li_num(li_value) {
    const li_n = Number(li_value);
    return Number.isFinite(li_n) ? li_n.toLocaleString('zh-CN') : '0';
  }

  function li_isCount(li_value) {
    return Number.isInteger(li_value) && li_value >= 0 && li_value <= LI_MAX_COUNT;
  }

  function li_assetUrl(li_path, li_fallback) {
    if (!li_path) return './' + li_fallback;
    if (/^(https?:)?\/\//.test(li_path) || li_path.indexOf('./') === 0) return li_path;
    return './' + li_path.replace(/^\//, '');
  }

  function li_toast(li_msg, li_type) {
    if (li_type === 'error') console.error('[admin] ' + li_msg);
    else console.log('[admin] ' + li_msg);
    const li_el = li_$('li_toast');
    li_el.textContent = li_msg;
    li_el.classList.add('li_toast--show');
    if (li_toastTimer) clearTimeout(li_toastTimer);
    li_toastTimer = setTimeout(function () {
      li_el.classList.remove('li_toast--show');
    }, 2400);
  }

  function li_readUser() {
    try {
      const li_raw = localStorage.getItem('li_user');
      if (!li_raw) return null;
      const li_user = JSON.parse(li_raw);
      return li_user && typeof li_user === 'object' ? li_user : null;
    } catch (li_err) {
      console.error('[admin] 解析 li_user 失败：', li_err);
      return null;
    }
  }

  function li_toLogin() {
    location.replace('./login.html?redirect=' + encodeURIComponent('admin.html'));
  }

  function li_clearAuth() {
    localStorage.removeItem('li_token');
    localStorage.removeItem('li_user');
  }

  function li_handleUnauthorized() {
    if (li_state.redirecting) return;
    li_state.redirecting = true;
    console.error('[admin] 接口返回 401，清除登录态并跳转登录页');
    li_clearAuth();
    li_toLogin();
  }

  // ============ 请求封装 ============
  async function li_fetch(li_path, li_options) {
    const li_optionsSafe = li_options || {};
    const li_headers = Object.assign({}, li_optionsSafe.headers || {});
    li_headers.Authorization = 'Bearer ' + li_state.token;

    const li_config = { method: li_optionsSafe.method || 'GET', headers: li_headers };
    if (li_optionsSafe.body !== undefined) {
      li_headers['Content-Type'] = 'application/json';
      li_config.body = JSON.stringify(li_optionsSafe.body);
    }

    let li_res;
    try {
      li_res = await fetch(LI_API_BASE + li_path, li_config);
    } catch (li_err) {
      console.error('[admin] 网络请求失败：', li_path, li_err);
      throw new Error('网络请求失败，请确认后端服务已启动');
    }

    if (li_res.status === 401) {
      li_handleUnauthorized();
      throw new Error('登录已过期，请重新登录');
    }

    let li_json = null;
    try {
      li_json = await li_res.json();
    } catch (li_err) {
      console.error('[admin] 响应解析失败：', li_path, li_err);
    }

    console.log('[admin] ' + li_config.method + ' ' + li_path, li_json);
    if (!li_res.ok || !li_json || li_json.code !== 0) {
      const li_msg = (li_json && li_json.msg) || ('请求失败（HTTP ' + li_res.status + '）');
      console.error('[admin] 接口返回失败：', li_path, li_json);
      throw new Error(li_msg);
    }
    return li_json.data;
  }

  // ============ 表格通用 ============
  function li_setLoading(li_tbodyId, li_colspan) {
    li_$(li_tbodyId).innerHTML = '<tr><td colspan="' + li_colspan + '"><span class="li_loading"></span> 加载中…</td></tr>';
  }

  function li_toggleEmpty(li_tableId, li_emptyId, li_hasRows) {
    li_$(li_tableId).hidden = !li_hasRows;
    li_$(li_emptyId).hidden = li_hasRows;
  }

  function li_renderPager(li_pagerId, li_total, li_page, li_size, li_onGo) {
    const li_pager = li_$(li_pagerId);
    const li_totalPages = Math.max(1, Math.ceil(li_total / li_size));
    const li_current = Math.min(Math.max(1, li_page), li_totalPages);
    li_pager.innerHTML = '';

    if (!li_total) {
      const li_emptyInfo = document.createElement('span');
      li_emptyInfo.className = 'li_page-info';
      li_emptyInfo.textContent = '共 0 条';
      li_pager.appendChild(li_emptyInfo);
      return;
    }

    function li_addBtn(li_text, li_target, li_disabled, li_active) {
      const li_btn = document.createElement('button');
      li_btn.type = 'button';
      li_btn.className = 'li_page-btn' + (li_active ? ' is-active' : '');
      li_btn.textContent = li_text;
      li_btn.disabled = !!li_disabled;
      if (!li_disabled && !li_active) {
        li_btn.addEventListener('click', function () {
          li_onGo(li_target);
        });
      }
      li_pager.appendChild(li_btn);
    }

    li_addBtn('上一页', li_current - 1, li_current <= 1, false);

    let li_start = Math.max(1, li_current - 2);
    let li_end = Math.min(li_totalPages, li_start + 4);
    li_start = Math.max(1, li_end - 4);
    for (let li_i = li_start; li_i <= li_end; li_i += 1) {
      li_addBtn(String(li_i), li_i, false, li_i === li_current);
    }

    li_addBtn('下一页', li_current + 1, li_current >= li_totalPages, false);

    const li_info = document.createElement('span');
    li_info.className = 'li_page-info';
    li_info.textContent = '共 ' + li_total + ' 条 · 第 ' + li_current + '/' + li_totalPages + ' 页';
    li_pager.appendChild(li_info);
  }

  function li_bindTable(li_tbodyId, li_handler) {
    li_$(li_tbodyId).addEventListener('click', function (li_e) {
      const li_btn = li_e.target.closest('button[data-action]');
      if (!li_btn) return;
      li_handler(li_btn.getAttribute('data-action'), Number(li_btn.getAttribute('data-id')));
    });
  }

  function li_bindSearch(li_inputId, li_btnId, li_onSearch) {
    const li_input = li_$(li_inputId);
    function li_trigger() {
      li_onSearch(li_input.value.trim());
    }
    li_input.addEventListener('keydown', function (li_e) {
      if (li_e.key === 'Enter') {
        li_e.preventDefault();
        li_trigger();
      }
    });
    li_$(li_btnId).addEventListener('click', li_trigger);
  }

  // ============ 登录态与面板切换 ============
  function li_renderAdminInfo() {
    const li_user = li_state.admin || {};
    li_$('li_adminName').textContent = li_user.li_nickname || li_user.li_username || '管理员';
    li_$('li_adminAvatar').src = li_assetUrl(li_user.li_avatar, LI_DEFAULT_AVATAR);
    console.log('[admin] 当前管理员：', li_user);
  }

  function li_switchPanel(li_panel) {
    const li_target = LI_PANEL_TITLES[li_panel] ? li_panel : 'dashboard';
    li_state.currentPanel = li_target;

    document.querySelectorAll('.li_admin-nav-item[data-panel]').forEach(function (li_item) {
      li_item.classList.toggle('is-active', li_item.getAttribute('data-panel') === li_target);
    });
    document.querySelectorAll('.li_admin-main section[data-panel]').forEach(function (li_section) {
      li_section.hidden = li_section.getAttribute('data-panel') !== li_target;
    });
    li_$('li_panelTitle').textContent = LI_PANEL_TITLES[li_target];

    if (li_target === 'dashboard') li_loadDashboard();
    else if (li_target === 'video') li_loadVideos(li_state.video.page);
    else if (li_target === 'category') li_loadCategories(li_state.category.page);
    else if (li_target === 'user') li_loadUsers(li_state.user.page);
    else if (li_target === 'comment') li_loadComments(li_state.comment.page);
  }

  // ============ 仪表盘 ============
  async function li_loadDashboard() {
    ['li_statVideos', 'li_statUsers', 'li_statComments', 'li_statViews'].forEach(function (li_id) {
      li_$(li_id).textContent = '…';
    });
    try {
      const li_data = await li_fetch('/stat/overview');
      li_$('li_statVideos').textContent = li_num(li_data.totalVideos);
      li_$('li_statUsers').textContent = li_num(li_data.totalUsers);
      li_$('li_statComments').textContent = li_num(li_data.totalComments);
      li_$('li_statViews').textContent = li_num(li_data.totalViews);
      if (window.li_adminChart) window.li_adminChart.li_renderAll(li_data);
    } catch (li_err) {
      ['li_statVideos', 'li_statUsers', 'li_statComments', 'li_statViews'].forEach(function (li_id) {
        li_$(li_id).textContent = '-';
      });
      li_toast(li_err.message, 'error');
    }
  }

  // ============ 视频管理 ============
  async function li_loadVideos(li_page) {
    const li_s = li_state.video;
    if (li_page) li_s.page = li_page;
    li_setLoading('li_videoTbody', 9);
    li_$('li_videoEmpty').hidden = true;
    li_$('li_videoTable').hidden = false;

    try {
      const li_qs = new URLSearchParams({ kw: li_s.kw, page: String(li_s.page), size: String(LI_PAGE_SIZE) });
      const li_data = await li_fetch('/li_video/list?' + li_qs.toString());
      li_s.total = Number(li_data.total) || 0;
      li_s.page = Number(li_data.page) || li_s.page;
      li_s.list = li_data.list || [];
      li_renderVideos(li_s.list);
      li_renderPager('li_videoPager', li_s.total, li_s.page, LI_PAGE_SIZE, li_loadVideos);
    } catch (li_err) {
      li_s.list = [];
      li_s.total = 0;
      li_$('li_videoTbody').innerHTML = '';
      li_toggleEmpty('li_videoTable', 'li_videoEmpty', false);
      li_renderPager('li_videoPager', 0, 1, LI_PAGE_SIZE, li_loadVideos);
      li_toast(li_err.message, 'error');
    }
  }

  function li_renderVideos(li_list) {
    const li_tbody = li_$('li_videoTbody');
    if (!li_list.length) {
      li_tbody.innerHTML = '';
      li_toggleEmpty('li_videoTable', 'li_videoEmpty', false);
      return;
    }
    li_toggleEmpty('li_videoTable', 'li_videoEmpty', true);
    li_tbody.innerHTML = li_list.map(function (li_item) {
      return '<tr>' +
        '<td>' + li_esc(li_item.li_id) + '</td>' +
        '<td><img src="' + li_esc(li_assetUrl(li_item.li_cover, LI_DEFAULT_COVER)) + '" alt="视频封面" width="88" height="50" loading="lazy"></td>' +
        '<td title="' + li_esc(li_item.li_title) + '">' + li_esc(li_item.li_title) + '</td>' +
        '<td>' + li_esc(li_item.li_category_name || '-') + '</td>' +
        '<td>' + li_esc(li_item.li_author_name || '-') + '</td>' +
        '<td>' + li_num(li_item.li_views) + '</td>' +
        '<td>' + li_esc(li_item.li_duration || '-') + '</td>' +
        '<td>' + li_esc(li_item.li_created_at || '-') + '</td>' +
        '<td><div class="li_table-actions">' +
          '<button type="button" class="li_btn li_btn--ghost li_btn--sm" data-action="edit" data-id="' + li_esc(li_item.li_id) + '">编辑</button>' +
          '<button type="button" class="li_btn li_btn--danger li_btn--sm" data-action="delete" data-id="' + li_esc(li_item.li_id) + '">删除</button>' +
        '</div></td>' +
      '</tr>';
    }).join('');
  }

  async function li_videoAction(li_action, li_id) {
    const li_row = li_state.video.list.find(function (li_item) {
      return Number(li_item.li_id) === li_id;
    });
    if (!li_row) return;

    if (li_action === 'edit') {
      try {
        await li_ensureVideoOptions();
        li_openModal('video', 'edit', li_row);
      } catch (li_err) {
        li_toast(li_err.message, 'error');
      }
      return;
    }

    if (li_action === 'delete') {
      if (!window.confirm('确定删除视频「' + li_row.li_title + '」吗？删除后不可恢复。')) return;
      try {
        await li_fetch('/li_video/' + li_id, { method: 'DELETE' });
        li_toast('删除视频成功');
        if (li_state.video.list.length === 1 && li_state.video.page > 1) li_state.video.page -= 1;
        await li_loadVideos();
      } catch (li_err) {
        li_toast(li_err.message, 'error');
      }
    }
  }

  async function li_addVideo() {
    try {
      await li_ensureVideoOptions();
      if (!li_state.videoCategories.length) {
        li_toast('暂无分区，请先到「分区管理」新增分区', 'error');
        return;
      }
      li_openModal('video', 'create', null);
    } catch (li_err) {
      li_toast(li_err.message, 'error');
    }
  }

  async function li_ensureVideoOptions() {
    const li_results = await Promise.all([
      li_fetch('/li_category'),
      li_fetch('/li_user?page=1&size=50')
    ]);
    li_state.videoCategories = (li_results[0] && li_results[0].list) || [];
    li_state.authors = (li_results[1] && li_results[1].list) || [];
  }

  // ============ 分区管理 ============
  async function li_loadCategories(li_page) {
    const li_s = li_state.category;
    if (li_page) li_s.page = li_page;
    li_setLoading('li_categoryTbody', 6);
    li_$('li_categoryEmpty').hidden = true;
    li_$('li_categoryTable').hidden = false;

    try {
      const li_data = await li_fetch('/li_category?kw=' + encodeURIComponent(li_s.kw));
      li_s.list = li_data.list || [];
      li_s.total = li_s.list.length;

      const li_totalPages = Math.max(1, Math.ceil(li_s.total / LI_PAGE_SIZE));
      if (li_s.page > li_totalPages) li_s.page = li_totalPages;
      const li_start = (li_s.page - 1) * LI_PAGE_SIZE;

      li_renderCategories(li_s.list.slice(li_start, li_start + LI_PAGE_SIZE));
      li_renderPager('li_categoryPager', li_s.total, li_s.page, LI_PAGE_SIZE, li_loadCategories);
    } catch (li_err) {
      li_s.list = [];
      li_s.total = 0;
      li_$('li_categoryTbody').innerHTML = '';
      li_toggleEmpty('li_categoryTable', 'li_categoryEmpty', false);
      li_renderPager('li_categoryPager', 0, 1, LI_PAGE_SIZE, li_loadCategories);
      li_toast(li_err.message, 'error');
    }
  }

  function li_renderCategories(li_list) {
    const li_tbody = li_$('li_categoryTbody');
    if (!li_list.length) {
      li_tbody.innerHTML = '';
      li_toggleEmpty('li_categoryTable', 'li_categoryEmpty', false);
      return;
    }
    li_toggleEmpty('li_categoryTable', 'li_categoryEmpty', true);
    li_tbody.innerHTML = li_list.map(function (li_item) {
      return '<tr>' +
        '<td>' + li_esc(li_item.li_id) + '</td>' +
        '<td>' + li_esc(li_item.li_name) + '</td>' +
        '<td>' + li_esc(li_item.li_slug) + '</td>' +
        '<td>' + li_esc(li_item.li_icon || '-') + '</td>' +
        '<td>' + li_esc(li_item.li_sort) + '</td>' +
        '<td><div class="li_table-actions">' +
          '<button type="button" class="li_btn li_btn--ghost li_btn--sm" data-action="edit" data-id="' + li_esc(li_item.li_id) + '">编辑</button>' +
          '<button type="button" class="li_btn li_btn--danger li_btn--sm" data-action="delete" data-id="' + li_esc(li_item.li_id) + '">删除</button>' +
        '</div></td>' +
      '</tr>';
    }).join('');
  }

  async function li_categoryAction(li_action, li_id) {
    const li_row = li_state.category.list.find(function (li_item) {
      return Number(li_item.li_id) === li_id;
    });
    if (!li_row) return;

    if (li_action === 'edit') {
      li_openModal('category', 'edit', li_row);
      return;
    }

    if (li_action === 'delete') {
      if (!window.confirm('确定删除分区「' + li_row.li_name + '」吗？若分区下仍有视频将无法删除。')) return;
      try {
        await li_fetch('/li_category/' + li_id, { method: 'DELETE' });
        li_toast('删除分区成功');
        const li_start = (li_state.category.page - 1) * LI_PAGE_SIZE;
        if (li_state.category.list.length - li_start === 1 && li_state.category.page > 1) {
          li_state.category.page -= 1;
        }
        await li_loadCategories();
      } catch (li_err) {
        li_toast(li_err.message, 'error');
      }
    }
  }

  // ============ 用户管理 ============
  async function li_loadUsers(li_page) {
    const li_s = li_state.user;
    if (li_page) li_s.page = li_page;
    li_setLoading('li_userTbody', 8);
    li_$('li_userEmpty').hidden = true;
    li_$('li_userTable').hidden = false;

    try {
      const li_qs = new URLSearchParams({ kw: li_s.kw, page: String(li_s.page), size: String(LI_PAGE_SIZE) });
      const li_data = await li_fetch('/li_user?' + li_qs.toString());
      li_s.total = Number(li_data.total) || 0;
      li_s.page = Number(li_data.page) || li_s.page;
      li_s.list = li_data.list || [];
      li_renderUsers(li_s.list);
      li_renderPager('li_userPager', li_s.total, li_s.page, LI_PAGE_SIZE, li_loadUsers);
    } catch (li_err) {
      li_s.list = [];
      li_s.total = 0;
      li_$('li_userTbody').innerHTML = '';
      li_toggleEmpty('li_userTable', 'li_userEmpty', false);
      li_renderPager('li_userPager', 0, 1, LI_PAGE_SIZE, li_loadUsers);
      li_toast(li_err.message, 'error');
    }
  }

  function li_renderUsers(li_list) {
    const li_tbody = li_$('li_userTbody');
    if (!li_list.length) {
      li_tbody.innerHTML = '';
      li_toggleEmpty('li_userTable', 'li_userEmpty', false);
      return;
    }
    li_toggleEmpty('li_userTable', 'li_userEmpty', true);
    const li_selfId = Number(li_state.admin && li_state.admin.li_id);
    li_tbody.innerHTML = li_list.map(function (li_item) {
      const li_isSelf = Number(li_item.li_id) === li_selfId;
      const li_roleHtml = li_item.li_role === 'admin'
        ? '<span class="li_badge">管理员</span>'
        : '普通用户';
      const li_deleteBtn = li_isSelf
        ? '<button type="button" class="li_btn li_btn--danger li_btn--sm" data-action="delete" data-id="' + li_esc(li_item.li_id) + '" disabled title="不能删除当前登录账号">删除</button>'
        : '<button type="button" class="li_btn li_btn--danger li_btn--sm" data-action="delete" data-id="' + li_esc(li_item.li_id) + '">删除</button>';

      return '<tr>' +
        '<td>' + li_esc(li_item.li_id) + '</td>' +
        '<td><span class="li_avatar"><img src="' + li_esc(li_assetUrl(li_item.li_avatar, LI_DEFAULT_AVATAR)) + '" alt="用户头像"></span></td>' +
        '<td>' + li_esc(li_item.li_username) + '</td>' +
        '<td>' + li_esc(li_item.li_nickname || '-') + '</td>' +
        '<td>' + li_esc(li_item.li_email || '-') + '</td>' +
        '<td>' + li_roleHtml + '</td>' +
        '<td>' + li_esc(li_item.li_created_at || '-') + '</td>' +
        '<td><div class="li_table-actions">' +
          '<button type="button" class="li_btn li_btn--ghost li_btn--sm" data-action="edit" data-id="' + li_esc(li_item.li_id) + '">编辑</button>' +
          li_deleteBtn +
        '</div></td>' +
      '</tr>';
    }).join('');
  }

  async function li_userAction(li_action, li_id) {
    const li_row = li_state.user.list.find(function (li_item) {
      return Number(li_item.li_id) === li_id;
    });
    if (!li_row) return;

    if (li_action === 'edit') {
      li_openModal('user', 'edit', li_row);
      return;
    }

    if (li_action === 'delete') {
      if (li_id === Number(li_state.admin && li_state.admin.li_id)) {
        li_toast('不能删除当前登录账号', 'error');
        return;
      }
      if (!window.confirm('确定删除用户「' + (li_row.li_nickname || li_row.li_username) + '」吗？')) return;
      try {
        await li_fetch('/li_user/' + li_id, { method: 'DELETE' });
        li_toast('删除用户成功');
        if (li_state.user.list.length === 1 && li_state.user.page > 1) li_state.user.page -= 1;
        await li_loadUsers();
      } catch (li_err) {
        li_toast(li_err.message, 'error');
      }
    }
  }

  // ============ 评论管理 ============
  async function li_loadComments(li_page) {
    const li_s = li_state.comment;
    if (li_page) li_s.page = li_page;
    li_setLoading('li_commentTbody', 6);
    li_$('li_commentEmpty').hidden = true;
    li_$('li_commentTable').hidden = false;

    try {
      const li_qs = new URLSearchParams({ kw: li_s.kw, page: String(li_s.page), size: String(LI_PAGE_SIZE) });
      const li_data = await li_fetch('/li_comment?' + li_qs.toString());
      li_s.total = Number(li_data.total) || 0;
      li_s.page = Number(li_data.page) || li_s.page;
      li_s.list = li_data.list || [];
      li_renderComments(li_s.list);
      li_renderPager('li_commentPager', li_s.total, li_s.page, LI_PAGE_SIZE, li_loadComments);
    } catch (li_err) {
      li_s.list = [];
      li_s.total = 0;
      li_$('li_commentTbody').innerHTML = '';
      li_toggleEmpty('li_commentTable', 'li_commentEmpty', false);
      li_renderPager('li_commentPager', 0, 1, LI_PAGE_SIZE, li_loadComments);
      li_toast(li_err.message, 'error');
    }
  }

  function li_renderComments(li_list) {
    const li_tbody = li_$('li_commentTbody');
    if (!li_list.length) {
      li_tbody.innerHTML = '';
      li_toggleEmpty('li_commentTable', 'li_commentEmpty', false);
      return;
    }
    li_toggleEmpty('li_commentTable', 'li_commentEmpty', true);
    li_tbody.innerHTML = li_list.map(function (li_item) {
      return '<tr>' +
        '<td>' + li_esc(li_item.li_id) + '</td>' +
        '<td title="' + li_esc(li_item.li_video_title || '') + '">' + li_esc(li_item.li_video_title || '-') + '</td>' +
        '<td>' + li_esc(li_item.li_nickname || '-') + '</td>' +
        '<td title="' + li_esc(li_item.li_content) + '">' + li_esc(li_item.li_content) + '</td>' +
        '<td>' + li_esc(li_item.li_created_at || '-') + '</td>' +
        '<td><div class="li_table-actions">' +
          '<button type="button" class="li_btn li_btn--danger li_btn--sm" data-action="delete" data-id="' + li_esc(li_item.li_id) + '">删除</button>' +
        '</div></td>' +
      '</tr>';
    }).join('');
  }

  async function li_commentAction(li_action, li_id) {
    if (li_action !== 'delete') return;
    const li_row = li_state.comment.list.find(function (li_item) {
      return Number(li_item.li_id) === li_id;
    });
    if (!li_row) return;
    if (!window.confirm('确定删除这条评论吗？\n「' + li_row.li_content + '」')) return;

    try {
      await li_fetch('/li_comment/' + li_id, { method: 'DELETE' });
      li_toast('删除评论成功');
      if (li_state.comment.list.length === 1 && li_state.comment.page > 1) li_state.comment.page -= 1;
      await li_loadComments();
    } catch (li_err) {
      li_toast(li_err.message, 'error');
    }
  }

  // ============ 弹窗与表单 ============
  function li_field(li_label, li_control) {
    return '<div class="li_form-group">' +
      '<label class="li_form-label">' + li_label + '</label>' +
      li_control +
    '</div>';
  }

  function li_openModal(li_type, li_mode, li_row) {
    li_state.modal = { type: li_type, mode: li_mode, row: li_row || null };
    li_$('li_modalTitle').textContent = (li_mode === 'create' ? '新增' : '编辑') + LI_ENTITY_NAMES[li_type];
    li_$('li_modalForm').innerHTML = li_buildForm(li_type, li_row || null);
    li_$('li_modal').classList.add('li_modal--open');

    const li_firstInput = li_$('li_modalForm').querySelector('.li_form-input');
    if (li_firstInput) setTimeout(function () { li_firstInput.focus(); }, 60);
  }

  function li_closeModal() {
    li_$('li_modal').classList.remove('li_modal--open');
    li_$('li_modalForm').innerHTML = '';
    li_state.modal = null;
  }

  function li_buildForm(li_type, li_row) {
    if (li_type === 'video') return li_buildVideoForm(li_row);
    if (li_type === 'category') return li_buildCategoryForm(li_row);
    return li_buildUserForm(li_row);
  }

  function li_buildVideoForm(li_row) {
    const li_cover = li_row ? (li_row.li_cover || LI_DEFAULT_COVER) : LI_DEFAULT_COVER;
    const li_catId = li_row ? li_row.li_category_id : (li_state.videoCategories[0] ? li_state.videoCategories[0].li_id : '');
    const li_authorId = li_row ? li_row.li_author_id : (li_state.admin ? li_state.admin.li_id : '');

    const li_coverOptions = LI_COVERS.map(function (li_name) {
      const li_val = 'images/covers/' + li_name + '.jpg';
      return '<option value="' + li_val + '"' + (li_val === li_cover ? ' selected' : '') + '>封面 ' + li_name + '</option>';
    }).join('');

    const li_catOptions = li_state.videoCategories.map(function (li_cat) {
      return '<option value="' + li_esc(li_cat.li_id) + '"' + (String(li_cat.li_id) === String(li_catId) ? ' selected' : '') + '>' +
        li_esc(li_cat.li_name) + '（' + li_esc(li_cat.li_slug) + '）</option>';
    }).join('');

    const li_authorOptions = li_state.authors.map(function (li_user) {
      return '<option value="' + li_esc(li_user.li_id) + '"' + (String(li_user.li_id) === String(li_authorId) ? ' selected' : '') + '>' +
        li_esc(li_user.li_nickname || li_user.li_username) + '（' + li_esc(li_user.li_username) + '）</option>';
    }).join('');

    return [
      '<div class="li_form-error" id="li_modalError"></div>',
      '<div class="li_grid">',
        li_field('标题 *', '<input class="li_form-input" name="li_title" maxlength="80" placeholder="请输入视频标题" value="' + li_esc(li_row ? li_row.li_title : '') + '">'),
        li_field('封面', '<select class="li_form-input" name="li_cover">' + li_coverOptions + '</select>'),
        li_field('分区 *', '<select class="li_form-input" name="li_category_id">' + li_catOptions + '</select>'),
        li_field('作者 *', '<select class="li_form-input" name="li_author_id">' + li_authorOptions + '</select>'),
        li_field('播放量', '<input class="li_form-input" type="number" name="li_views" min="0" max="' + LI_MAX_COUNT + '" step="1" value="' + li_esc(li_row ? li_row.li_views : 0) + '">'),
        li_field('点赞数', '<input class="li_form-input" type="number" name="li_likes" min="0" max="' + LI_MAX_COUNT + '" step="1" value="' + li_esc(li_row ? li_row.li_likes : 0) + '">'),
        li_field('弹幕数', '<input class="li_form-input" type="number" name="li_danmaku" min="0" max="' + LI_MAX_COUNT + '" step="1" value="' + li_esc(li_row ? li_row.li_danmaku : 0) + '">'),
        li_field('时长', '<input class="li_form-input" name="li_duration" placeholder="mm:ss，例如 12:30" value="' + li_esc(li_row ? li_row.li_duration : '') + '">'),
        li_field('标签', '<input class="li_form-input" name="li_tags" placeholder="多个标签用逗号分隔" value="' + li_esc(li_row ? li_row.li_tags : '') + '">'),
        li_field('简介', '<textarea class="li_form-input" name="li_desc" rows="2" placeholder="请输入视频简介">' + li_esc(li_row ? li_row.li_desc : '') + '</textarea>')
      , '</div>'
    ].join('');
  }

  function li_buildCategoryForm(li_row) {
    return [
      '<div class="li_form-error" id="li_modalError"></div>',
      '<div class="li_grid">',
        li_field('名称 *', '<input class="li_form-input" name="li_name" maxlength="20" placeholder="如：动画" value="' + li_esc(li_row ? li_row.li_name : '') + '">'),
        li_field('标识 slug *', '<input class="li_form-input" name="li_slug" maxlength="50" placeholder="小写字母、数字或短横线" value="' + li_esc(li_row ? li_row.li_slug : '') + '">'),
        li_field('图标', '<input class="li_form-input" name="li_icon" maxlength="10" placeholder="可填 emoji，如 🎬" value="' + li_esc(li_row ? li_row.li_icon : '') + '">'),
        li_field('排序', '<input class="li_form-input" type="number" name="li_sort" min="0" max="9999" step="1" value="' + li_esc(li_row ? li_row.li_sort : 0) + '">')
      , '</div>'
    ].join('');
  }

  function li_buildUserForm(li_row) {
    const li_isEdit = !!li_row;
    const li_role = li_row ? li_row.li_role : 'user';
    return [
      '<div class="li_form-error" id="li_modalError"></div>',
      '<div class="li_grid">',
        li_field('用户名 *', '<input class="li_form-input" name="li_username" maxlength="20" placeholder="3-20 位字母、数字或下划线" value="' + li_esc(li_row ? li_row.li_username : '') + '">'),
        li_field('昵称', '<input class="li_form-input" name="li_nickname" maxlength="20" placeholder="不填则默认与用户名一致" value="' + li_esc(li_row ? li_row.li_nickname : '') + '">'),
        li_field('邮箱', '<input class="li_form-input" type="email" name="li_email" placeholder="例如 name@example.com" value="' + li_esc(li_row ? li_row.li_email : '') + '">'),
        li_field('角色 *', '<select class="li_form-input" name="li_role">' +
          '<option value="user"' + (li_role === 'user' ? ' selected' : '') + '>普通用户</option>' +
          '<option value="admin"' + (li_role === 'admin' ? ' selected' : '') + '>管理员</option>' +
        '</select>'),
        li_field('密码' + (li_isEdit ? '' : ' *'), '<input class="li_form-input" type="password" name="li_password" maxlength="30" placeholder="' +
          (li_isEdit ? '留空则不修改密码' : '至少 6 位') + '" autocomplete="new-password">')
      , '</div>'
    ].join('');
  }

  function li_showFormError(li_msg) {
    const li_el = li_$('li_modalError');
    if (li_el) li_el.textContent = li_msg;
  }

  function li_collectPayload(li_type) {
    const li_form = li_$('li_modalForm');
    function li_val(li_name) {
      const li_el = li_form.querySelector('[name="' + li_name + '"]');
      return li_el ? li_el.value.trim() : '';
    }
    function li_fail(li_msg) {
      li_showFormError(li_msg);
      return null;
    }

    if (li_type === 'video') {
      const li_title = li_val('li_title');
      if (!li_title) return li_fail('请输入视频标题');
      if (li_title.length > 80) return li_fail('视频标题不能超过 80 个字符');

      const li_categoryId = parseInt(li_val('li_category_id'), 10);
      if (!li_categoryId) return li_fail('请选择视频分区');
      const li_authorId = parseInt(li_val('li_author_id'), 10);
      if (!li_authorId) return li_fail('请选择视频作者');

      const li_views = parseInt(li_val('li_views'), 10);
      const li_likes = parseInt(li_val('li_likes'), 10);
      const li_danmaku = parseInt(li_val('li_danmaku'), 10);
      if (!li_isCount(li_views)) return li_fail('播放量需为 0-' + LI_MAX_COUNT + ' 的整数');
      if (!li_isCount(li_likes)) return li_fail('点赞数需为 0-' + LI_MAX_COUNT + ' 的整数');
      if (!li_isCount(li_danmaku)) return li_fail('弹幕数需为 0-' + LI_MAX_COUNT + ' 的整数');

      const li_duration = li_val('li_duration');
      if (li_duration && !LI_DURATION_REG.test(li_duration)) return li_fail('时长格式应为 mm:ss，例如 12:30');

      return {
        li_title: li_title,
        li_cover: li_val('li_cover'),
        li_desc: li_val('li_desc'),
        li_category_id: li_categoryId,
        li_author_id: li_authorId,
        li_views: li_views,
        li_likes: li_likes,
        li_danmaku: li_danmaku,
        li_duration: li_duration,
        li_tags: li_val('li_tags')
      };
    }

    if (li_type === 'category') {
      const li_name = li_val('li_name');
      if (!li_name) return li_fail('请输入分区名称');
      const li_slug = li_val('li_slug');
      if (!LI_SLUG_REG.test(li_slug)) return li_fail('分区标识需为 1-50 位小写字母、数字或短横线');

      const li_sortRaw = li_val('li_sort');
      const li_sort = li_sortRaw === '' ? 0 : parseInt(li_sortRaw, 10);
      if (!Number.isInteger(li_sort) || li_sort < 0 || li_sort > 9999) return li_fail('排序需为 0-9999 的整数');

      return { li_name: li_name, li_slug: li_slug, li_icon: li_val('li_icon'), li_sort: li_sort };
    }

    const li_username = li_val('li_username');
    if (!LI_USERNAME_REG.test(li_username)) return li_fail('用户名需为 3-20 位字母、数字或下划线');
    const li_nickname = li_val('li_nickname');
    if (li_nickname.length > 20) return li_fail('昵称不能超过 20 个字符');
    const li_email = li_val('li_email');
    if (li_email && !LI_EMAIL_REG.test(li_email)) return li_fail('邮箱格式不正确');
    const li_role = li_val('li_role');
    if (li_role !== 'admin' && li_role !== 'user') return li_fail('角色只能是 admin 或 user');

    const li_password = li_val('li_password');
    const li_isCreate = li_state.modal && li_state.modal.mode === 'create';
    if (li_isCreate && !li_password) return li_fail('请输入初始密码');
    if ((li_isCreate || li_password) && (li_password.length < 6 || li_password.length > 30)) {
      return li_fail('密码长度需为 6-30 位');
    }

    const li_payload = {
      li_username: li_username,
      li_nickname: li_nickname || li_username,
      li_email: li_email,
      li_role: li_role
    };
    if (li_password) li_payload.li_password = li_password;
    return li_payload;
  }

  function li_setSubmitting(li_bool) {
    const li_btn = li_$('li_modalSubmit');
    li_btn.disabled = li_bool;
    li_btn.textContent = li_bool ? '提交中…' : '保存';
  }

  async function li_submitModal() {
    const li_modal = li_state.modal;
    if (!li_modal) return;

    const li_payload = li_collectPayload(li_modal.type);
    if (!li_payload) return;

    li_setSubmitting(true);
    try {
      if (li_modal.type === 'video') {
        if (li_modal.mode === 'create') {
          await li_fetch('/li_video', { method: 'POST', body: li_payload });
          li_state.video.page = 1;
        } else {
          await li_fetch('/li_video/' + li_modal.row.li_id, { method: 'PUT', body: li_payload });
        }
        li_toast(li_modal.mode === 'create' ? '新增视频成功' : '修改视频成功');
        li_closeModal();
        await li_loadVideos();
      } else if (li_modal.type === 'category') {
        if (li_modal.mode === 'create') {
          await li_fetch('/li_category', { method: 'POST', body: li_payload });
          li_state.category.page = 1;
        } else {
          await li_fetch('/li_category/' + li_modal.row.li_id, { method: 'PUT', body: li_payload });
        }
        li_toast(li_modal.mode === 'create' ? '新增分区成功' : '修改分区成功');
        li_closeModal();
        await li_loadCategories();
      } else {
        const li_isCreate = li_modal.mode === 'create';
        if (li_isCreate) {
          await li_fetch('/li_user', { method: 'POST', body: li_payload });
          li_state.user.page = 1;
        } else {
          await li_fetch('/li_user/' + li_modal.row.li_id, { method: 'PUT', body: li_payload });
        }
        li_toast(li_isCreate ? '新增用户成功' : '修改用户成功');
        li_closeModal();
        await li_loadUsers();
      }
    } catch (li_err) {
      li_showFormError(li_err.message);
      li_toast(li_err.message, 'error');
    } finally {
      li_setSubmitting(false);
    }
  }

  // ============ 事件绑定 ============
  function li_bindEvents() {
    li_$('li_logoutBtn').addEventListener('click', function () {
      li_clearAuth();
      li_toLogin();
    });

    document.querySelectorAll('.li_admin-nav-item[data-panel]').forEach(function (li_item) {
      li_item.addEventListener('click', function () {
        li_switchPanel(li_item.getAttribute('data-panel'));
      });
    });

    // 视频
    li_bindSearch('li_videoKw', 'li_videoSearchBtn', function (li_kw) {
      li_state.video.kw = li_kw;
      li_loadVideos(1);
    });
    li_$('li_videoAddBtn').addEventListener('click', li_addVideo);
    li_bindTable('li_videoTbody', li_videoAction);

    // 分区
    li_bindSearch('li_categoryKw', 'li_categorySearchBtn', function (li_kw) {
      li_state.category.kw = li_kw;
      li_loadCategories(1);
    });
    li_$('li_categoryAddBtn').addEventListener('click', function () {
      li_openModal('category', 'create', null);
    });
    li_bindTable('li_categoryTbody', li_categoryAction);

    // 用户
    li_bindSearch('li_userKw', 'li_userSearchBtn', function (li_kw) {
      li_state.user.kw = li_kw;
      li_loadUsers(1);
    });
    li_$('li_userAddBtn').addEventListener('click', function () {
      li_openModal('user', 'create', null);
    });
    li_bindTable('li_userTbody', li_userAction);

    // 评论
    li_bindSearch('li_commentKw', 'li_commentSearchBtn', function (li_kw) {
      li_state.comment.kw = li_kw;
      li_loadComments(1);
    });
    li_bindTable('li_commentTbody', li_commentAction);

    // 弹窗
    li_$('li_modalClose').addEventListener('click', li_closeModal);
    li_$('li_modalCancel').addEventListener('click', li_closeModal);
    li_$('li_modalMask').addEventListener('click', li_closeModal);
    li_$('li_modalSubmit').addEventListener('click', li_submitModal);
    li_$('li_modalForm').addEventListener('submit', function (li_e) {
      li_e.preventDefault();
      li_submitModal();
    });
    document.addEventListener('keydown', function (li_e) {
      if (li_e.key === 'Escape' && li_state.modal) li_closeModal();
    });
  }

  // ============ 初始化 ============
  function li_init() {
    li_state.token = localStorage.getItem('li_token') || '';
    li_state.admin = li_readUser();

    if (!li_state.token || !li_state.admin || li_state.admin.li_role !== 'admin') {
      console.warn('[admin] 未登录或非管理员，跳转登录页');
      li_toLogin();
      return;
    }

    li_renderAdminInfo();
    li_bindEvents();
    li_switchPanel('dashboard');
  }

  document.addEventListener('DOMContentLoaded', li_init);
})();
