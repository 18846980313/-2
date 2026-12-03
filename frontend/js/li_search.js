/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：搜索页脚本（关键词搜索、搜索历史 chips、分页、空态与热门分区推荐）
 */
(function () {
  'use strict';

  var li_toastTimer = null;
  var li_HISTORY_KEY = 'li_search_history';
  var li_state = {
    kw: '',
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

  /* ==================== 搜索历史（localStorage，最多 10 条） ==================== */
  function li_readHistory() {
    try {
      var li_arr = JSON.parse(window.localStorage.getItem(li_HISTORY_KEY) || '[]');
      if (!Array.isArray(li_arr)) return [];
      return li_arr.filter(function (li_word) {
        return typeof li_word === 'string' && li_word.trim();
      }).slice(0, 10);
    } catch (li_err) {
      console.error('搜索历史解析失败：', li_err);
      return [];
    }
  }

  function li_writeHistory(li_arr) {
    window.localStorage.setItem(li_HISTORY_KEY, JSON.stringify(li_arr.slice(0, 10)));
  }

  function li_saveHistory(li_kw) {
    var li_word = String(li_kw || '').trim();
    if (!li_word) return;
    var li_arr = li_readHistory().filter(function (li_item) {
      return li_item !== li_word;
    });
    li_arr.unshift(li_word);
    li_writeHistory(li_arr);
    li_renderHistory();
    console.log('[li_history] 搜索历史已更新：', li_arr);
  }

  function li_removeHistory(li_word) {
    var li_arr = li_readHistory().filter(function (li_item) {
      return li_item !== li_word;
    });
    li_writeHistory(li_arr);
    li_renderHistory();
  }

  function li_renderHistory() {
    var li_chips = document.getElementById('li_historyChips');
    var li_empty = document.getElementById('li_historyEmpty');
    var li_clear = document.getElementById('li_clearHistory');
    var li_arr = li_readHistory();

    if (!li_arr.length) {
      li_chips.innerHTML = '';
      li_empty.hidden = false;
      li_clear.disabled = true;
      return;
    }

    li_empty.hidden = true;
    li_clear.disabled = false;
    li_chips.innerHTML = li_arr.map(function (li_word) {
      return '<span class="li_tag" data-li-kw="' + li_esc(li_word) + '" title="点击搜索" ' +
        'style="display:inline-flex;align-items:center;gap:6px;padding:3px 10px;font-size:13px;cursor:pointer;">' +
        li_esc(li_word) +
        '<i class="iconfont icon-shanchu" data-li-remove="1" title="删除" style="font-size:12px;" aria-hidden="true"></i>' +
        '</span>';
    }).join('');
  }

  /* ==================== 热门分区入口 ==================== */
  function li_renderHot(li_categories) {
    var li_box = document.getElementById('li_hotGrid');
    if (!li_categories.length) {
      li_box.innerHTML = '<span class="li_page-info">分区数据加载失败</span>';
      return;
    }
    var li_html = li_categories.map(function (li_c) {
      return '<a class="li_btn li_btn--ghost" href="./list.html?category_id=' + encodeURIComponent(li_c.li_id) + '">' +
        (li_c.li_icon ? li_esc(li_c.li_icon) + ' ' : '') +
        li_esc(li_c.li_name) +
        ' <span style="color:#9aa0ae;font-size:12px;">' + (Number(li_c.li_video_count) || 0) + '</span>' +
        '</a>';
    }).join('');
    li_html += '<a class="li_btn" href="./ranking.html"><i class="iconfont icon-dianzan_kuai" aria-hidden="true"></i> 播放排行榜</a>';
    li_box.innerHTML = li_html;
  }

  /* ==================== 搜索结果 ==================== */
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

  /** 分页（最多 7 个页码） */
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

  function li_pushUrl() {
    var li_params = new URLSearchParams();
    li_params.set('kw', li_state.kw);
    if (li_state.page > 1) li_params.set('page', String(li_state.page));
    window.history.pushState({}, '', './search.html?' + li_params.toString());
  }

  function li_updateHeading() {
    document.getElementById('li_breadcrumbKw').textContent = li_state.kw || '全部';
    document.getElementById('li_searchTitle').textContent = li_state.kw ? '搜索：' + li_state.kw : '搜索结果';
    document.title = (li_state.kw ? '搜索：' + li_state.kw : '搜索') + ' | bilibili 模仿站 · 23001011029 李佳';
  }

  /** 加载搜索结果 */
  function li_loadResults() {
    var li_section = document.getElementById('li_resultSection');
    var li_grid = document.getElementById('li_resultGrid');
    var li_empty = document.getElementById('li_resultEmpty');
    var li_hot = document.getElementById('li_hotSection');
    var li_info = document.getElementById('li_searchInfo');

    li_section.hidden = false;
    li_empty.hidden = true;
    li_info.textContent = '搜索中…';

    var li_skeleton = '';
    for (var li_i = 0; li_i < li_state.size; li_i++) li_skeleton += li_skeletonCard();
    li_grid.innerHTML = li_skeleton;

    var li_url = '/api/li_video/search?kw=' + encodeURIComponent(li_state.kw) +
      '&page=' + li_state.page + '&size=' + li_state.size;

    li_api(li_url)
      .then(function (li_data) {
        var li_list = li_data.list || [];
        li_state.total = Number(li_data.total) || 0;
        li_info.textContent = '共 ' + li_state.total + ' 个结果';
        document.getElementById('li_searchTitle').textContent = '搜索：' + li_state.kw + ' · 共 ' + li_state.total + ' 个结果';

        if (!li_list.length) {
          li_grid.innerHTML = '';
          li_empty.hidden = false;
          document.getElementById('li_resultEmptyText').textContent = '没有找到与“' + li_state.kw + '”相关的视频';
          li_hot.hidden = false;
          li_renderPagination(1, 1);
          return;
        }

        li_grid.innerHTML = li_list.map(li_cardHtml).join('');
        li_hot.hidden = true;
        li_renderPagination(li_state.page, Math.ceil(li_state.total / li_state.size));
      })
      .catch(function (li_err) {
        console.error('搜索失败：', li_err);
        li_grid.innerHTML = '';
        li_info.textContent = '';
        li_empty.hidden = false;
        document.getElementById('li_resultEmptyText').textContent = '搜索失败，请稍后重试';
        li_hot.hidden = false;
        li_renderPagination(1, 1);
        li_toast('搜索失败，请稍后重试');
      });
  }

  /** 执行搜索：更新关键词、历史、URL 与结果 */
  function li_doSearch(li_kw, li_page, li_push) {
    var li_word = String(li_kw || '').trim();
    li_state.kw = li_word;
    li_state.page = Math.max(1, li_page || 1);
    document.getElementById('li_searchInput').value = li_word;
    li_updateHeading();

    if (!li_word) {
      document.getElementById('li_resultSection').hidden = true;
      document.getElementById('li_hotSection').hidden = false;
      document.getElementById('li_historySection').hidden = false;
      return;
    }

    li_saveHistory(li_word);
    if (li_push) li_pushUrl();
    li_loadResults();
  }

  /* ==================== 事件绑定 ==================== */
  function li_bindEvents() {
    var li_chips = document.getElementById('li_historyChips');

    li_chips.addEventListener('click', function (li_e) {
      var li_removeEl = li_e.target.closest('[data-li-remove]');
      var li_chip = li_e.target.closest('[data-li-kw]');
      if (!li_chip) return;
      var li_word = li_chip.getAttribute('data-li-kw') || '';
      if (li_removeEl) {
        li_e.stopPropagation();
        li_removeHistory(li_word);
        return;
      }
      li_doSearch(li_word, 1, true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    document.getElementById('li_clearHistory').addEventListener('click', function () {
      window.localStorage.removeItem(li_HISTORY_KEY);
      li_renderHistory();
      li_toast('搜索历史已清空');
    });

    document.getElementById('li_pagination').addEventListener('click', function (li_e) {
      var li_target = li_e.target.closest('[data-li-page]');
      if (!li_target || li_target.disabled) return;
      var li_page = parseInt(li_target.getAttribute('data-li-page'), 10) || 1;
      if (li_page === li_state.page) return;
      li_state.page = li_page;
      li_pushUrl();
      li_loadResults();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    window.addEventListener('popstate', function () {
      var li_params = new URLSearchParams(window.location.search);
      li_doSearch(li_params.get('kw') || '', parseInt(li_params.get('page'), 10) || 1, false);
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
        // 已在搜索页时直接刷新结果，避免整页跳转
        if (/\/search\.html$/i.test(window.location.pathname) || /\/search\.html$/i.test(window.location.href)) {
          li_doSearch(li_kw, 1, true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        window.location.href = './search.html?kw=' + encodeURIComponent(li_kw);
      });
    }
  }

  function li_init() {
    var li_params = new URLSearchParams(window.location.search);
    var li_kw = (li_params.get('kw') || '').trim();
    var li_page = Math.max(1, parseInt(li_params.get('page'), 10) || 1);

    li_bindEvents();
    li_initChrome();
    li_renderHistory();

    li_api('/api/li_category/list')
      .then(function (li_data) {
        li_renderHot(li_data.list || []);
      })
      .catch(function (li_err) {
        console.error('分区列表加载失败：', li_err);
        li_renderHot([]);
      });

    if (li_kw) {
      li_doSearch(li_kw, li_page, false);
    } else {
      document.getElementById('li_searchInput').value = '';
      li_updateHeading();
      document.getElementById('li_resultSection').hidden = true;
      document.getElementById('li_hotSection').hidden = false;
    }

    console.log('[li_search] 搜索页初始化：kw=', li_kw, 'page=', li_page);
  }

  li_init();
})();
