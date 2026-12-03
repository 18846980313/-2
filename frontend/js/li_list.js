/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：视频列表页脚本（分区筛选、排序、卡片渲染、分页、骨架屏、URL 同步）
 */
(function () {
  'use strict';

  var li_toastTimer = null;
  var li_categories = [];
  var li_state = {
    categoryId: 0,
    sort: 'latest',
    page: 1,
    size: 8,
    total: 0
  };

  /** 转义 HTML 特殊字符 */
  function li_esc(li_val) {
    return String(li_val == null ? '' : li_val).replace(/[&<>"']/g, function (li_ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[li_ch];
    });
  }

  /** 数字友好展示 */
  function li_count(li_num) {
    var li_n = Number(li_num) || 0;
    if (li_n >= 100000000) return (li_n / 100000000).toFixed(1).replace(/\.0$/, '') + '亿';
    if (li_n >= 10000) return (li_n / 10000).toFixed(1).replace(/\.0$/, '') + '万';
    return String(li_n);
  }

  /** 本地图片相对路径 */
  function li_img(li_src) {
    var li_s = String(li_src == null ? '' : li_src).trim();
    if (!li_s) return './images/covers/c1.jpg';
    if (/^https?:\/\//i.test(li_s) || li_s.charAt(0) === '/') return li_s;
    return './' + li_s.replace(/^\.\//, '');
  }

  /** 轻提示 */
  function li_toast(li_msg) {
    var li_el = document.getElementById('li_toast');
    if (!li_el) return;
    li_el.textContent = li_msg;
    li_el.classList.add('li_toast--show');
    window.clearTimeout(li_toastTimer);
    li_toastTimer = window.setTimeout(function () {
      li_el.classList.remove('li_toast--show');
    }, 2200);
  }

  /** 统一请求 */
  function li_api(li_url, li_options) {
    return fetch(li_url, li_options || {})
      .then(function (li_resp) {
        if (!li_resp.ok) throw new Error('网络请求失败（' + li_resp.status + '）');
        return li_resp.json();
      })
      .then(function (li_json) {
        console.log('[li_api] ' + li_url, li_json);
        if (li_json.code !== 0) throw new Error(li_json.msg || '接口返回异常');
        return li_json.data;
      });
  }

  /** 从 URL 同步筛选状态 */
  function li_readState() {
    var li_params = new URLSearchParams(window.location.search);
    li_state.categoryId = parseInt(li_params.get('category_id'), 10) || 0;
    li_state.sort = li_params.get('sort') === 'views' ? 'views' : 'latest';
    li_state.page = Math.max(1, parseInt(li_params.get('page'), 10) || 1);
  }

  /** 把筛选状态写回 URL */
  function li_writeUrl() {
    var li_params = new URLSearchParams();
    if (li_state.categoryId) li_params.set('category_id', String(li_state.categoryId));
    if (li_state.sort !== 'latest') li_params.set('sort', li_state.sort);
    if (li_state.page > 1) li_params.set('page', String(li_state.page));
    var li_qs = li_params.toString();
    window.history.pushState({}, '', './list.html' + (li_qs ? '?' + li_qs : ''));
  }

  function li_findCategoryName() {
    if (!li_state.categoryId) return '全部分区';
    for (var li_i = 0; li_i < li_categories.length; li_i++) {
      if (Number(li_categories[li_i].li_id) === li_state.categoryId) return li_categories[li_i].li_name;
    }
    return '全部分区';
  }

  /** 渲染筛选条 */
  function li_renderFilter() {
    var li_catBox = document.getElementById('li_categoryFilter');
    var li_html = '<span class="li_tab' + (li_state.categoryId === 0 ? ' li_tab--active' : '') + '" data-li-cat="0">全部分区</span>';
    li_categories.forEach(function (li_c) {
      var li_active = Number(li_c.li_id) === li_state.categoryId ? ' li_tab--active' : '';
      li_html += '<span class="li_tab' + li_active + '" data-li-cat="' + li_c.li_id + '">' + li_esc(li_c.li_name) + '</span>';
    });
    li_catBox.innerHTML = li_html;

    var li_sorts = document.getElementById('li_sortFilter').querySelectorAll('[data-li-sort]');
    for (var li_i = 0; li_i < li_sorts.length; li_i++) {
      li_sorts[li_i].classList.toggle('li_tab--active', li_sorts[li_i].getAttribute('data-li-sort') === li_state.sort);
    }
  }

  /** 渲染标题与面包屑 */
  function li_renderHeading() {
    var li_name = li_findCategoryName();
    document.getElementById('li_listTitle').textContent = li_state.categoryId ? li_name + ' · 视频列表' : '全部视频';
    document.getElementById('li_breadcrumbCategory').textContent = li_name;
    document.title = (li_state.categoryId ? li_name + ' · ' : '') + '视频列表 | bilibili 模仿站 · 23001011029 李佳';
  }

  function li_skeletonCard() {
    return '<div>' +
      '<div class="li_skeleton" style="aspect-ratio:16/9;border-radius:12px"></div>' +
      '<div class="li_skeleton" style="height:16px;margin:12px 0 8px"></div>' +
      '<div class="li_skeleton" style="height:16px;width:70%"></div>' +
      '</div>';
  }

  function li_cardHtml(li_v) {
    return '<a class="li_video-card li_fade-in" href="./detail.html?id=' + encodeURIComponent(li_v.li_id) + '">' +
      '<div class="li_video-cover">' +
      '<img src="' + li_img(li_v.li_cover) + '" alt="' + li_esc(li_v.li_title) + '" loading="lazy">' +
      '<span class="li_video-duration">' + li_esc(li_v.li_duration || '') + '</span>' +
      '</div>' +
      '<div class="li_video-body">' +
      '<h3 class="li_video-title">' + li_esc(li_v.li_title) + '</h3>' +
      '<div class="li_video-meta">' +
      '<span class="li_video-stat">▶ ' + li_count(li_v.li_views) + '</span>' +
      '<span class="li_video-stat">弹幕 ' + li_count(li_v.li_danmaku) + '</span>' +
      '</div>' +
      '<div class="li_video-meta">' +
      '<span class="li_video-stat"><i class="iconfont icon-wode" aria-hidden="true"></i>' + li_esc(li_v.li_author_name || '未知UP主') + '</span>' +
      '<span class="li_video-stat">' + li_esc(li_v.li_category_name || '') + '</span>' +
      '</div>' +
      '</div>' +
      '</a>';
  }

  /** 渲染分页（最多 7 个页码，另有上一页/下一页） */
  function li_renderPagination(li_page, li_totalPages) {
    var li_box = document.getElementById('li_pagination');
    if (li_totalPages <= 1) {
      li_box.innerHTML = '';
      return;
    }
    var li_max = 7;
    var li_start = Math.max(1, li_page - 3);
    var li_end = Math.min(li_totalPages, li_start + li_max - 1);
    li_start = Math.max(1, li_end - li_max + 1);

    var li_html = '<button class="li_page-btn" type="button" data-li-page="' + (li_page - 1) + '"' + (li_page <= 1 ? ' disabled' : '') + '>上一页</button>';
    for (var li_p = li_start; li_p <= li_end; li_p++) {
      li_html += '<button class="li_page-btn' + (li_p === li_page ? ' li_page-btn--active' : '') + '" type="button" data-li-page="' + li_p + '">' + li_p + '</button>';
    }
    li_html += '<button class="li_page-btn" type="button" data-li-page="' + (li_page + 1) + '"' + (li_page >= li_totalPages ? ' disabled' : '') + '>下一页</button>';
    li_html += '<span class="li_page-info">第 ' + li_page + ' / ' + li_totalPages + ' 页 · 共 ' + li_state.total + ' 个</span>';
    li_box.innerHTML = li_html;
  }

  /** 加载视频列表 */
  function li_loadList() {
    var li_grid = document.getElementById('li_listGrid');
    var li_empty = document.getElementById('li_listEmpty');
    li_empty.hidden = true;

    var li_skeleton = '';
    for (var li_i = 0; li_i < li_state.size; li_i++) li_skeleton += li_skeletonCard();
    li_grid.innerHTML = li_skeleton;

    var li_url = '/api/li_video/list?page=' + li_state.page + '&size=' + li_state.size + '&sort=' + li_state.sort;
    if (li_state.categoryId) li_url += '&category_id=' + encodeURIComponent(li_state.categoryId);

    li_api(li_url)
      .then(function (li_data) {
        var li_list = li_data.list || [];
        li_state.total = Number(li_data.total) || 0;
        if (!li_list.length) {
          li_grid.innerHTML = '';
          li_empty.hidden = false;
          li_renderPagination(1, 1);
          return;
        }
        li_grid.innerHTML = li_list.map(li_cardHtml).join('');
        li_renderPagination(li_state.page, Math.ceil(li_state.total / li_state.size));
      })
      .catch(function (li_err) {
        console.error('视频列表加载失败：', li_err);
        li_grid.innerHTML = '';
        li_empty.hidden = false;
        li_renderPagination(1, 1);
        li_toast('视频列表加载失败，请稍后重试');
      });
  }

  /** 切换筛选后重新加载 */
  function li_applyChange() {
    li_writeUrl();
    li_renderFilter();
    li_renderHeading();
    li_loadList();
  }

  function li_bindEvents() {
    document.getElementById('li_categoryFilter').addEventListener('click', function (li_e) {
      var li_target = li_e.target.closest('[data-li-cat]');
      if (!li_target) return;
      var li_id = parseInt(li_target.getAttribute('data-li-cat'), 10) || 0;
      if (li_id === li_state.categoryId) return;
      li_state.categoryId = li_id;
      li_state.page = 1;
      li_applyChange();
    });

    document.getElementById('li_sortFilter').addEventListener('click', function (li_e) {
      var li_target = li_e.target.closest('[data-li-sort]');
      if (!li_target) return;
      var li_sort = li_target.getAttribute('data-li-sort');
      if (li_sort === li_state.sort) return;
      li_state.sort = li_sort === 'views' ? 'views' : 'latest';
      li_state.page = 1;
      li_applyChange();
    });

    document.getElementById('li_pagination').addEventListener('click', function (li_e) {
      var li_target = li_e.target.closest('[data-li-page]');
      if (!li_target || li_target.disabled) return;
      var li_page = parseInt(li_target.getAttribute('data-li-page'), 10) || 1;
      if (li_page === li_state.page) return;
      li_state.page = li_page;
      li_writeUrl();
      li_loadList();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    window.addEventListener('popstate', function () {
      li_readState();
      li_renderFilter();
      li_renderHeading();
      li_loadList();
    });
  }

  function li_initChrome() {
    var li_topbar = document.getElementById('li_topbar');
    var li_backtop = document.getElementById('li_backtop');
    var li_form = document.getElementById('li_searchForm');
    var li_input = document.getElementById('li_searchInput');

    function li_onScroll() {
      var li_y = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (li_topbar) li_topbar.classList.toggle('li_topbar--stuck', li_y > 10);
      if (li_backtop) li_backtop.classList.toggle('li_backtop--show', li_y > 360);
    }
    window.addEventListener('scroll', li_onScroll, { passive: true });
    li_onScroll();

    if (li_backtop) {
      li_backtop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    if (li_form && li_input) {
      li_form.addEventListener('submit', function (li_e) {
        li_e.preventDefault();
        var li_kw = li_input.value.trim();
        if (!li_kw) {
          li_toast('请输入搜索关键词');
          li_input.focus();
          return;
        }
        window.location.href = './search.html?kw=' + encodeURIComponent(li_kw);
      });
    }
  }

  function li_init() {
    li_readState();
    li_bindEvents();
    li_initChrome();

    li_api('/api/li_category/list')
      .then(function (li_data) {
        li_categories = li_data.list || [];
        li_renderFilter();
        li_renderHeading();
      })
      .catch(function (li_err) {
        console.error('分区列表加载失败：', li_err);
        li_toast('分区加载失败，请检查后端服务');
      });

    li_renderFilter();
    li_renderHeading();
    li_loadList();
    console.log('[li_list] 列表页初始化：', li_state);
  }

  li_init();
})();
