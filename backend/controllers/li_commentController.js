/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：前台评论接口控制器（列表、发布）
 */
const li_commentModel = require('../models/li_commentModel');
const li_videoModel = require('../models/li_videoModel');
const { li_pageParams, li_toPositiveInt } = require('../models/li_baseModel');
const { li_ok, li_fail, li_badRequest } = require('../utils/li_response');

// GET /api/li_comment/list?video_id=1&page=1&size=10
async function li_list(req, res) {
  const li_videoId = li_toPositiveInt(req.query.video_id);
  if (!li_videoId) return li_badRequest(res, '视频 ID 不合法');

  const { li_page, li_size } = li_pageParams(req.query, 10);
  const li_data = await li_commentModel.li_listByVideo(li_videoId, li_page, li_size);

  return li_ok(res, {
    total: li_data.total,
    list: li_data.list,
    page: li_page,
    size: li_size,
    video_id: li_videoId
  }, '获取评论列表成功');
}

// POST /api/li_comment/add（需 token）{ video_id, content }
async function li_add(req, res) {
  const li_body = req.body || {};
  const li_videoId = li_toPositiveInt(li_body.video_id);
  const li_content = String(li_body.content || '').trim();

  if (!li_videoId) return li_badRequest(res, '视频 ID 不合法');
  if (!li_content) return li_badRequest(res, '评论内容不能为空');
  if (li_content.length > 200) return li_badRequest(res, '评论内容不能超过 200 个字符');

  const li_video = await li_videoModel.li_detailById(li_videoId);
  if (!li_video) return li_fail(res, '视频不存在', 1, 404);

  const li_id = await li_commentModel.li_create(li_videoId, req.li_user.li_id, li_content);
  const li_comment = await li_commentModel.li_findById(li_id);

  console.log('[li_comment] 新增评论：li_id=', li_id, 'video_id=', li_videoId, 'user_id=', req.li_user.li_id);
  return li_ok(res, li_comment, '评论发布成功');
}

module.exports = { li_list, li_add };
