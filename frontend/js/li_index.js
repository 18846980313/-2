/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页脚本（canvas 粒子背景、轮播、分区 Tab、推荐列表、滚动监听、搜索校验）
 */
(function () {
  'use strict';

  var li_toastTimer = null;

  /** 转义 HTML 特殊字符，防止注入 */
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

  /** 统一请求封装 */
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

  /** 卡片骨架屏 */
  function li_skeletonCard() {
    return '<div>' +
      '<div class="li_skeleton" style="aspect-ratio:16/9;border-radius:12px"></div>' +
      '<div class="li_skeleton" style="height:16px;margin:12px 0 8px"></div>' +
      '<div class="li_skeleton" style="height:16px;width:70%"></div>' +
      '</div>';
  }

  /** 视频卡片 HTML */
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

  /* ==================== canvas 粒子背景 ==================== */
  function li_initCanvas() {
    var li_canvas = document.getElementById('li_bgCanvas');
    if (!li_canvas) return;
    var li_ctx = li_canvas.getContext('2d');
    var li_width = 0;
    var li_height = 0;
    var li_dpr = 1;
    var li_particles = [];
    var li_mouse = { x: -9999, y: -9999 };
    var li_COLORS = ['#fb7299', '#00aeec', '#ffffff'];
    var li_LINK_DISTANCE = 130;
    var li_MOUSE_DISTANCE = 160;

    function li_resize() {
      li_dpr = window.devicePixelRatio || 1;
      li_width = window.innerWidth;
      li_height = window.innerHeight;
      li_canvas.width = li_width * li_dpr;
      li_canvas.height = li_height * li_dpr;
      li_ctx.setTransform(li_dpr, 0, 0, li_dpr, 0, 0);
    }

    function li_particleCount() {
      var li_area = li_width * li_height;
      return Math.min(100, Math.max(36, Math.round(li_area / 18000)));
    }

    function li_createParticle() {
      return {
        x: Math.random() * li_width,
        y: Math.random() * li_height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 1.8 + 0.8,
        color: li_COLORS[Math.floor(Math.random() * li_COLORS.length)]
      };
    }

    function li_initParticles() {
      li_particles = [];
      var li_total = li_particleCount();
      for (var li_i = 0; li_i < li_total; li_i++) {
        li_particles.push(li_createParticle());
      }
    }

    function li_draw() {
      li_ctx.clearRect(0, 0, li_width, li_height);

      li_particles.forEach(function (li_p) {
        li_p.x += li_p.vx;
        li_p.y += li_p.vy;
        if (li_p.x < 0 || li_p.x > li_width) li_p.vx *= -1;
        if (li_p.y < 0 || li_p.y > li_height) li_p.vy *= -1;

        li_ctx.beginPath();
        li_ctx.arc(li_p.x, li_p.y, li_p.r, 0, Math.PI * 2);
        li_ctx.fillStyle = li_p.color;
        li_ctx.globalAlpha = 0.7;
        li_ctx.fill();
      });

      for (var li_i = 0; li_i < li_particles.length; li_i++) {
        for (var li_j = li_i + 1; li_j < li_particles.length; li_j++) {
          var li_a = li_particles[li_i];
          var li_b = li_particles[li_j];
          var li_dist = Math.hypot(li_a.x - li_b.x, li_a.y - li_b.y);
          if (li_dist < li_LINK_DISTANCE) {
            li_ctx.beginPath();
            li_ctx.moveTo(li_a.x, li_a.y);
            li_ctx.lineTo(li_b.x, li_b.y);
            li_ctx.strokeStyle = 'rgba(251, 114, 153, 0.32)';
            li_ctx.globalAlpha = 1 - li_dist / li_LINK_DISTANCE;
            li_ctx.lineWidth = 0.6;
            li_ctx.stroke();
          }
        }
      }

      li_particles.forEach(function (li_p) {
        var li_md = Math.hypot(li_p.x - li_mouse.x, li_p.y - li_mouse.y);
        if (li_md < li_MOUSE_DISTANCE) {
          li_ctx.beginPath();
          li_ctx.moveTo(li_p.x, li_p.y);
          li_ctx.lineTo(li_mouse.x, li_mouse.y);
          li_ctx.strokeStyle = 'rgba(0, 174, 236, 0.42)';
          li_ctx.globalAlpha = 1 - li_md / li_MOUSE_DISTANCE;
          li_ctx.lineWidth = 0.7;
          li_ctx.stroke();
        }
      });

      li_ctx.globalAlpha = 1;
      window.requestAnimationFrame(li_draw);
    }

    li_resize();
    li_initParticles();
    li_draw();

    window.addEventListener('resize', function () {
      li_resize();
      li_initParticles();
    });
    window.addEventListener('mousemove', function (li_e) {
      li_mouse.x = li_e.clientX;
      li_mouse.y = li_e.clientY;
    });
    window.addEventListener('mouseleave', function () {
      li_mouse.x = -9999;
      li_mouse.y = -9999;
    });
  }

  /* ==================== 轮播图 ==================== */
  function li_initCarousel() {
    var li_carousel = document.getElementById('li_carousel');
    var li_track = document.getElementById('li_carouselTrack');
    var li_dots = document.getElementById('li_carouselDots');
    var li_prev = document.getElementById('li_carouselPrev');
    var li_next = document.getElementById('li_carouselNext');
    if (!li_carousel || !li_track || !li_dots) return;

    var li_items = li_track.querySelectorAll('.li_carousel-item');
    var li_total = li_items.length;
    if (!li_total) return;
    var li_current = 0;
    var li_timer = null;

    for (var li_i = 0; li_i < li_total; li_i++) {
      var li_dot = document.createElement('button');
      li_dot.type = 'button';
      li_dot.className = 'li_dot' + (li_i === 0 ? ' li_dot--active' : '');
      li_dot.setAttribute('aria-label', '第 ' + (li_i + 1) + ' 张');
      li_dot.setAttribute('data-li-index', String(li_i));
      li_dots.appendChild(li_dot);
    }

    function li_goTo(li_index) {
      li_current = (li_index + li_total) % li_total;
      li_track.style.transform = 'translateX(-' + li_current * 100 + '%)';
      var li_allDots = li_dots.querySelectorAll('.li_dot');
      for (var li_k = 0; li_k < li_allDots.length; li_k++) {
        li_allDots[li_k].classList.toggle('li_dot--active', li_k === li_current);
      }
    }

    function li_start() {
      li_stop();
      li_timer = window.setInterval(function () {
        li_goTo(li_current + 1);
      }, 4000);
    }

    function li_stop() {
      if (li_timer) {
        window.clearInterval(li_timer);
        li_timer = null;
      }
    }

    li_prev.addEventListener('click', function () {
      li_goTo(li_current - 1);
      li_start();
    });
    li_next.addEventListener('click', function () {
      li_goTo(li_current + 1);
      li_start();
    });
    li_dots.addEventListener('click', function (li_e) {
      var li_target = li_e.target.closest('[data-li-index]');
      if (!li_target) return;
      li_goTo(parseInt(li_target.getAttribute('data-li-index'), 10) || 0);
      li_start();
    });
    li_carousel.addEventListener('mouseenter', li_stop);
    li_carousel.addEventListener('mouseleave', li_start);

    li_goTo(0);
    li_start();
    console.log('[li_carousel] 轮播初始化完成，共 ' + li_total + ' 张');
  }

  /* ==================== 分区 Tab + 推荐列表 ==================== */
  function li_initCategoryAndList() {
    var li_tabs = document.getElementById('li_categoryTabs');
    var li_grid = document.getElementById('li_recommendGrid');
    var li_empty = document.getElementById('li_recommendEmpty');
    if (!li_tabs || !li_grid || !li_empty) return;
    var li_currentCategory = 0;

    function li_setActiveTab() {
      var li_all = li_tabs.querySelectorAll('[data-li-category]');
      for (var li_i = 0; li_i < li_all.length; li_i++) {
        li_all[li_i].classList.toggle('li_tab--active', parseInt(li_all[li_i].getAttribute('data-li-category'), 10) === li_currentCategory);
      }
    }

    function li_renderSkeleton() {
      var li_html = '';
      for (var li_i = 0; li_i < 8; li_i++) li_html += li_skeletonCard();
      li_grid.innerHTML = li_html;
      li_empty.hidden = true;
    }

    function li_loadList(li_categoryId) {
      li_renderSkeleton();
      var li_url = '/api/li_video/list?page=1&size=8';
      if (li_categoryId) li_url += '&category_id=' + encodeURIComponent(li_categoryId);

      li_api(li_url)
        .then(function (li_data) {
          var li_list = li_data.list || [];
          if (!li_list.length) {
            li_grid.innerHTML = '';
            li_empty.hidden = false;
            return;
          }
          li_grid.innerHTML = li_list.map(li_cardHtml).join('');
        })
        .catch(function (li_err) {
          console.error('推荐视频加载失败：', li_err);
          li_grid.innerHTML = '';
          li_empty.hidden = false;
          li_toast('推荐视频加载失败，请稍后重试');
        });
    }

    li_tabs.addEventListener('click', function (li_e) {
      var li_target = li_e.target.closest('[data-li-category]');
      if (!li_target) return;
      var li_id = parseInt(li_target.getAttribute('data-li-category'), 10) || 0;
      if (li_id === li_currentCategory) return;
      li_currentCategory = li_id;
      li_setActiveTab();
      li_loadList(li_currentCategory);
    });

    li_api('/api/li_category/list')
      .then(function (li_data) {
        var li_categories = li_data.list || [];
        var li_html = '<span class="li_tab li_tab--active" data-li-category="0">全部</span>';
        li_categories.forEach(function (li_c) {
          li_html += '<span class="li_tab" data-li-category="' + li_c.li_id + '">' + li_esc(li_c.li_name) + '</span>';
        });
        li_tabs.innerHTML = li_html;
        console.log('[li_category] 分区加载完成：', li_categories.length, '个');
      })
      .catch(function (li_err) {
        console.error('分区列表加载失败：', li_err);
        li_toast('分区加载失败，请检查后端服务');
      });

    li_loadList(0);
  }

  /* ==================== 滚动监听 + 搜索校验 ==================== */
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

  li_initCanvas();
  li_initCarousel();
  li_initCategoryAndList();
  li_initChrome();
  console.log('首页加载完成：bilibili 模仿站 | 23001011029 李佳');
})();
