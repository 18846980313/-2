/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-13 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页脚本（1:1 对齐 bilibili.com 官网 1440 版式）
 *       - 频道栏胶囊（两行、按列填充）
 *       - 轮播卡 516×374（图片 313 + 信息条 61）：自动 5s、圆点、左右箭头
 *       - 5 列视频卡（封面 16:9 + 播放/弹幕/时长角标 + 两行标题 + UP 行）
 *       - 换一换、滚动吸顶变色、返回顶部、搜索跳转
 */
(function () {
  'use strict';

  /* ==================== 频道胶囊（按列填充，两行） ==================== */
  var li_CMDS = [
    '番剧', '电影', '国创', '电视剧', '综艺', '纪录片', '动画', '游戏',
    '鬼畜', '音乐', '舞蹈', '影视', '娱乐', '知识', '科技', '资讯',
    '美食', '小剧场', '汽车', '时尚', '体育运动', '健身'
  ];

  /* 轮播位广告：图片 + 标题 + 跳转 */
  var li_SLIDES = [
    { li_img: './images/banners/b1.jpg', li_title: '不限IP！投稿同人创作赢推流', li_href: './list.html?category_id=1' },
    { li_img: './images/banners/b2.jpg', li_title: '游戏分区热门推荐 · 新作抢先看', li_href: './list.html?category_id=2' },
    { li_img: './images/banners/b3.jpg', li_title: '音乐区新歌热榜 · 每周更新', li_href: './list.html?category_id=4' },
    { li_img: './images/covers/c1.jpg', li_title: '动画区精选：本季新番同步追更', li_href: './list.html?category_id=1' },
    { li_img: './images/covers/c2.jpg', li_title: '知识区 UP 主创作激励计划', li_href: './list.html' },
    { li_img: './images/covers/c3.jpg', li_title: '纪录片专场：人文历史高分合集', li_href: './list.html' },
    { li_img: './images/covers/c4.jpg', li_title: '舞蹈区投稿活动进行中', li_href: './list.html' },
    { li_img: './images/covers/c5.jpg', li_title: '科技数码：新品上手实测', li_href: './list.html' }
  ];

  /* 统计角标图标（内联 SVG，避免引入第三方图标库） */
  var li_IC_PLAY = '<svg class="li_hp_ic" viewBox="0 0 16 16" aria-hidden="true">' +
    '<path d="M2 3.6C2 2.7 2.7 2 3.6 2h8.8c.9 0 1.6.7 1.6 1.6v8.8c0 .9-.7 1.6-1.6 1.6H3.6C2.7 14 2 13.3 2 12.4V3.6Z" fill="#fff"/>' +
    '<path d="M6.4 5.3 10.9 8l-4.5 2.7V5.3Z" fill="#18191C"/></svg>';

  var li_IC_DANMU = '<svg class="li_hp_ic" viewBox="0 0 16 16" aria-hidden="true">' +
    '<path d="M2 3.6C2 2.7 2.7 2 3.6 2h8.8c.9 0 1.6.7 1.6 1.6v6.8c0 .9-.7 1.6-1.6 1.6H7.2L4.3 14v-2H3.6C2.7 12 2 11.3 2 10.4V3.6Z" fill="#fff"/>' +
    '<path d="M4.8 5.4h6.4v1.2H4.8V5.4Zm0 2.6h4.2v1.2H4.8V8Z" fill="#18191C"/></svg>';

  var li_state = {
    li_catMap: {},
    li_loading: false,
    li_round: 0
  };

  var li_toastTimer = null;

  /* ==================== 工具函数 ==================== */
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

  /** 发布时间 → 官网同款相对时间 */
  function li_relTime(li_text) {
    if (!li_text) return '';
    var li_time = new Date(String(li_text).replace(/-/g, '/')).getTime();
    if (isNaN(li_time)) return '';
    var li_diff = Date.now() - li_time;
    var li_day = Math.floor(li_diff / 86400000);
    if (li_day <= 0) return '今天';
    if (li_day === 1) return '昨天';
    if (li_day < 30) return li_day + '天前';
    if (li_day < 365) return Math.floor(li_day / 30) + '个月前';
    return Math.floor(li_day / 365) + '年前';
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

  /* ==================== 频道胶囊 ==================== */
  function li_cmdHref(li_name) {
    var li_catId = li_state.li_catMap[li_name];
    if (li_catId) return './list.html?category_id=' + encodeURIComponent(li_catId);
    return './search.html?kw=' + encodeURIComponent(li_name);
  }

  function li_renderCmds() {
    var li_box = document.getElementById('li_hpCmds');
    if (!li_box) return;
    li_box.innerHTML = li_CMDS.map(function (li_name) {
      return '<a class="li_hp_cmd" href="' + li_cmdHref(li_name) + '">' + li_esc(li_name) + '</a>';
    }).join('');
  }

  /* ==================== 视频卡 ==================== */
  function li_cardHtml(li_v) {
    var li_rel = li_relTime(li_v.li_created_at);
    var li_meta = li_esc(li_v.li_author_name || '未知UP主') + (li_rel ? ' · ' + li_rel : '');
    return '<a class="li_hp_card" href="./detail.html?id=' + encodeURIComponent(li_v.li_id) + '">' +
      '<div class="li_hp_cover">' +
        '<img src="' + li_img(li_v.li_cover) + '" alt="' + li_esc(li_v.li_title) + '" loading="lazy">' +
        '<span class="li_hp_stats">' +
          '<span class="li_hp_stat">' + li_IC_PLAY + li_count(li_v.li_views) + '</span>' +
          '<span class="li_hp_stat">' + li_IC_DANMU + li_count(li_v.li_danmaku) + '</span>' +
        '</span>' +
        '<span class="li_hp_dur">' + li_esc(li_v.li_duration || '00:00') + '</span>' +
      '</div>' +
      '<h3 class="li_hp_title">' + li_esc(li_v.li_title) + '</h3>' +
      '<p class="li_hp_meta"><span class="li_hp_up">UP</span>' +
        '<span class="li_hp_meta-up">' + li_meta + '</span></p>' +
    '</a>';
  }

  function li_renderSkeleton() {
    var li_grid = document.getElementById('li_hpGrid');
    if (!li_grid) return;
    var li_html = '';
    for (var li_i = 0; li_i < 9; li_i++) {
      li_html += '<div class="li_hp_sk-card">' +
        '<div class="li_hp_sk-cover li_skeleton"></div>' +
        '<div class="li_hp_sk-line li_skeleton"></div>' +
        '<div class="li_hp_sk-line li_hp_sk-line--short li_skeleton"></div>' +
        '</div>';
    }
    li_grid.insertAdjacentHTML('beforeend', li_html);
  }

  function li_clearSkeleton() {
    var li_grid = document.getElementById('li_hpGrid');
    if (!li_grid) return;
    Array.prototype.forEach.call(li_grid.querySelectorAll('.li_hp_sk-card'), function (li_el) {
      li_el.remove();
    });
  }

  function li_showEmpty(li_msg) {
    var li_empty = document.getElementById('li_hpEmpty');
    var li_text = document.getElementById('li_hpEmptyText');
    if (li_text) li_text.textContent = li_msg;
    if (li_empty) li_empty.hidden = false;
  }

  function li_loadVideos() {
    var li_grid = document.getElementById('li_hpGrid');
    var li_empty = document.getElementById('li_hpEmpty');
    if (!li_grid || li_state.li_loading) return;

    li_state.li_loading = true;
    if (li_empty) li_empty.hidden = true;
    li_renderSkeleton();

    var li_url = '/api/li_video/list?page=1&size=20&_t=' + Date.now() + '&_r=' + (li_state.li_round || 0);

    li_api(li_url)
      .then(function (li_data) {
        var li_list = (li_data && li_data.list) || [];
        li_clearSkeleton();
        Array.prototype.forEach.call(li_grid.querySelectorAll('.li_hp_card'), function (li_el) {
          li_el.remove();
        });
        if (!li_list.length) {
          li_showEmpty('暂时还没有视频');
          return;
        }
        // 换一换：轮转起始位置，让卡片顺序变化
        var li_start = (li_state.li_round * 5) % li_list.length;
        var li_ordered = li_list.slice(li_start).concat(li_list.slice(0, li_start));
        li_grid.insertAdjacentHTML('beforeend', li_ordered.map(li_cardHtml).join(''));
        console.log('[li_index] 视频流渲染完成：' + li_ordered.length + ' 张卡片');
      })
      .catch(function (li_err) {
        console.error('[li_index] 视频列表加载失败：', li_err);
        li_clearSkeleton();
        li_showEmpty('视频加载失败，请稍后重试');
        li_toast('视频加载失败，请稍后重试');
      })
      .finally(function () {
        li_state.li_loading = false;
      });
  }

  /* ==================== 轮播卡 ==================== */
  function li_initSwipe() {
    var li_media = document.getElementById('li_hpSwipeMedia');
    var li_dots = document.getElementById('li_hpSwipeDots');
    var li_title = document.getElementById('li_hpSwipeTitle');
    var li_prev = document.getElementById('li_hpSwipePrev');
    var li_next = document.getElementById('li_hpSwipeNext');
    var li_box = document.getElementById('li_hpSwipe');
    if (!li_media || !li_dots) return;

    var li_total = li_SLIDES.length;
    var li_imgs = [];
    var li_index = 0;
    var li_timer = null;

    // 图片与圆点
    li_media.insertAdjacentHTML('beforeend', li_SLIDES.map(function (li_s, li_i) {
      return '<img class="' + (li_i === 0 ? 'li_hp_on' : '') + '" src="' + li_s.li_img +
        '" alt="' + li_esc(li_s.li_title) + '"' + (li_i === 0 ? '' : ' loading="lazy"') + '>';
    }).join(''));
    li_dots.innerHTML = li_SLIDES.map(function (li_s, li_i) {
      return '<button class="li_hp_swipe-dot' + (li_i === 0 ? ' li_hp_swipe-dot--on' : '') +
        '" type="button" data-li-slide="' + li_i + '" aria-label="第 ' + (li_i + 1) + ' 张"></button>';
    }).join('');

    li_imgs = li_media.querySelectorAll('img');
    var li_dotsAll = li_dots.querySelectorAll('.li_hp_swipe-dot');

    function li_show(li_to) {
      li_index = (li_to + li_total) % li_total;
      for (var li_k = 0; li_k < li_total; li_k++) {
        li_imgs[li_k].classList.toggle('li_hp_on', li_k === li_index);
        li_dotsAll[li_k].classList.toggle('li_hp_swipe-dot--on', li_k === li_index);
      }
      if (li_title) li_title.textContent = li_SLIDES[li_index].li_title;
    }

    function li_start() {
      li_stop();
      li_timer = window.setInterval(function () {
        li_show(li_index + 1);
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
        li_show(li_index - 1);
        li_start();
      });
    }

    if (li_next) {
      li_next.addEventListener('click', function () {
        li_show(li_index + 1);
        li_start();
      });
    }

    if (li_box) {
      li_box.addEventListener('mouseenter', li_stop);
      li_box.addEventListener('mouseleave', li_start);
    }

    li_show(0);
    li_start();
    console.log('[li_index] 轮播卡初始化完成，共 ' + li_total + ' 张');
  }

  /* ==================== 吸顶 / 返回顶部 / 搜索 / 换一换 ==================== */
  function li_initChrome() {
    var li_header = document.getElementById('li_hpHeader');
    var li_backtop = document.getElementById('li_backtop');
    var li_form = document.getElementById('li_hpSearchForm');
    var li_input = document.getElementById('li_hpSearchInput');
    var li_more = document.getElementById('li_hpMore');

    function li_onScroll() {
      var li_y = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (li_header) li_header.classList.toggle('li_hp_hd--stuck', li_y > 120);
      if (li_backtop) li_backtop.classList.toggle('li_backtop--show', li_y > 500);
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

    if (li_more) {
      li_more.addEventListener('click', function () {
        li_state.li_round = (li_state.li_round || 0) + 1;
        li_loadVideos();
        li_toast('已为你换一批推荐');
      });
    }
  }

  /* ==================== 初始化 ==================== */
  function li_init() {
    li_renderCmds();
    li_initSwipe();
    li_initChrome();
    li_loadVideos();

    li_api('/api/li_category/list')
      .then(function (li_data) {
        var li_categories = (li_data && li_data.list) || [];
        li_state.li_catMap = {};
        li_categories.forEach(function (li_c) {
          li_state.li_catMap[li_c.li_name] = Number(li_c.li_id) || 0;
        });
        li_renderCmds();
        console.log('[li_index] 分区加载完成：' + li_categories.length + ' 个');
      })
      .catch(function (li_err) {
        console.error('[li_index] 分区加载失败：', li_err);
        li_toast('分区加载失败，请检查后端服务');
      });

    console.log('首页加载完成：bilibili 模仿站 | 23001011029 李佳');
  }

  li_init();
})();
