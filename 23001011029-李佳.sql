-- 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
-- 说明：哔哩哔哩模仿站数据库导出脚本（仅含结构与测试数据，不含数据库连接凭据）
-- 使用方式：mysql -u 用户名 -p < 23001011029-李佳.sql

CREATE DATABASE IF NOT EXISTS li_bilibili DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE li_bilibili;

SET NAMES utf8mb4;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS li_comment;
DROP TABLE IF EXISTS li_video;
DROP TABLE IF EXISTS li_user;
DROP TABLE IF EXISTS li_category;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE li_user (
  li_id INT NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  li_username VARCHAR(50) NOT NULL COMMENT '登录用户名',
  li_password VARCHAR(255) NOT NULL COMMENT '登录密码（bcrypt 哈希）',
  li_nickname VARCHAR(50) NOT NULL DEFAULT '' COMMENT '昵称',
  li_avatar VARCHAR(255) NOT NULL DEFAULT '' COMMENT '头像地址',
  li_email VARCHAR(100) NOT NULL DEFAULT '' COMMENT '邮箱',
  li_role VARCHAR(20) NOT NULL DEFAULT 'user' COMMENT '角色 admin/user',
  li_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (li_id),
  UNIQUE KEY uk_li_user_username (li_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='li_用户表';

CREATE TABLE li_category (
  li_id INT NOT NULL AUTO_INCREMENT COMMENT '分区ID',
  li_name VARCHAR(50) NOT NULL COMMENT '分区名称',
  li_slug VARCHAR(50) NOT NULL COMMENT '分区英文标识',
  li_icon VARCHAR(100) NOT NULL DEFAULT '' COMMENT '图标（iconfont 类名或 emoji）',
  li_sort INT NOT NULL DEFAULT 0 COMMENT '排序值',
  PRIMARY KEY (li_id),
  UNIQUE KEY uk_li_category_slug (li_slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='li_分区表';

CREATE TABLE li_video (
  li_id INT NOT NULL AUTO_INCREMENT COMMENT '视频ID',
  li_title VARCHAR(200) NOT NULL COMMENT '视频标题',
  li_cover VARCHAR(255) NOT NULL DEFAULT '' COMMENT '封面地址',
  li_desc TEXT COMMENT '视频简介',
  li_category_id INT NOT NULL COMMENT '所属分区ID',
  li_author_id INT NOT NULL COMMENT '作者（用户）ID',
  li_views INT NOT NULL DEFAULT 0 COMMENT '播放量',
  li_likes INT NOT NULL DEFAULT 0 COMMENT '点赞数',
  li_danmaku INT NOT NULL DEFAULT 0 COMMENT '弹幕数',
  li_duration VARCHAR(20) NOT NULL DEFAULT '' COMMENT '时长（如 12:30）',
  li_tags VARCHAR(255) NOT NULL DEFAULT '' COMMENT '标签（逗号分隔）',
  li_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  PRIMARY KEY (li_id),
  KEY idx_li_video_category (li_category_id),
  KEY idx_li_video_author (li_author_id),
  KEY idx_li_video_created (li_created_at),
  CONSTRAINT fk_li_video_category FOREIGN KEY (li_category_id) REFERENCES li_category (li_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_li_video_author FOREIGN KEY (li_author_id) REFERENCES li_user (li_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='li_视频表';

CREATE TABLE li_comment (
  li_id INT NOT NULL AUTO_INCREMENT COMMENT '评论ID',
  li_video_id INT NOT NULL COMMENT '视频ID',
  li_user_id INT NOT NULL COMMENT '评论用户ID',
  li_content VARCHAR(500) NOT NULL COMMENT '评论内容',
  li_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  PRIMARY KEY (li_id),
  KEY idx_li_comment_video (li_video_id),
  KEY idx_li_comment_user (li_user_id),
  CONSTRAINT fk_li_comment_video FOREIGN KEY (li_video_id) REFERENCES li_video (li_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_li_comment_user FOREIGN KEY (li_user_id) REFERENCES li_user (li_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='li_评论表';

INSERT INTO li_user (li_username, li_password, li_nickname, li_avatar, li_email, li_role, li_created_at) VALUES
('admin', '$2b$10$Q4R4qxPgDHgGqDRWdQpaYuOGhpp52FHG.78ueaQv7c0N0mW48ee5.', '管理员', 'images/avatars/a1.jpg', 'admin@li-bilibili.com', 'admin', '2026-11-20 09:00:00'),
('laofanqie', '$2b$10$Q4R4qxPgDHgGqDRWdQpaYuOGhpp52FHG.78ueaQv7c0N0mW48ee5.', '老番茄的搬运工', 'images/avatars/a1.jpg', 'laofanqie@li-bilibili.com', 'user', '2026-11-21 10:20:00'),
('liangfeng', '$2b$10$Q4R4qxPgDHgGqDRWdQpaYuOGhpp52FHG.78ueaQv7c0N0mW48ee5.', '凉风Kaze的课代表', 'images/avatars/a1.jpg', 'liangfeng@li-bilibili.com', 'user', '2026-11-22 14:35:00'),
('xiaoxianruo', '$2b$10$Q4R4qxPgDHgGqDRWdQpaYuOGhpp52FHG.78ueaQv7c0N0mW48ee5.', '一只小仙若', 'images/avatars/a1.jpg', 'xiaoxianruo@li-bilibili.com', 'user', '2026-11-23 19:05:00'),
('yingpin', '$2b$10$Q4R4qxPgDHgGqDRWdQpaYuOGhpp52FHG.78ueaQv7c0N0mW48ee5.', '影视飓风的器材党', 'images/avatars/a1.jpg', 'yingpin@li-bilibili.com', 'user', '2026-11-24 08:45:00'),
('erciyuan', '$2b$10$Q4R4qxPgDHgGqDRWdQpaYuOGhpp52FHG.78ueaQv7c0N0mW48ee5.', '二次元老阿姨', 'images/avatars/a1.jpg', 'erciyuan@li-bilibili.com', 'user', '2026-11-25 21:30:00'),
('jianpanxia', '$2b$10$Q4R4qxPgDHgGqDRWdQpaYuOGhpp52FHG.78ueaQv7c0N0mW48ee5.', '键盘侠克星', 'images/avatars/a1.jpg', 'jianpanxia@li-bilibili.com', 'user', '2026-11-26 11:15:00'),
('shenyeti', '$2b$10$Q4R4qxPgDHgGqDRWdQpaYuOGhpp52FHG.78ueaQv7c0N0mW48ee5.', '深夜刷题人', 'images/avatars/a1.jpg', 'shenyeti@li-bilibili.com', 'user', '2026-11-27 23:50:00'),
('ballet', '$2b$10$Q4R4qxPgDHgGqDRWdQpaYuOGhpp52FHG.78ueaQv7c0N0mW48ee5.', '芭蕾小胖妞', 'images/avatars/a1.jpg', 'ballet@li-bilibili.com', 'user', '2026-11-28 09:25:00');

INSERT INTO li_category (li_name, li_slug, li_icon, li_sort) VALUES
('动画', 'donghua', '🎬', 1),
('游戏', 'youxi', '🎮', 2),
('知识', 'zhishi', '📚', 3),
('音乐', 'yinyue', '🎵', 4),
('影视', 'yingshi', '🎞️', 5),
('科技', 'keji', '💻', 6),
('生活', 'shenghuo', '🍜', 7),
('鬼畜', 'guichu', '😂', 8);

INSERT INTO li_video (li_title, li_cover, li_desc, li_category_id, li_author_id, li_views, li_likes, li_danmaku, li_duration, li_tags, li_created_at) VALUES
('【4K】这可能是今年最好看的国创动画！《灵笼》第二季名场面合集', 'images/covers/c1.jpg', '耗时两个月重看三遍，把《灵笼》第二季最燃的镜头全部剪在一起。4K 60 帧画质，建议开启全屏和耳机，跟着马克一起冲向地面。', 1, 2, 1286000, 86000, 24300, '12:36', '国创,灵笼,4K,燃向', '2026-12-02 20:15:00'),
('30 分钟看懂 Web 前端工程化：从脚手架到 CI/CD', 'images/covers/c2.jpg', '期末项目总是越写越乱？这期视频用一条完整的流水线讲清楚脚手架、模块化、构建工具、代码规范和自动化部署，附送一份可直接套用的工程化模板。', 6, 3, 865000, 52000, 5600, '31:08', '前端,工程化,Vite,CI/CD', '2026-11-30 19:40:00'),
('【全程高能】用 Python 爬取全网番剧评分并做可视化分析', 'images/covers/c3.jpg', '写了个小爬虫把近五年的番剧评分抓下来，用 ECharts 做了趋势和分布图，顺便聊聊数据清洗里踩过的坑。代码已开源，初学者也能跑通。', 3, 4, 432000, 31000, 3100, '18:45', 'Python,爬虫,数据可视化,番剧', '2026-11-25 21:05:00'),
('【钢琴】《原神》璃月主题曲钢琴改编，听完想去璃月旅行', 'images/covers/c4.jpg', '把璃月主题曲改编成了钢琴独奏版本，加入了一点古筝的织体。录制于深夜的琴房，希望你喜欢这份安静。', 4, 5, 978000, 74000, 8900, '04:52', '原神,钢琴,纯音乐,璃月', '2026-11-22 18:30:00'),
('一个人用 30 天改造 8 平米出租屋｜独居生活记录', 'images/covers/c5.jpg', '预算三千块，把一间采光很差的出租屋改造成能安心生活和拍视频的小窝。记录了测量、刷墙、软装的全过程，也记录了独居第三年的心情。', 7, 6, 521000, 39000, 3400, '15:38', '生活,出租屋改造,独居,vlog', '2026-12-01 11:00:00'),
('【硬核】从零手搓一个贪吃蛇 AI，全程代码讲解', 'images/covers/c6.jpg', '不用任何机器学习框架，纯手写 BFS 和 A* 算法，让贪吃蛇自己通关。视频里完整演示了从思路到落地的全过程，适合刚学完数据结构的朋友。', 2, 7, 689000, 47000, 6700, '26:17', '游戏,算法,贪吃蛇,编程', '2026-11-27 22:10:00'),
('《甄嬛传》十大名场面盘点，第一名毫无悬念', 'images/covers/c7.jpg', '重温了十几遍《甄嬛传》，选出我心中最有分量的十个名场面。每一个镜头都值得反复品味，评论区欢迎补充你的意难平。', 5, 8, 1520000, 96000, 31200, '22:09', '影视,甄嬛传,盘点,名场面', '2026-12-03 09:30:00'),
('【鬼畜】当老板开会时突然开始念 Rap，全公司都绷不住了', 'images/covers/c8.jpg', '把老板的会议录音重新编曲，做成了一首职场说唱。温馨提示：请在戴耳机的情况下观看，不要在工位外放。', 8, 9, 2340000, 158000, 45600, '03:28', '鬼畜,职场,说唱,搞笑', '2026-11-29 12:45:00'),
('【知识】为什么熬夜越熬越清醒？聊聊褪黑素与生物钟', 'images/covers/c1.jpg', '从褪黑素分泌、光照刺激和昼夜节律三个角度，解释为什么深夜刷手机反而越来越精神，并给出三个可执行的调整建议。', 3, 2, 743000, 58000, 5200, '13:56', '知识,熬夜,生物钟,健康', '2026-11-19 23:20:00'),
('两千块和六千块的机械键盘，差距到底在哪？', 'images/covers/c2.jpg', '拆了三把不同价位的机械键盘，从轴体、键帽、卫星轴到 PCB 逐一对比，帮你在预算内选到最适合自己的那一把。', 6, 3, 356000, 21000, 2800, '14:05', '科技,键盘,外设,评测', '2026-10-28 20:00:00'),
('【原神】5.2 版本全角色强度榜，这次真的变天了', 'images/covers/c3.jpg', '结合 5.2 版本的新角色和深渊环境，重新排了一遍输出与辅助的强度梯度，并给出平民玩家的抽取建议。', 2, 4, 1120000, 68000, 18400, '17:42', '原神,版本更新,强度榜,攻略', '2026-11-08 19:10:00'),
('原创手绘短片《山海邮局》：送给每个离开故乡的人', 'images/covers/c4.jpg', '全片手绘完成，讲一个在山海之间送信的女孩。制作周期四个月，感谢每一位帮忙配音和配乐的朋友。', 1, 5, 612000, 51000, 7800, '09:41', '动画,原创短片,手绘,治愈', '2026-11-12 21:50:00');

INSERT INTO li_comment (li_video_id, li_user_id, li_content, li_created_at) VALUES
(1, 2, '剪辑节奏太舒服了，最后那个长镜头直接看哭。', '2026-12-02 21:00:00'),
(1, 3, '已经三刷了，4K 画质确实顶，建议出个纯享版。', '2026-12-02 22:12:00'),
(2, 4, '工程化这块终于有人讲人话了，模板已 Star。', '2026-12-01 20:30:00'),
(2, 8, '想问一下 CI 那部分用 GitHub Actions 还是 Jenkins 更适合课程项目？', '2026-12-02 09:18:00'),
(3, 6, '爬虫部分能再讲细一点吗？想拿来分析自己追的番。', '2026-11-30 22:00:00'),
(4, 5, '钢琴声一出来鸡皮疙瘩就起来了，循环了一整晚。', '2026-11-29 19:20:00'),
(5, 9, '预算表能分享一下吗？最近也准备改造出租屋。', '2026-12-02 12:40:00'),
(6, 7, 'A* 的启发函数讲得很清楚，作业就按这个思路写。', '2026-11-27 23:30:00'),
(7, 3, '十大名场面里居然有我心中的第一名，满意离开。', '2026-12-03 10:20:00'),
(8, 8, '在图书馆看这个差点笑出声，憋得好辛苦。', '2026-12-01 13:50:00'),
(6, 2, '建议下期手搓一个自动寻路的俄罗斯方块。', '2026-11-28 00:10:00'),
(4, 4, '这个改编版本的和弦走向很讲究，求个谱子。', '2026-11-30 21:15:00');
