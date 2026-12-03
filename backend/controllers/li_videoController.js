/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：前台视频接口控制器（列表、详情、搜索、排行）
 */
const li_videoModel = require('../models/li_videoModel');
const { li_pageParams, li_toPositiveInt } = require('../models/li_baseModel');
const { li_ok, li_fail, li_badRequest } = require('../utils/li_response');

// GET /api/li_video/list?page=1&size=8&category_id=&sort=latest|views
async function li_list(req, res) {
  const { li_page, li_size } = li_pageParams(req.query, 8);
  const li_categoryId = li_toPositiveInt(req.query.category_id);
  const li_sort = req.query.sort === 'views' ? 'views' : 'latest';

  const li_data = await li_videoModel.li_list({ li_page, li_size, li_categoryId, li_sort });
  console.log('[li_video] 列表查询：', { page: li_page, size: li_size, category_id: li_categoryId, sort: li_sort, total: li_data.total });

  return li_ok(res, { total: li_data.total, list: li_data.list, page: li_page, size: li_size }, '获取视频列表成功');
}

// GET /api/li_video/detail?id=3
async function li_detail(req, res) {
  const li_id = li_toPositiveInt(req.query.id);
  if (!li_id) return li_badRequest(res, '视频 ID 不合法');

  const li_video = await li_videoModel.li_detailById(li_id);
  if (!li_video) return li_fail(res, '视频不存在', 1, 404);

  const li_related = await li_videoModel.li_related(li_video.li_category_id, li_id, 6);

  const li_data = {
    video: {
      ...li_video,
      li_author: {
        li_id: li_video.li_author_id,
        li_nickname: li_video.li_author_name,
        li_avatar: li_video.li_author_avatar
      }
    },
    related: li_related
  };

  return li_ok(res, li_data, '获取视频详情成功');
}

// GET /api/li_video/search?kw=xxx&page=1&size=8
async function li_search(req, res) {
  const li_kw = String(req.query.kw || '').trim();
  const { li_page, li_size } = li_pageParams(req.query, 8);

  if (!li_kw) {
    return li_ok(res, { total: 0, list: [], page: li_page, size: li_size, kw: '' }, '请输入搜索关键词');
  }

  const li_data = await li_videoModel.li_search(li_kw, li_page, li_size);
  console.log('[li_video] 搜索：', { kw: li_kw, total: li_data.total });

  return li_ok(res, { total: li_data.total, list: li_data.list, page: li_page, size: li_size, kw: li_kw }, '搜索成功');
}

// GET /api/li_video/ranking?limit=10&category_id=
async function li_ranking(req, res) {
  let li_limit = parseInt(req.query.limit, 10) || 10;
  li_limit = Math.min(Math.max(li_limit, 1), 50);
  const li_categoryId = li_toPositiveInt(req.query.category_id);

  const li_list = await li_videoModel.li_ranking(li_limit, li_categoryId);
  return li_ok(res, { list: li_list, limit: li_limit, category_id: li_categoryId || null }, '获取播放量排行成功');
}

module.exports = { li_list, li_detail, li_search, li_ranking };
