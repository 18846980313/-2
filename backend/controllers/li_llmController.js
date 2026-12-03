/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 看点摘要接口：优先调用 .env 配置的大模型，失败或未配置时使用本地降级摘要
 */
const li_videoModel = require('../models/li_videoModel');
const { li_toPositiveInt } = require('../models/li_baseModel');
const { li_ok, li_fail, li_badRequest } = require('../utils/li_response');

const LI_LLM_TIMEOUT = 10000;

// 数字友好展示（播放量等）
function li_formatCount(li_num) {
  const li_n = Number(li_num) || 0;
  if (li_n >= 10000) return (li_n / 10000).toFixed(1).replace(/\.0$/, '') + ' 万';
  return String(li_n);
}

// 本地降级摘要：3~4 条要点 + 一句总结
function li_buildLocalSummary(li_video) {
  const li_tags = String(li_video.li_tags || '')
    .split(',')
    .map((li_tag) => li_tag.trim())
    .filter(Boolean);
  const li_desc = String(li_video.li_desc || '').replace(/\s+/g, ' ').trim();
  const li_title = String(li_video.li_title || '').trim();
  const li_category = li_video.li_category_name || '综合';

  const li_points = [];
  li_points.push(`· 主题聚焦：${li_title}`);
  li_points.push(`· 所属分区：${li_category}${li_tags.length ? '，标签：' + li_tags.slice(0, 4).join(' / ') : ''}`);
  if (li_desc) {
    li_points.push(`· 内容简介：${li_desc.length > 60 ? li_desc.slice(0, 60) + '……' : li_desc}`);
  }
  li_points.push(
    `· 互动热度：播放 ${li_formatCount(li_video.li_views)}，弹幕 ${li_formatCount(li_video.li_danmaku)}，点赞 ${li_formatCount(li_video.li_likes)}`
  );

  const li_shortTitle = li_title.length > 20 ? li_title.slice(0, 20) + '…' : li_title;
  const li_conclusion = `一句话总结：想快速了解《${li_shortTitle}》的核心内容，这条视频值得一看。`;

  return `AI 看点（本地生成）\n${li_points.join('\n')}\n\n${li_conclusion}`;
}

// 调用 OpenAI 兼容的 chat/completions 接口，10 秒超时
async function li_callLlm(li_video) {
  const li_apiKey = process.env.LLM_API_KEY || '';
  const li_apiUrl = process.env.LLM_API_URL || '';
  if (!li_apiKey || !li_apiUrl) return null;

  const li_controller = new AbortController();
  const li_timer = setTimeout(() => li_controller.abort(), LI_LLM_TIMEOUT);

  const li_messages = [
    { role: 'system', content: '你是哔哩哔哩的视频内容助理，擅长用简洁的中文提炼视频看点。' },
    {
      role: 'user',
      content: [
        `视频标题：${li_video.li_title}`,
        `所属分区：${li_video.li_category_name || '综合'}`,
        `视频简介：${li_video.li_desc || '（无简介）'}`,
        `视频标签：${li_video.li_tags || '（无标签）'}`,
        '',
        '请输出 3-4 条看点，每条以「· 」开头且不超过 30 字，最后另起一行用「一句话总结：」开头写一句总结。不要使用 Markdown 标题。'
      ].join('\n')
    }
  ];

  const li_body = { messages: li_messages, temperature: 0.7 };
  if (process.env.LLM_MODEL) li_body.model = process.env.LLM_MODEL;

  try {
    const li_resp = await fetch(li_apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${li_apiKey}`
      },
      body: JSON.stringify(li_body),
      signal: li_controller.signal
    });

    if (!li_resp.ok) throw new Error('大模型接口返回状态 ' + li_resp.status);

    const li_json = await li_resp.json();
    const li_content = li_json
      && li_json.choices
      && li_json.choices[0]
      && li_json.choices[0].message
      && li_json.choices[0].message.content;

    if (!li_content || !String(li_content).trim()) throw new Error('大模型返回内容为空');
    return String(li_content).trim();
  } finally {
    clearTimeout(li_timer);
  }
}

// POST /api/li_llm/summary { video_id }
async function li_summary(req, res) {
  const li_videoId = li_toPositiveInt((req.body || {}).video_id);
  if (!li_videoId) return li_badRequest(res, '视频 ID 不合法');

  const li_video = await li_videoModel.li_detailById(li_videoId);
  if (!li_video) return li_fail(res, '视频不存在', 1, 404);

  let li_summaryText = '';
  let li_source = 'local';

  try {
    const li_llmText = await li_callLlm(li_video);
    if (li_llmText) {
      li_summaryText = li_llmText;
      li_source = 'llm';
    }
  } catch (li_err) {
    // 仅打印错误信息，不输出密钥与请求头
    console.warn('[li_llm] 调用大模型失败，降级本地摘要：', li_err.message);
  }

  if (!li_summaryText) {
    li_summaryText = li_buildLocalSummary(li_video);
    li_source = 'local';
  }

  console.log('[li_llm] 摘要生成完成：video_id=', li_videoId, 'source=', li_source);
  return li_ok(res, { summary: li_summaryText, source: li_source }, '生成 AI 看点成功');
}

module.exports = { li_summary };
