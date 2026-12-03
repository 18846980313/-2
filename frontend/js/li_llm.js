/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 看点实验室脚本（分区/视频选择、调用 /api/li_llm/summary、加载动画与结果展示）
 */
(function () {
  const li_API_CATEGORY = '/api/li_category/list';
  const li_API_LIST = '/api/li_video/list';
  const li_API_SUMMARY = '/api/li_llm/summary';

  const li_categorySelect = document.getElementById('li_categorySelect');
  const li_videoSelect = document.getElementById('li_videoSelect');
  const li_generateBtn = document.getElementById('li_generateBtn');
  const li_videoPreview = document.getElementById('li_videoPreview');
  const li_status = document.getElementById('li_status');
  const li_aiCard = document.getElementById('li_aiCard');
  const li_summaryText = document.getElementById('li_summaryText');
  const li_sourceTag = document.getElementById('li_sourceTag');
  const li_elapsed = document.getElementById('li_elapsed');
  const li_toast = document.getElementById('li_toast');

  let li_videos = [];
  let li_toastTimer = 0;
  let li_generating = false;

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

  /** 标题截断（用于下拉选项） */
  function li_shortTitle(li_title, li_max) {
    const li_text = String(li_title || '未命名视频');
    return li_text.length > li_max ? li_text.slice(0, li_max) + '…' : li_text;
  }

  /** 设置状态提示 */
  function li_setStatus(li_type, li_msg) {
    li_status.className = 'li_result li_result--' + li_type;
    if (li_type === 'loading') {
      li_status.innerHTML = '<span class="li_loading"></span> ' + li_escape(li_msg);
    } else {
      li_status.textContent = li_msg;
    }
  }

  /** 加载分区下拉 */
  async function li_loadCategories() {
    try {
      const li_resp = await fetch(li_API_CATEGORY, { method: 'GET' });
      const li_res = await li_resp.json();
      console.log('分区列表接口返回：', li_res);
      if (li_res.code !== 0 || !li_res.data) throw new Error(li_res.msg || '获取分区失败');

      const li_options = ['<option value="0">全部分区</option>'];
      (li_res.data.list || []).forEach(function (li_category) {
        li_options.push(
          '<option value="' + li_category.li_id + '">' +
          li_escape(li_category.li_icon || '') + ' ' + li_escape(li_category.li_name) +
          '</option>'
        );
      });
      li_categorySelect.innerHTML = li_options.join('');
    } catch (li_err) {
      console.error('加载分区失败：', li_err);
      li_showToast('分区加载失败，仍可选择全部视频');
    }
  }

  /** 根据当前分区加载视频下拉 */
  async function li_loadVideos() {
    const li_categoryId = parseInt(li_categorySelect.value, 10) || 0;
    let li_url = li_API_LIST + '?page=1&size=20';
    if (li_categoryId > 0) li_url += '&category_id=' + encodeURIComponent(li_categoryId);

    li_videoSelect.innerHTML = '<option value="">正在加载视频…</option>';
    li_videoPreview.innerHTML =
      '<img src="images/covers/c1.jpg" alt="视频封面">' +
      '<div><h4>正在加载视频列表…</h4><p>请稍候</p></div>';

    try {
      const li_resp = await fetch(li_url, { method: 'GET' });
      const li_res = await li_resp.json();
      console.log('视频列表接口返回：', li_res);
      if (li_res.code !== 0 || !li_res.data) throw new Error(li_res.msg || '获取视频列表失败');

      li_videos = li_res.data.list || [];
      if (!li_videos.length) {
        li_videoSelect.innerHTML = '<option value="">该分区暂无视频</option>';
        li_videoPreview.innerHTML =
          '<img src="images/covers/c1.jpg" alt="视频封面">' +
          '<div><h4>该分区暂无视频</h4><p>请切换其它分区再试</p></div>';
        li_setStatus('idle', '该分区暂无视频，请切换其它分区。');
        return;
      }

      li_videoSelect.innerHTML = li_videos.map(function (li_video) {
        return '<option value="' + li_video.li_id + '">' +
          li_escape(li_shortTitle(li_video.li_title, 34)) +
          '</option>';
      }).join('');

      li_renderPreview(li_videos[0]);
      li_setStatus('idle', '已选择 1 条视频，点击「生成 AI 看点」开始调用大模型。');
    } catch (li_err) {
      console.error('加载视频列表失败：', li_err);
      li_videoSelect.innerHTML = '<option value="">加载失败</option>';
      li_videoPreview.innerHTML =
        '<img src="images/covers/c1.jpg" alt="视频封面">' +
        '<div><h4>视频列表加载失败</h4><p>' + li_escape(li_err.message || '请检查后端服务') + '</p></div>';
      li_setStatus('error', '视频列表加载失败：' + (li_err.message || '请确认后端服务已启动'));
      li_showToast('视频列表加载失败');
    }
  }

  /** 根据视频 id 查找缓存数据 */
  function li_findVideo(li_id) {
    const li_target = String(li_id);
    for (let li_i = 0; li_i < li_videos.length; li_i += 1) {
      if (String(li_videos[li_i].li_id) === li_target) return li_videos[li_i];
    }
    return null;
  }

  /** 渲染已选视频预览 */
  function li_renderPreview(li_video) {
    if (!li_video) {
      li_videoPreview.innerHTML =
        '<img src="images/covers/c1.jpg" alt="视频封面">' +
        '<div><h4>暂无视频</h4><p>请稍后重试</p></div>';
      return;
    }

    li_videoPreview.innerHTML =
      '<img src="' + li_escape(li_video.li_cover || 'images/covers/c1.jpg') + '" alt="' + li_escape(li_video.li_title) + '">' +
      '<div>' +
      '<h4>' + li_escape(li_video.li_title) + '</h4>' +
      '<p>' + li_escape(li_video.li_author_name || '未知 UP 主') +
      ' · ' + li_escape(li_video.li_category_name || '综合') +
      ' · ' + li_formatCount(li_video.li_views) + ' 播放' +
      ' · 时长 ' + li_escape(li_video.li_duration || '--:--') + '</p>' +
      '<p>标签：' + li_escape(li_video.li_tags || '无') + '</p>' +
      '</div>';
  }

  /** 渲染 AI 摘要（逐行生成段落，保留换行） */
  function li_renderSummary(li_text, li_source, li_cost) {
    const li_lines = String(li_text || '').split(/\r?\n/);
    li_summaryText.innerHTML = '';
    li_lines.forEach(function (li_line) {
      const li_p = document.createElement('p');
      li_p.textContent = li_line || '\u00A0';
      li_summaryText.appendChild(li_p);
    });

    li_sourceTag.textContent = li_source === 'llm' ? '大模型' : '本地降级';
    li_elapsed.textContent = String(li_cost);
    li_aiCard.hidden = false;
    li_aiCard.classList.add('li_fade-in');
  }

  /** 生成 AI 看点 */
  async function li_handleGenerate() {
    if (li_generating) return;
    const li_videoId = parseInt(li_videoSelect.value, 10);
    if (!li_videoId) {
      li_setStatus('error', '请先选择一条视频，再生成 AI 看点。');
      li_showToast('请先选择视频');
      return;
    }

    const li_video = li_findVideo(li_videoId);
    if (li_video) li_renderPreview(li_video);

    li_generating = true;
    li_generateBtn.disabled = true;
    li_generateBtn.innerHTML = '<span class="li_loading"></span> 生成中…';
    li_aiCard.hidden = true;
    li_setStatus('loading', '正在生成 AI 看点，请稍候（最长约 10 秒）…');

    const li_start = window.performance && window.performance.now ? window.performance.now() : Date.now();

    try {
      const li_resp = await fetch(li_API_SUMMARY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ video_id: li_videoId })
      });
      const li_res = await li_resp.json();
      console.log('AI 看点接口返回：', li_res);

      if (li_res.code !== 0 || !li_res.data) {
        throw new Error(li_res.msg || '生成失败，请稍后重试');
      }

      const li_end = window.performance && window.performance.now ? window.performance.now() : Date.now();
      const li_cost = Math.max(1, Math.round(li_end - li_start));
      li_renderSummary(li_res.data.summary, li_res.data.source, li_cost);
      li_setStatus('success', 'AI 看点生成完成，用时 ' + li_cost + ' ms，来源：' +
        (li_res.data.source === 'llm' ? '大模型' : '本地降级'));
      li_showToast('AI 看点生成完成');
    } catch (li_err) {
      console.error('生成 AI 看点失败：', li_err);
      const li_msg = li_err.message || '网络异常，请稍后重试';
      li_setStatus('error', '生成失败：' + li_msg);
      li_showToast('生成失败：' + li_msg);
    } finally {
      li_generating = false;
      li_generateBtn.disabled = false;
      li_generateBtn.innerHTML = '<span class="iconfont icon-dianzan_kuai"></span> 生成 AI 看点';
    }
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

  li_categorySelect.addEventListener('change', li_loadVideos);
  li_videoSelect.addEventListener('change', function () {
    const li_video = li_findVideo(li_videoSelect.value);
    li_renderPreview(li_video);
    if (li_video) {
      li_setStatus('idle', '已选择《' + li_shortTitle(li_video.li_title, 24) + '》，点击「生成 AI 看点」。');
    }
  });
  li_generateBtn.addEventListener('click', li_handleGenerate);

  window.addEventListener('scroll', function () {
    const li_topbar = document.getElementById('li_topbar');
    if (!li_topbar) return;
    li_topbar.classList.toggle('li_topbar--stuck', window.scrollY > 10);
  });

  li_updateNavUser();
  li_loadCategories();
  li_loadVideos();
  console.log('AI 看点实验室加载完成：23001011029 李佳');
})();
