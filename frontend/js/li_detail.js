/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：视频详情页脚本（浅色版式：详情渲染、播放占位、点赞/收藏/投币/关注、简介折叠、
 *       AI 看点、评论、相关推荐、观看历史）
 */
(function () {
  'use strict';

  var li_toastTimer = null;
  var li_videoId = parseInt(new URLSearchParams(window.location.search).get('id'), 10) || 0;
  var li_baseLikes = 0;
  var li_commentPage = 1;
  var li_commentSize = 5;
  var li_commentTotal = 0;
  var li_descFull = '';

  if (!li_videoId) {
    console.error('详情页缺少合法的 id 参数，已跳转到列表页');
    window.location.replace('./list.html');
    return;
  }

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

  /** 读取登录 token（兼容常见存储键） */
  function li_getToken() {
    var li_keys = ['li_token', 'token', 'li_user_token'];
    for (var li_i = 0; li_i < li_keys.length; li_i++) {
      var li_val = window.localStorage.getItem(li_keys[li_i]);
      if (li_val) return li_val;
    }
    try {
      var li_user = JSON.parse(window.localStorage.getItem('li_user') || 'null');
      if (li_user && (li_user.li_token || li_user.token)) return li_user.li_token || li_user.token;
    } catch (li_err) {
      console.error('读取登录信息失败：', li_err);
    }
    return '';
  }

  /** 读取布尔标记 */
  function li_getFlag(li_key) {
    return window.localStorage.getItem(li_key) === '1';
  }

  /** 写入布尔标记 */
  function li_setFlag(li_key, li_on) {
    if (li_on) window.localStorage.setItem(li_key, '1');
    else window.localStorage.removeItem(li_key);
  }

  /** 观看历史：最多 20 条，最新在前 */
  function li_saveHistory(li_video) {
    var li_history = [];
    try {
      li_history = JSON.parse(window.localStorage.getItem('li_history') || '[]');
      if (!Array.isArray(li_history)) li_history = [];
    } catch (li_err) {
      console.error('观看历史解析失败：', li_err);
      li_history = [];
    }
    var li_item = {
      li_id: li_video.li_id,
      li_title: li_video.li_title,
      li_cover: li_video.li_cover,
      li_author_name: li_video.li_author_name,
      li_views: li_video.li_views,
      li_duration: li_video.li_duration,
      li_time: Date.now()
    };
    li_history = li_history.filter(function (li_row) {
      return Number(li_row.li_id) !== Number(li_item.li_id);
    });
    li_history.unshift(li_item);
    window.localStorage.setItem('li_history', JSON.stringify(li_history.slice(0, 20)));
    console.log('[li_history] 已记录观看历史：', li_item.li_id, '共', li_history.slice(0, 20).length, '条');
  }

  /** UP 主头像加载失败时替换为圆形首字 */
  function li_bindAvatarFallback(li_imgEl, li_name) {
    li_imgEl.onerror = function () {
      li_imgEl.onerror = null;
      var li_txt = document.createElement('span');
      li_txt.className = 'li_dt_up-avatar li_dt_up-avatar--txt';
      li_txt.textContent = String(li_name || 'U').charAt(0);
      li_imgEl.parentNode.insertBefore(li_txt, li_imgEl);
      li_imgEl.style.display = 'none';
    };
  }

  /** 渲染详情主体 */
  function li_renderVideo(li_video) {
    li_baseLikes = Number(li_video.li_likes) || 0;
    var li_authorName = li_video.li_author_name || '未知UP主';

    document.title = li_video.li_title + ' | bilibili 模仿站 · 23001011029 李佳';
    document.getElementById('li_playerCover').src = li_img(li_video.li_cover);
    document.getElementById('li_playerCover').alt = li_video.li_title;
    document.getElementById('li_detailTitle').textContent = li_video.li_title;

    var li_stats = '<span><i class="iconfont icon-dianzan_kuai" aria-hidden="true"></i>' + li_count(li_video.li_views) + ' 播放</span>' +
      '<span>弹幕 ' + li_count(li_video.li_danmaku) + '</span>' +
      '<span>' + li_esc(li_video.li_created_at || '') + '</span>';
    if (li_video.li_category_name) {
      li_stats += '<span class="li_dt_tag">' + li_esc(li_video.li_category_name) + '</span>';
    }
    document.getElementById('li_detailStats').innerHTML = li_stats;

    li_descFull = li_video.li_desc || 'UP主很懒，还没有填写简介。';
    var li_descEl = document.getElementById('li_desc');
    li_descEl.textContent = li_descFull;
    li_descEl.classList.remove('li_dt_desc-text--open');

    var li_descToggle = document.getElementById('li_descToggle');
    li_descToggle.textContent = '展开更多';
    li_descToggle.hidden = li_descFull.length <= 80;
    li_descToggle.onclick = function () {
      var li_open = li_descEl.classList.toggle('li_dt_desc-text--open');
      li_descToggle.textContent = li_open ? '收起' : '展开更多';
    };

    var li_tags = String(li_video.li_tags || '').split(',').filter(function (li_tag) {
      return li_tag.trim();
    });
    var li_tagHtml = '';
    if (!li_tags.length) {
      li_tagHtml = '<span class="li_dt_tag">暂无标签</span>';
    } else {
      li_tags.forEach(function (li_tag) {
        li_tagHtml += '<span class="li_dt_tag">' + li_esc(li_tag.trim()) + '</span>';
      });
    }
    document.getElementById('li_tags').innerHTML = li_tagHtml;

    var li_upAvatar = document.getElementById('li_upAvatar');
    li_bindAvatarFallback(li_upAvatar, li_authorName);
    li_upAvatar.src = li_img(li_video.li_author_avatar || 'images/avatars/a1.jpg');
    li_upAvatar.alt = li_authorName + ' 的头像';

    var li_upName = document.getElementById('li_upName');
    li_upName.textContent = li_authorName;
    li_upName.title = li_authorName;

    var li_crumb = document.getElementById('li_breadcrumbTitle');
    li_crumb.textContent = li_video.li_title;
    li_crumb.title = li_video.li_title;

    var li_catLink = document.getElementById('li_breadcrumb');
    if (li_catLink && li_video.li_category_id) {
      li_catLink.querySelectorAll('a')[1].href = './list.html?category_id=' + encodeURIComponent(li_video.li_category_id);
    }

    li_refreshActions(li_video);
  }

  /** 刷新互动按钮状态与计数 */
  function li_refreshActions(li_video) {
    var li_likeOn = li_getFlag('li_like_' + li_videoId);
    var li_favOn = li_getFlag('li_fav_' + li_videoId);
    var li_coinOn = li_getFlag('li_coin_' + li_videoId);
    var li_shareOn = li_getFlag('li_share_' + li_videoId);
    var li_followKey = 'li_follow_' + li_video.li_author_id;
    var li_followOn = li_getFlag(li_followKey);

    var li_likeBtn = document.getElementById('li_likeBtn');
    var li_favBtn = document.getElementById('li_favBtn');
    var li_coinBtn = document.getElementById('li_coinBtn');
    var li_followBtn = document.getElementById('li_followBtn');

    li_likeBtn.classList.toggle('li_dt_act--on-b', li_likeOn);
    li_coinBtn.classList.toggle('li_dt_act--on-b', li_coinOn);
    li_favBtn.classList.toggle('li_dt_act--on-p', li_favOn);
    document.getElementById('li_shareBtn').classList.toggle('li_dt_act--on-b', li_shareOn);
    li_likeBtn.setAttribute('aria-pressed', li_likeOn ? 'true' : 'false');
    li_favBtn.setAttribute('aria-pressed', li_favOn ? 'true' : 'false');
    li_coinBtn.setAttribute('aria-pressed', li_coinOn ? 'true' : 'false');
    li_followBtn.setAttribute('aria-pressed', li_followOn ? 'true' : 'false');

    document.getElementById('li_likeLabel').textContent = '点赞 ' + li_count(li_baseLikes + (li_likeOn ? 1 : 0));
    document.getElementById('li_coinLabel').textContent = li_coinOn ? '已投币' : '投币';
    document.getElementById('li_favLabel').textContent = li_favOn ? '已收藏' : '收藏';

    li_followBtn.textContent = li_followOn ? '已关注' : '+ 关注';
    li_followBtn.classList.toggle('li_dt_follow--on', li_followOn);
  }

  /** 互动按钮事件（localStorage 持久化，与个人中心联动） */
  function li_bindActions(li_video) {
    document.getElementById('li_likeBtn').addEventListener('click', function () {
      var li_key = 'li_like_' + li_videoId;
      li_setFlag(li_key, !li_getFlag(li_key));
      li_refreshActions(li_video);
      li_toast(li_getFlag(li_key) ? '点赞成功' : '已取消点赞');
    });

    document.getElementById('li_favBtn').addEventListener('click', function () {
      var li_key = 'li_fav_' + li_videoId;
      li_setFlag(li_key, !li_getFlag(li_key));
      li_refreshActions(li_video);
      li_toast(li_getFlag(li_key) ? '已加入收藏' : '已取消收藏');
    });

    document.getElementById('li_coinBtn').addEventListener('click', function () {
      var li_key = 'li_coin_' + li_videoId;
      li_setFlag(li_key, !li_getFlag(li_key));
      li_refreshActions(li_video);
      li_toast(li_getFlag(li_key) ? '投币成功' : '已收回硬币');
    });

    document.getElementById('li_followBtn').addEventListener('click', function () {
      var li_key = 'li_follow_' + li_video.li_author_id;
      li_setFlag(li_key, !li_getFlag(li_key));
      li_refreshActions(li_video);
      li_toast(li_getFlag(li_key) ? '已关注该 UP 主' : '已取消关注');
    });

    document.getElementById('li_shareBtn').addEventListener('click', function () {
      var li_key = 'li_share_' + li_videoId;
      li_setFlag(li_key, !li_getFlag(li_key));
      li_refreshActions(li_video);
      li_toast(li_getFlag(li_key) ? '分享链接已复制（演示）' : '已取消分享');
    });

    document.getElementById('li_playerBtn').addEventListener('click', function () {
      li_toast('演示项目，暂不播放视频');
    });
  }

  /** 相关推荐（168×94 缩略图 + 两行标题 + UP 名/播放量） */
  function li_renderRelated(li_list) {
    var li_box = document.getElementById('li_relatedList');
    if (!li_list || !li_list.length) {
      li_box.innerHTML = '<p class="li_dt_cempty">暂无相关推荐</p>';
      return;
    }
    li_box.innerHTML = li_list.map(function (li_v) {
      return '<a class="li_dt_rel" href="./detail.html?id=' + encodeURIComponent(li_v.li_id) + '" title="' + li_esc(li_v.li_title) + '">' +
        '<span class="li_dt_rel-thumb"><img src="' + li_img(li_v.li_cover) + '" alt="' + li_esc(li_v.li_title) + '" loading="lazy"></span>' +
        '<span class="li_dt_rel-body">' +
        '<span class="li_dt_rel-title">' + li_esc(li_v.li_title) + '</span>' +
        '<span class="li_dt_rel-meta">' + li_esc(li_v.li_author_name || '未知UP主') + ' · ' + li_count(li_v.li_views) + ' 播放</span>' +
        '</span>' +
        '</a>';
    }).join('');
  }

  /** 评论空态 */
  function li_renderCommentEmpty() {
    document.getElementById('li_commentList').innerHTML =
      '<div class="li_dt_cempty">还没有评论，来抢沙发吧～</div>';
  }

  /** 渲染评论分页 */
  function li_renderCommentPagination(li_page, li_totalPages) {
    var li_box = document.getElementById('li_commentPagination');
    if (li_totalPages <= 1) {
      li_box.innerHTML = '';
      return;
    }
    var li_max = 7;
    var li_start = Math.max(1, li_page - 3);
    var li_end = Math.min(li_totalPages, li_start + li_max - 1);
    li_start = Math.max(1, li_end - li_max + 1);

    var li_html = '<button class="li_page-btn" type="button" data-li-cpage="' + (li_page - 1) + '"' + (li_page <= 1 ? ' disabled' : '') + '>上一页</button>';
    for (var li_p = li_start; li_p <= li_end; li_p++) {
      li_html += '<button class="li_page-btn' + (li_p === li_page ? ' li_page-btn--active' : '') + '" type="button" data-li-cpage="' + li_p + '">' + li_p + '</button>';
    }
    li_html += '<button class="li_page-btn" type="button" data-li-cpage="' + (li_page + 1) + '"' + (li_page >= li_totalPages ? ' disabled' : '') + '>下一页</button>';
    li_box.innerHTML = li_html;
  }

  /** 加载评论列表 */
  function li_loadComments(li_page) {
    li_commentPage = li_page || 1;
    var li_box = document.getElementById('li_commentList');
    li_box.innerHTML = '<div class="li_dt_cempty">评论加载中…</div>';

    li_api('/api/li_comment/list?video_id=' + li_videoId + '&page=' + li_commentPage + '&size=' + li_commentSize)
      .then(function (li_data) {
        var li_list = li_data.list || [];
        li_commentTotal = Number(li_data.total) || 0;
        document.getElementById('li_commentCount').textContent = String(li_commentTotal);

        if (!li_list.length) {
          li_renderCommentEmpty();
          li_renderCommentPagination(1, 1);
          return;
        }

        li_box.innerHTML = li_list.map(function (li_c) {
          return '<div class="li_dt_citem">' +
            '<img class="li_dt_cavatar" src="' + li_img(li_c.li_avatar || 'images/avatars/a1.jpg') + '" alt="用户头像" loading="lazy">' +
            '<div class="li_dt_cbody">' +
            '<div class="li_dt_cname">' + li_esc(li_c.li_nickname || '匿名用户') + '</div>' +
            '<div class="li_dt_ctext">' + li_esc(li_c.li_content) + '</div>' +
            '<div class="li_dt_cmeta">' +
            '<span>' + li_esc(li_c.li_created_at || '') + '</span>' +
            '<span class="li_dt_clike"><i class="iconfont icon-dianzan_kuai" aria-hidden="true"></i>0</span>' +
            '</div>' +
            '</div>' +
            '</div>';
        }).join('');

        li_renderCommentPagination(li_commentPage, Math.ceil(li_commentTotal / li_commentSize));
      })
      .catch(function (li_err) {
        console.error('评论列表加载失败：', li_err);
        li_box.innerHTML = '';
        li_renderCommentEmpty();
        li_toast('评论加载失败，请稍后重试');
      });
  }

  /** 评论错误提示 */
  function li_showCommentError(li_msg) {
    var li_el = document.getElementById('li_commentError');
    li_el.textContent = li_msg;
    li_el.hidden = !li_msg;
  }

  /** 评论发布 */
  function li_bindCommentForm() {
    var li_form = document.getElementById('li_commentForm');
    var li_input = document.getElementById('li_commentInput');
    var li_btn = document.getElementById('li_commentSubmit');

    li_form.addEventListener('submit', function (li_e) {
      li_e.preventDefault();
      var li_content = li_input.value.trim();

      if (!li_content) {
        li_showCommentError('评论内容不能为空');
        li_input.focus();
        return;
      }
      if (li_content.length > 200) {
        li_showCommentError('评论内容不能超过 200 个字符');
        return;
      }

      var li_token = li_getToken();
      if (!li_token) {
        li_showCommentError('请先登录后再发表评论');
        li_toast('请先登录后再发表评论');
        window.setTimeout(function () {
          window.location.href = './login.html';
        }, 700);
        return;
      }

      li_showCommentError('');
      li_btn.disabled = true;
      li_btn.textContent = '发布中…';

      fetch('/api/li_comment/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + li_token
        },
        body: JSON.stringify({ video_id: li_videoId, content: li_content })
      })
        .then(function (li_resp) {
          return li_resp.json().then(function (li_json) {
            console.log('[li_comment/add]', li_json);
            if (li_json.code !== 0) throw new Error(li_json.msg || '评论发布失败');
            return li_json.data;
          });
        })
        .then(function () {
          li_input.value = '';
          li_toast('评论发布成功');
          li_loadComments(1);
        })
        .catch(function (li_err) {
          console.error('评论发布失败：', li_err);
          li_showCommentError(li_err.message || '评论发布失败，请稍后重试');
          li_toast('评论发布失败');
        })
        .then(function () {
          li_btn.disabled = false;
          li_btn.textContent = '发布';
        });
    });

    document.addEventListener('click', function (li_e) {
      var li_target = li_e.target.closest('[data-li-cpage]');
      if (!li_target || li_target.disabled) return;
      var li_page = parseInt(li_target.getAttribute('data-li-cpage'), 10) || 1;
      if (li_page === li_commentPage) return;
      li_loadComments(li_page);
      document.getElementById('li_commentList').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /** AI 看点 */
  function li_bindAi() {
    var li_btn = document.getElementById('li_aiBtn');
    var li_text = document.getElementById('li_aiText');
    var li_source = document.getElementById('li_aiSource');

    li_btn.addEventListener('click', function () {
      li_btn.disabled = true;
      li_btn.textContent = '生成中…';
      li_text.textContent = '正在请求 AI 看点…';
      li_source.hidden = true;

      fetch('/api/li_llm/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ video_id: li_videoId })
      })
        .then(function (li_resp) {
          return li_resp.json().then(function (li_json) {
            console.log('[li_llm/summary]', li_json);
            if (li_json.code !== 0) throw new Error(li_json.msg || '生成 AI 看点失败');
            return li_json.data;
          });
        })
        .then(function (li_data) {
          li_text.textContent = li_data.summary || '暂无看点内容';
          li_source.textContent = li_data.source === 'llm' ? '来源：大模型' : '来源：本地摘要';
          li_source.hidden = false;
        })
        .catch(function (li_err) {
          console.error('AI 看点生成失败：', li_err);
          li_text.textContent = 'AI 看点生成失败，请稍后重试。';
          li_source.hidden = true;
          li_toast('AI 看点生成失败');
        })
        .then(function () {
          li_btn.disabled = false;
          li_btn.textContent = '重新生成';
        });
    });
  }

  /** 吸顶导航 + 返回顶部 + 搜索校验 */
  function li_initChrome() {
    var li_header = document.getElementById('li_bbHeader');
    var li_backtop = document.getElementById('li_backtop');
    var li_form = document.getElementById('li_searchForm');
    var li_input = document.getElementById('li_searchInput');

    function li_onScroll() {
      var li_y = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (li_header) li_header.classList.toggle('li_bb_header--stuck', li_y > 10);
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

  /** 加载详情 */
  function li_init() {
    li_initChrome();
    li_bindCommentForm();
    li_bindAi();

    li_api('/api/li_video/detail?id=' + li_videoId)
      .then(function (li_data) {
        var li_video = li_data.video;
        if (!li_video) throw new Error('视频不存在');

        li_renderVideo(li_video);
        li_bindActions(li_video);
        li_renderRelated(li_data.related || []);
        li_saveHistory(li_video);
        li_loadComments(1);

        console.log('[li_detail] 详情加载完成：', li_video.li_id, li_video.li_title);
      })
      .catch(function (li_err) {
        console.error('视频详情加载失败：', li_err);
        li_toast(li_err.message || '视频加载失败');
        window.setTimeout(function () {
          window.location.href = './list.html';
        }, 1200);
      });
  }

  li_init();
})();
