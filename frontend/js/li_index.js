/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页脚本（bilibili 高保真版式：banner 轮播、频道栏、分区 Tab、4 列视频流、
 *       滚动吸顶、返回顶部、搜索跳转）
 */
(function () {
  'use strict';

  /* ==================== 频道配置 ==================== */
  // 频道展示顺序：数据库分区 + 真实站常用固定频道
  var li_CHANNEL_ORDER = [
    '动态', '热门', '番剧', '电影', '国创', '电视剧', '综艺', '纪录片',
    '动画', '游戏', '鬼畜', '音乐', '舞蹈', '知识', '科技', '生活'
  ];

  // 频道图标与配色（使用本地 iconfont 中已有的类名）
  var li_CHANNEL_STYLE = {
    '动态': { icon: 'icon-daohangdizhi', color: '#FF6699' },
    '热门': { icon: 'icon-dianzan_kuai', color: '#FF9765' },
    '番剧': { icon: 'icon-sharpicons_ice-cream', color: '#FF6699' },
    '电影': { icon: 'icon-sharpicons_fried-potatoes', color: '#FF7F24' },
    '国创': { icon: 'icon-bilibili', color: '#FF6699' },
    '电视剧': { icon: 'icon-sharpicons_meat', color: '#00AEEC' },
    '综艺': { icon: 'icon-sharpicons_margarita', color: '#FF6699' },
    '纪录片': { icon: 'icon-sharpicons_cherries', color: '#00AEEC' },
    '动画': { icon: 'icon-shoucang', color: '#00AEEC' },
    '游戏': { icon: 'icon-tianjia', color: '#FF6699' },
    '鬼畜': { icon: 'icon-guanzhu', color: '#FF6699' },
    '音乐': { icon: 'icon-weixin', color: '#FF6699' },
    '舞蹈': { icon: 'icon-wode', color: '#FF6699' },
    '知识': { icon: 'icon-sousuoxiao', color: '#00AEEC' },
    '科技': { icon: 'icon-gengduo', color: '#00AEEC' },
    '生活': { icon: 'icon-shouye', color: '#FF6699' }
  };

  var li_toastTimer = null;
  var li_currentCategory = 0;
  var li_categories = [];
  var li_channelNameToId = {};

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

  /* ==================== 频道栏 / 分区 Tab ==================== */
  function li_renderChannels() {
    var li_box = document.getElementById('li_bbChannel');
    if (!li_box) return;

    var li_html = '';
    li_CHANNEL_ORDER.forEach(function (li_name) {
      var li_style = li_CHANNEL_STYLE[li_name] || { icon: 'icon-gengduo', color: '#61666D' };
      var li_catId = li_channelNameToId[li_name] || 0;
      var li_icon = '<i class="iconfont ' + li_style.icon + '" style="color:' + li_style.color + '" aria-hidden="true"></i>';
      var li_label = '<span>' + li_esc(li_name) + '</span>';
      var li_active = li_catId && li_catId === li_currentCategory ? ' li_bb_channel--active' : '';

      if (li_catId) {
        li_html += '<button type="button" class="li_bb_channel' + li_active + '" data-li-channel="' + li_catId + '">' +
          li_icon + li_label + '</button>';
      } else {
        // 数据库中没有对应分区时，跳转到列表页 / 排行页
        var li_href = li_name === '热门' ? './ranking.html' : './list.html';
        li_html += '<a class="li_bb_channel" href="' + li_href + '">' + li_icon + li_label + '</a>';
      }
    });

    li_box.innerHTML = li_html;
  }

  function li_renderTabs() {
    var li_box = document.getElementById('li_bbTabs');
    if (!li_box) return;

    var li_html = '<button type="button" class="li_bb_tab' +
      (li_currentCategory === 0 ? ' li_bb_tab--active' : '') +
      '" data-li-tab="0" role="tab">推荐</button>';

    li_categories.forEach(function (li_c) {
      li_html += '<button type="button" class="li_bb_tab' +
        (Number(li_c.li_id) === li_currentCategory ? ' li_bb_tab--active' : '') +
        '" data-li-tab="' + li_c.li_id + '" role="tab">' + li_esc(li_c.li_name) + '</button>';
    });

    li_box.innerHTML = li_html;
  }

  function li_selectCategory(li_id) {
    li_id = Number(li_id) || 0;
    if (li_id === li_currentCategory) return;
    li_currentCategory = li_id;
    li_renderChannels();
    li_renderTabs();
    li_loadVideos(li_id);
  }

  /* ==================== 视频流 ==================== */
  function li_cardHtml(li_v) {
    return '<a class="li_bb_card" href="./detail.html?id=' + encodeURIComponent(li_v.li_id) + '">' +
      '<div class="li_bb_card-cover">' +
        '<img src="' + li_img(li_v.li_cover) + '" alt="' + li_esc(li_v.li_title) + '" loading="lazy">' +
        '<span class="li_bb_card-duration">' + li_esc(li_v.li_duration || '') + '</span>' +
        '<div class="li_bb_card-mask">' +
          '<span><i class="iconfont icon-bilibili" aria-hidden="true"></i>' + li_count(li_v.li_views) + '</span>' +
          '<span><i class="iconfont icon-gengduo" aria-hidden="true"></i>' + li_count(li_v.li_danmaku) + '</span>' +
        '</div>' +
      '</div>' +
      '<h3 class="li_bb_card-title">' + li_esc(li_v.li_title) + '</h3>' +
      '<p class="li_bb_card-up">' +
        '<span class="li_bb_card-avatar">' + li_esc(li_firstChar(li_v.li_author_name)) + '</span>' +
        '<span class="li_bb_card-upname">' + li_esc(li_v.li_author_name || '未知UP主') + '</span>' +
      '</p>' +
    '</a>';
  }

  function li_renderSkeleton() {
    var li_grid = document.getElementById('li_bbGrid');
    if (!li_grid) return;
    var li_html = '';
    for (var li_i = 0; li_i < 8; li_i++) {
      li_html += '<div class="li_bb_card li_bb_card--skeleton">' +
        '<div class="li_skeleton li_bb_skeleton-cover"></div>' +
        '<div class="li_skeleton li_bb_skeleton-line"></div>' +
        '<div class="li_skeleton li_bb_skeleton-line li_bb_skeleton-line--short"></div>' +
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

  function li_loadVideos(li_categoryId) {
    var li_grid = document.getElementById('li_bbGrid');
    var li_empty = document.getElementById('li_bbEmpty');
    if (!li_grid) return;

    li_renderSkeleton();
    if (li_empty) li_empty.hidden = true;

    var li_url = '/api/li_video/list?page=1&size=12';
    if (li_categoryId) li_url += '&category_id=' + encodeURIComponent(li_categoryId);

    li_api(li_url)
      .then(function (li_data) {
        var li_list = (li_data && li_data.list) || [];
        if (!li_list.length) {
          li_grid.innerHTML = '';
          li_showEmpty('该频道暂时还没有视频');
          return;
        }
        li_grid.innerHTML = li_list.map(li_cardHtml).join('');
        console.log('[li_index] 视频流渲染完成：', li_list.length, '条');
      })
      .catch(function (li_err) {
        console.error('[li_index] 视频列表加载失败：', li_err);
        li_grid.innerHTML = '';
        li_showEmpty('视频加载失败，请稍后重试');
        li_toast('视频加载失败，请稍后重试');
      });
  }

  /* ==================== banner 轮播 ==================== */
  function li_initBanner() {
    var li_banner = document.getElementById('li_bbBanner');
    var li_dots = document.getElementById('li_bbBannerDots');
    if (!li_banner || !li_dots) return;

    var li_slides = li_banner.querySelectorAll('.li_bb_banner-slide');
    var li_total = li_slides.length;
    if (!li_total) return;

    var li_current = 0;
    var li_timer = null;

    for (var li_i = 0; li_i < li_total; li_i++) {
      li_dots.innerHTML += '<button type="button" class="li_bb_banner-dot' +
        (li_i === 0 ? ' li_bb_banner-dot--active' : '') +
        '" data-li-slide="' + li_i + '" aria-label="第 ' + (li_i + 1) + ' 张"></button>';
    }

    function li_show(li_index) {
      li_current = (li_index + li_total) % li_total;
      for (var li_k = 0; li_k < li_total; li_k++) {
        li_slides[li_k].classList.toggle('li_bb_banner-slide--active', li_k === li_current);
      }
      var li_allDots = li_dots.querySelectorAll('.li_bb_banner-dot');
      for (var li_j = 0; li_j < li_allDots.length; li_j++) {
        li_allDots[li_j].classList.toggle('li_bb_banner-dot--active', li_j === li_current);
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
    var li_channel = document.getElementById('li_bbChannel');
    var li_tabs = document.getElementById('li_bbTabs');

    if (li_channel) {
      li_channel.addEventListener('click', function (li_e) {
        var li_target = li_e.target.closest('[data-li-channel]');
        if (!li_target) return;
        li_selectCategory(parseInt(li_target.getAttribute('data-li-channel'), 10) || 0);
      });
    }

    if (li_tabs) {
      li_tabs.addEventListener('click', function (li_e) {
        var li_target = li_e.target.closest('[data-li-tab]');
        if (!li_target) return;
        li_selectCategory(parseInt(li_target.getAttribute('data-li-tab'), 10) || 0);
      });
    }
  }

  function li_init() {
    li_renderChannels();
    li_renderTabs();
    li_bindEvents();
    li_loadVideos(0);
    li_initBanner();
    li_initChrome();

    li_api('/api/li_category/list')
      .then(function (li_data) {
        li_categories = (li_data && li_data.list) || [];
        li_channelNameToId = {};
        li_categories.forEach(function (li_c) {
          li_channelNameToId[li_c.li_name] = Number(li_c.li_id) || 0;
        });
        li_renderChannels();
        li_renderTabs();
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
