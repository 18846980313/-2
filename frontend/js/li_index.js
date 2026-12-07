/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页脚本（对齐 bilibili.com：banner 轮播与左右箭头、频道胶囊 chip、
 *       大卡 + 4 小卡视频流、换一换、滚动吸顶、返回顶部、搜索跳转）
 */
(function () {
  'use strict';

  /* ==================== 频道胶囊配置（两行） ==================== */
  var li_CHIP_ROWS = [
    ['番剧', '国创', '综艺', '动画', '鬼畜', '舞蹈', '娱乐', '科技数码', '美食', '汽车', '体育运动'],
    ['电影', '电视剧', '纪录片', '游戏', '音乐', '影视', '知识', '资讯', '小剧场', '时尚美妆']
  ];

  var li_state = {
    li_categoryMap: {},
    li_videoLoading: false
  };

  var li_toastTimer = null;

  /* ==================== 工具函数 ==================== */
  /** 转义 HTML 特殊字符 */
  function li_esc(li_val) {
    return String(li_val == null ? '' : li_val).replace(/[&<>"']/g, function (li_ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[li_ch];
    });
  }

  /** 数字友好展示：万 / 亿 */
  function li_count(li_num) {
    var li_n = Number(li_num) || 0;
    if (li_n >= 100000000) return (li_n / 100000000).toFixed(1).replace(/\.0$/, '') + '亿';
    if (li_n >= 10000) return (li_n / 10000).toFixed(1).replace(/\.0$/, '') + '万';
    return String(li_n);
  }

  /** 图片地址统一为本地相对路径 */
  function li_img(li_src) {
    var li_s = String(li_src == null ? '' : li_src).trim();
    if (!li_s) return './images/covers/c1.jpg';
    if (/^https?:\/\//i.test(li_s) || li_s.charAt(0) === '/') return li_s;
    return './' + li_s.replace(/^\.\//, '');
  }

  /** 取昵称首字，用于小头像占位 */
  function li_firstChar(li_name) {
    var li_text = String(li_name == null ? '' : li_name).trim();
    return li_text ? li_text.charAt(0) : 'UP';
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

  /** 统一请求封装：成功打印响应，失败打印错误 */
  function li_api(li_url, li_options) {
    return fetch(li_url, li_options || {})
      .then(function (li_resp) {
        if (!li_resp.ok) throw new Error('网络请求失败（' + li_resp.status + '）');
        return li_resp.json();
      })
      .then(function (li_json) {
        console.log('[li_index] ' + li_url, li_json);
        if (li_json.code !== 0) throw new Error(li_json.msg || '接口返回异常');
        return li_json.data;
      });
  }

  /* ==================== 频道胶囊 chip ==================== */
  /** chip 跳转：数据库存在同名分区则跳列表页，否则跳搜索结果页 */
  function li_chipHref(li_name) {
    var li_catId = li_state.li_categoryMap[li_name];
    if (li_catId) return './list.html?category_id=' + encodeURIComponent(li_catId);
    return './search.html?kw=' + encodeURIComponent(li_name);
  }

  function li_renderChips() {
    var li_box = document.getElementById('li_bbChips');
    if (!li_box) return;

    li_box.innerHTML = li_CHIP_ROWS.map(function (li_row) {
      return '<div class="li_bb_ch-row">' + li_row.map(function (li_name) {
        return '<a class="li_bb_ch-chip" href="' + li_chipHref(li_name) + '">' + li_esc(li_name) + '</a>';
      }).join('') + '</div>';
    }).join('');
  }

  /* ==================== 视频流：大卡 + 4 小卡 ==================== */
  function li_bigCardHtml(li_v) {
    return '<a class="li_bb_big" href="./detail.html?id=' + encodeURIComponent(li_v.li_id) + '">' +
      '<img class="li_bb_big-img" src="' + li_img(li_v.li_cover) + '" alt="' + li_esc(li_v.li_title) + '" loading="lazy">' +
      '<span class="li_bb_big-shade"></span>' +
      '<span class="li_bb_big-meta">' +
        '<i class="iconfont icon-bilibili" aria-hidden="true"></i>' + li_count(li_v.li_views) +
        '<i class="iconfont icon-gengduo" aria-hidden="true"></i>' + li_count(li_v.li_danmaku) +
      '</span>' +
      '<h3 class="li_bb_big-title">' + li_esc(li_v.li_title) + '</h3>' +
    '</a>';
  }

  function li_smallCardHtml(li_v) {
    return '<a class="li_bb_scard" href="./detail.html?id=' + encodeURIComponent(li_v.li_id) + '">' +
      '<div class="li_bb_scard-cover">' +
        '<img src="' + li_img(li_v.li_cover) + '" alt="' + li_esc(li_v.li_title) + '" loading="lazy">' +
        '<span class="li_bb_scard-dur">' + li_esc(li_v.li_duration || '') + '</span>' +
        '<span class="li_bb_scard-meta">' +
          '<span><i class="iconfont icon-bilibili" aria-hidden="true"></i>' + li_count(li_v.li_views) + '</span>' +
          '<span><i class="iconfont icon-gengduo" aria-hidden="true"></i>' + li_count(li_v.li_danmaku) + '</span>' +
        '</span>' +
      '</div>' +
      '<h3 class="li_bb_scard-title">' + li_esc(li_v.li_title) + '</h3>' +
      '<p class="li_bb_scard-up">' +
        '<span class="li_bb_scard-avatar">' + li_esc(li_firstChar(li_v.li_author_name)) + '</span>' +
        '<span class="li_bb_scard-upname">' + li_esc(li_v.li_author_name || '未知UP主') + '</span>' +
      '</p>' +
    '</a>';
  }

  function li_renderSkeleton() {
    var li_grid = document.getElementById('li_bbGrid');
    if (!li_grid) return;

    var li_html = '<div class="li_bb_sk-big li_skeleton"></div>';
    for (var li_i = 0; li_i < 4; li_i++) {
      li_html += '<div class="li_bb_sk-card">' +
        '<div class="li_bb_sk-cover li_skeleton"></div>' +
        '<div class="li_bb_sk-line li_skeleton"></div>' +
        '<div class="li_bb_sk-line li_bb_sk-line--short li_skeleton"></div>' +
        '</div>';
    }
    li_grid.innerHTML = li_html;
  }

  function li_showEmpty(li_msg) {
    var li_empty = document.getElementById('li_bbEmpty');
    var li_text = document.getElementById('li_bbEmptyText');
    if (li_text) li_text.textContent = li_msg;
    if (li_empty) li_empty.hidden = false;
  }

  function li_loadVideos() {
    var li_grid = document.getElementById('li_bbGrid');
    var li_empty = document.getElementById('li_bbEmpty');
    if (!li_grid || li_state.li_videoLoading) return;

    li_state.li_videoLoading = true;
    li_renderSkeleton();
    if (li_empty) li_empty.hidden = true;

    var li_url = '/api/li_video/list?page=1&size=12&_t=' + Date.now();

    li_api(li_url)
      .then(function (li_data) {
        var li_list = (li_data && li_data.list) || [];
        if (!li_list.length) {
          li_grid.innerHTML = '';
          li_showEmpty('暂时还没有视频');
          return;
        }
        var li_html = li_bigCardHtml(li_list[0]);
        li_list.slice(1, 5).forEach(function (li_v) {
          li_html += li_smallCardHtml(li_v);
        });
        li_grid.innerHTML = li_html;
        console.log('[li_index] 视频流渲染完成：大卡 1 张，小卡 ' + Math.min(li_list.length - 1, 4) + ' 张');
      })
      .catch(function (li_err) {
        console.error('[li_index] 视频列表加载失败：', li_err);
        li_grid.innerHTML = '';
        li_showEmpty('视频加载失败，请稍后重试');
        li_toast('视频加载失败，请稍后重试');
      })
      .finally(function () {
        li_state.li_videoLoading = false;
      });
  }

  /* ==================== banner 轮播 ==================== */
  function li_initBanner() {
    var li_banner = document.getElementById('li_bbBanner');
    var li_dots = document.getElementById('li_bbBannerDots');
    var li_prev = document.getElementById('li_bbBnPrev');
    var li_next = document.getElementById('li_bbBnNext');
    if (!li_banner || !li_dots) return;

    var li_slides = li_banner.querySelectorAll('.li_bb_bn-slide');
    var li_total = li_slides.length;
    if (!li_total) return;

    var li_current = 0;
    var li_timer = null;

    li_dots.innerHTML = '';
    for (var li_i = 0; li_i < li_total; li_i++) {
      li_dots.innerHTML += '<button type="button" class="li_bb_bn-dot' +
        (li_i === 0 ? ' li_bb_bn-dot--active' : '') +
        '" data-li-slide="' + li_i + '" aria-label="第 ' + (li_i + 1) + ' 张"></button>';
    }

    function li_show(li_index) {
      li_current = (li_index + li_total) % li_total;
      for (var li_k = 0; li_k < li_total; li_k++) {
        li_slides[li_k].classList.toggle('li_bb_bn-slide--active', li_k === li_current);
      }
      var li_allDots = li_dots.querySelectorAll('.li_bb_bn-dot');
      for (var li_j = 0; li_j < li_allDots.length; li_j++) {
        li_allDots[li_j].classList.toggle('li_bb_bn-dot--active', li_j === li_current);
      }
    }

    function li_start() {
      li_stop();
      li_timer = window.setInterval(function () {
        li_show(li_current + 1);
      }, 5000);
    }

    function li_stop() {
      if (li_timer) {
        window.clearInterval(li_timer);
        li_timer = null;
      }
    }

    li_dots.addEventListener('click', function (li_e) {
      var li_target = li_e.target.closest('[data-li-slide]');
      if (!li_target) return;
      li_show(parseInt(li_target.getAttribute('data-li-slide'), 10) || 0);
      li_start();
    });

    if (li_prev) {
      li_prev.addEventListener('click', function () {
        li_show(li_current - 1);
        li_start();
      });
    }

    if (li_next) {
      li_next.addEventListener('click', function () {
        li_show(li_current + 1);
        li_start();
      });
    }

    li_banner.addEventListener('mouseenter', li_stop);
    li_banner.addEventListener('mouseleave', li_start);

    li_show(0);
    li_start();
    console.log('[li_index] banner 轮播初始化完成，共 ' + li_total + ' 张');
  }

  /* ==================== 滚动吸顶 / 返回顶部 / 搜索 ==================== */
  function li_initChrome() {
    var li_header = document.getElementById('li_bbHeader');
    var li_backtop = document.getElementById('li_backtop');
    var li_form = document.getElementById('li_bbSearchForm');
    var li_input = document.getElementById('li_bbSearchInput');

    function li_onScroll() {
      var li_y = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (li_header) li_header.classList.toggle('li_bb_header--stuck', li_y > 0);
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

  /* ==================== 事件绑定与初始化 ==================== */
  function li_bindEvents() {
    var li_more = document.getElementById('li_bbMore');
    if (li_more) {
      li_more.addEventListener('click', function () {
        li_loadVideos();
      });
    }
  }

  function li_init() {
    li_renderChips();
    li_bindEvents();
    li_loadVideos();
    li_initBanner();
    li_initChrome();

    li_api('/api/li_category/list')
      .then(function (li_data) {
        var li_categories = (li_data && li_data.list) || [];
        li_state.li_categoryMap = {};
        li_categories.forEach(function (li_c) {
          li_state.li_categoryMap[li_c.li_name] = Number(li_c.li_id) || 0;
        });
        li_renderChips();
        console.log('[li_index] 分区加载完成：', li_categories.length, '个');
      })
      .catch(function (li_err) {
        console.error('[li_index] 分区加载失败：', li_err);
        li_toast('分区加载失败，请检查后端服务');
      });

    console.log('首页加载完成：bilibili 模仿站 | 23001011029 李佳');
  }

  li_init();
})();
