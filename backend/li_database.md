# 数据库变更记录（23001011029 李佳）

> 规则：每次建表、改表或插入数据后，按执行顺序追加 SQL 语句（含测试数据 INSERT），
> 仅凭本文件即可在新机器上完整重建数据库。
> 连接信息见 `backend/.env`（`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`）。

## 2026-11-30 14:45 创建数据库

```sql
CREATE DATABASE IF NOT EXISTS li_bilibili DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
```

## 2026-12-03 13:55 创建业务表并写入测试数据

> 说明：用户密码使用 crypto.scryptSync(password, salt, 64) 加盐哈希，存储格式为 saltHex:hashHex；测试账号 admin 及 8 个普通用户密码均为 123456。

```sql
-- 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
SET NAMES utf8mb4;

DROP TABLE IF EXISTS li_comment;
DROP TABLE IF EXISTS li_video;
DROP TABLE IF EXISTS li_user;
DROP TABLE IF EXISTS li_category;

CREATE TABLE li_category (
  id INT NOT NULL AUTO_INCREMENT COMMENT '分区ID',
  name VARCHAR(50) NOT NULL COMMENT '分区名称',
  slug VARCHAR(50) NOT NULL COMMENT '分区英文标识',
  icon VARCHAR(50) NOT NULL DEFAULT '' COMMENT '图标类名',
  sort INT NOT NULL DEFAULT 0 COMMENT '排序值',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_li_category_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='li_分区表';

CREATE TABLE li_video (
  id INT NOT NULL AUTO_INCREMENT COMMENT '视频ID',
  cid INT NOT NULL COMMENT '所属分区ID',
  title VARCHAR(200) NOT NULL COMMENT '视频标题',
  cover VARCHAR(255) NOT NULL DEFAULT '' COMMENT '封面地址',
  up_name VARCHAR(50) NOT NULL DEFAULT '' COMMENT 'UP主名称',
  up_avatar VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'UP主头像',
  views INT NOT NULL DEFAULT 0 COMMENT '播放量',
  danmaku INT NOT NULL DEFAULT 0 COMMENT '弹幕数',
  duration VARCHAR(20) NOT NULL DEFAULT '' COMMENT '时长',
  pub_date DATE DEFAULT NULL COMMENT '发布日期',
  description TEXT COMMENT '视频简介',
  tags VARCHAR(255) NOT NULL DEFAULT '' COMMENT '标签（逗号分隔）',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态 1上架 0下架',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_li_video_cid (cid),
  KEY idx_li_video_title (title)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='li_视频表';

CREATE TABLE li_user (
  id INT NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  username VARCHAR(50) NOT NULL COMMENT '登录用户名',
  password VARCHAR(255) NOT NULL COMMENT '密码（saltHex:hashHex）',
  nickname VARCHAR(50) NOT NULL DEFAULT '' COMMENT '昵称',
  avatar VARCHAR(255) NOT NULL DEFAULT '' COMMENT '头像地址',
  email VARCHAR(100) NOT NULL DEFAULT '' COMMENT '邮箱',
  role VARCHAR(20) NOT NULL DEFAULT 'user' COMMENT '角色 admin/user',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_li_user_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='li_用户表';

CREATE TABLE li_comment (
  id INT NOT NULL AUTO_INCREMENT COMMENT '评论ID',
  vid INT NOT NULL COMMENT '视频ID',
  user_id INT NOT NULL COMMENT '用户ID',
  username VARCHAR(50) NOT NULL DEFAULT '' COMMENT '评论用户名',
  avatar VARCHAR(255) NOT NULL DEFAULT '' COMMENT '评论头像',
  content VARCHAR(500) NOT NULL COMMENT '评论内容',
  like_count INT NOT NULL DEFAULT 0 COMMENT '点赞数',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_li_comment_vid (vid)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='li_评论表';

INSERT INTO li_category (name, slug, icon, sort, created_at) VALUES
('番剧', 'fanju', 'icon-fanju', 1, '2026-11-20 10:00:00'),
('国创', 'guochuang', 'icon-guochuang', 2, '2026-11-20 10:01:00'),
('动画', 'donghua', 'icon-donghua', 3, '2026-11-20 10:02:00'),
('音乐', 'yinyue', 'icon-yinyue', 4, '2026-11-20 10:03:00'),
('舞蹈', 'wudao', 'icon-wudao', 5, '2026-11-20 10:04:00'),
('游戏', 'youxi', 'icon-youxi', 6, '2026-11-20 10:05:00'),
('知识', 'zhishi', 'icon-zhishi', 7, '2026-11-20 10:06:00'),
('科技', 'keji', 'icon-keji', 8, '2026-11-20 10:07:00'),
('生活', 'shenghuo', 'icon-shenghuo', 9, '2026-11-20 10:08:00'),
('影视', 'yingshi', 'icon-yingshi', 10, '2026-11-20 10:09:00'),
('鬼畜', 'guichu', 'icon-guichu', 11, '2026-11-20 10:10:00'),
('时尚', 'shishang', 'icon-shishang', 12, '2026-11-20 10:11:00');

INSERT INTO li_video (cid, title, cover, up_name, up_avatar, views, danmaku, duration, pub_date, description, tags, status, created_at) VALUES
(2, '【4K】这可能是今年最好看的国创动画！《灵笼》第二季名场面合集', '/images/covers/c1.jpg', '影视飓风', '/images/avatars/a1.jpg', 1286000, 24300, '12:36', '2026-11-28', '耗时两个月重看三遍，把《灵笼》第二季最燃的镜头全部剪在一起。4K 60 帧画质，建议开启全屏和耳机，跟着马克一起冲向地面。', '国创,灵笼,4K,燃向', 1, '2026-12-02 20:15:00'),
(8, '30 分钟看懂 Web 前端工程化：从脚手架到 CI/CD', '/images/covers/c2.jpg', '老师好我叫何同学', '/images/avatars/a2.jpg', 865000, 5600, '31:08', '2026-11-30', '期末项目总是越写越乱？这期视频用一条完整的流水线讲清楚脚手架、模块化、构建工具、代码规范和自动化部署，附送一份可直接套用的工程化模板。', '前端,工程化,Webpack,Vite', 1, '2026-12-01 19:40:00'),
(8, '【全程高能】用 Python 爬取全网番剧评分并做可视化分析', '/images/covers/c3.jpg', '稚晖君', '/images/avatars/a3.jpg', 432000, 3100, '18:45', '2026-11-25', '写了个小爬虫把近五年的番剧评分抓下来，用 ECharts 做了趋势和分布图，顺便聊聊数据清洗里踩过的坑。代码已开源，初学者也能跑通。', 'Python,爬虫,数据可视化,番剧', 1, '2026-11-30 21:05:00'),
(4, '【钢琴】《原神》璃月主题曲钢琴改编，听完想去璃月旅行', '/images/covers/c4.jpg', '卡布奇诺Cappuccino', '/images/avatars/a4.jpg', 978000, 8900, '04:52', '2026-11-22', '把璃月主题曲改编成了钢琴独奏版本，加入了一点古筝的织体。录制于深夜的琴房，希望你喜欢这份安静。', '原神,钢琴,纯音乐,璃月', 1, '2026-11-29 18:30:00'),
(5, '新手也能学会的宅舞教学｜《极乐净土》保姆级分解', '/images/covers/c5.jpg', '机智的党妹', '/images/avatars/a1.jpg', 356000, 2100, '10:24', '2026-11-20', '从手部动作到脚下步伐逐拍分解，零基础跟着练三遍就能跳完副歌。片尾有完整跟跳版本，记得穿舒服的鞋子。', '宅舞,极乐净土,教学,舞蹈', 1, '2026-11-28 16:20:00'),
(6, '【硬核】从零手搓一个贪吃蛇 AI，全程代码讲解', '/images/covers/c6.jpg', '中国BOY超级大猩猩', '/images/avatars/a2.jpg', 689000, 6700, '26:17', '2026-11-18', '不用任何机器学习框架，纯手写 BFS 和 A* 算法，让贪吃蛇自己通关。视频里完整演示了从思路到落地的全过程，适合刚学完数据结构的朋友。', '游戏,算法,贪吃蛇,编程', 1, '2026-11-27 22:10:00'),
(10, '《甄嬛传》十大名场面盘点，第一名毫无悬念', '/images/covers/c7.jpg', '木鱼水心', '/images/avatars/a3.jpg', 1520000, 31200, '22:09', '2026-11-15', '重温了十几遍《甄嬛传》，选出我心中最有分量的十个名场面。每一个镜头都值得反复品味，评论区欢迎补充你的意难平。', '影视,甄嬛传,盘点,名场面', 1, '2026-12-03 09:30:00'),
(9, '一个人用 30 天改造 8 平米出租屋｜独居生活记录', '/images/covers/c8.jpg', '绵羊料理', '/images/avatars/a4.jpg', 521000, 3400, '15:38', '2026-11-12', '预算三千块，把一间采光很差的出租屋改造成能安心生活和拍视频的小窝。记录了测量、刷墙、软装的全过程，也记录了独居第三年的心情。', '生活,出租屋改造,独居,vlog', 1, '2026-12-02 11:00:00'),
(11, '【鬼畜】当老板开会时突然开始念 Rap，全公司都绷不住了', '/images/covers/c1.jpg', '啊吗粽', '/images/avatars/a1.jpg', 2340000, 45600, '03:28', '2026-11-10', '把老板的会议录音重新编曲，做成了一首职场说唱。温馨提示：请在戴耳机的情况下观看，不要在工位外放。', '鬼畜,职场,说唱,搞笑', 1, '2026-12-01 12:45:00'),
(7, '【知识】为什么熬夜越熬越清醒？聊聊褪黑素与生物钟', '/images/covers/c2.jpg', '罗翔说刑法', '/images/avatars/a2.jpg', 743000, 5200, '13:56', '2026-11-08', '从褪黑素分泌、光照刺激和昼夜节律三个角度，解释为什么深夜刷手机反而越来越精神，并给出三个可执行的调整建议。', '知识,熬夜,生物钟,健康', 1, '2026-11-30 23:20:00'),
(12, '秋季通勤穿搭｜一件风衣的 5 种搭配思路', '/images/covers/c3.jpg', '一只小仙若', '/images/avatars/a3.jpg', 189000, 980, '08:12', '2026-11-05', '用一件卡其色风衣搭出通勤、约会、周末三种场景的五套造型，附上版型选择和配饰心得，预算友好。', '时尚,穿搭,风衣,通勤', 1, '2026-11-29 10:10:00'),
(3, '原创短片《山海邮局》：送给每个离开故乡的人', '/images/covers/c4.jpg', '泛式', '/images/avatars/a4.jpg', 612000, 7800, '09:41', '2026-11-02', '全片手绘完成，讲一个在山海之间送信的女孩。制作周期四个月，感谢每一位帮忙配音和配乐的朋友。', '动画,原创短片,手绘,治愈', 1, '2026-11-28 21:50:00');

INSERT INTO li_user (username, password, nickname, avatar, email, role, created_at) VALUES
('admin', 'd32a3ce7b63171a74f3d1cb5f2bf7ed7:7b503cad93742aae18eeb450c3a5e787fcbd5776cb48dda28e0f2ac7da61b9b38050fa0d39344e508cdfc4353a2cd1bd69b49ffbdb729a91e991b5147e3cff76', '管理员', '/images/avatars/a1.jpg', 'admin@li-bilibili.com', 'admin', '2026-11-20 09:00:00'),
('laofanqie', '2ee08fa7d75ec6bc113050eb4f8566bf:4c0e8b96b1f21f1a028106840b16476df4d1060941ed2a3e640e7e083c2b3599311fb78a8938a5cf6647e3cc8f963a3c65ec880eddd3ac30bcd441dc6bfa8001', '老番茄的搬运工', '/images/avatars/a2.jpg', 'laofanqie@li-bilibili.com', 'user', '2026-11-21 10:20:00'),
('liangfeng', 'a999df49dbb507bef26bf69f1a4a25b2:f19908a25f643bd523e5443376d96ef004ed999b0ecfb5869bb234bf9ef41bc2d1a67b16de81af8e6922d6f8c06e4cadb71396e5e00e0fdfba6b5fe699dd3fb6', '凉风Kaze的课代表', '/images/avatars/a3.jpg', 'liangfeng@li-bilibili.com', 'user', '2026-11-22 14:35:00'),
('xiaoxianruo', 'ac60ebb0ec27af3505bcbb99ec659837:58324b9c813b220eb6c7c41d95c6186541ec2bcba687354caa6af8ac5a71e5274cdc239b4422a80376ee40e2c57772bb16a1ae3a8b65c95201a81679f453945a', '一只小仙若的舞鞋', '/images/avatars/a4.jpg', 'xiaoxianruo@li-bilibili.com', 'user', '2026-11-23 19:05:00'),
('yingpin', 'cd580ef60e67343a2f8ad1de151f14b7:ea7eb20a7f6b9965340f85316372e3326fb4500b95c8b141e8c231638840a25a3c61e16755a889116108d64798f2f5a763a354415e234e1040fc70a3aca9a67e', '影视飓风的器材党', '/images/avatars/a1.jpg', 'yingpin@li-bilibili.com', 'user', '2026-11-24 08:45:00'),
('erciyuan', 'bcb30d1f217bdbd05fc065d8b7845e1b:bf87211b44b9dc6121140a16e6868bc6fd91b89f30056bfa6d50801f3417c317fd2972dad1ac69ec1baff35c24ff79f25f470e92cd33d3be076a266591f8e2a5', '二次元老阿姨', '/images/avatars/a2.jpg', 'erciyuan@li-bilibili.com', 'user', '2026-11-25 21:30:00'),
('jianpanxia', 'ec62b4e84ec4c25c0dec19dd8316db03:e070fcf5441f97c0aeee84181eccef174013641f45964a9c96d5a8cfd133c8b66838455798e84bab08802e44cff246e6ea92cfbe252f39c93f4297f2e7ec8405', '键盘侠克星', '/images/avatars/a3.jpg', 'jianpanxia@li-bilibili.com', 'user', '2026-11-26 11:15:00'),
('shenyeti', '42306960daa3c9669d275e3fc6d9e7ac:6a5b0f46850a64bd847d79e59fbc6ba98aa3ef7ac6f2ece60757d8a2e19f4a5f17220221ee8b4fbe081de3b7fb55bd88021cd016ce6af6362f8d275e1c084445', '深夜刷题人', '/images/avatars/a4.jpg', 'shenyeti@li-bilibili.com', 'user', '2026-11-27 23:50:00'),
('ballet', '297b6e17a6a2c291b097bdaa899f3ce6:62099f50209f43ac5f9062c9eab01aedbfe6f24301ae45e705b2f60e1a305a07219c23c08fd8cbb41714f0751d1054e5d3b960b5a694dfc18185dd1eebc64418', '芭蕾小胖妞', '/images/avatars/a1.jpg', 'ballet@li-bilibili.com', 'user', '2026-11-28 09:25:00');

INSERT INTO li_comment (vid, user_id, username, avatar, content, like_count, created_at) VALUES
(1, 2, '老番茄的搬运工', '/images/avatars/a2.jpg', '剪辑节奏太舒服了，最后那个长镜头直接看哭。', 128, '2026-12-02 21:00:00'),
(1, 3, '凉风Kaze的课代表', '/images/avatars/a3.jpg', '已经三刷了，4K 画质确实顶，建议出个纯享版。', 76, '2026-12-02 22:12:00'),
(2, 4, '一只小仙若的舞鞋', '/images/avatars/a4.jpg', '工程化这块终于有人讲人话了，模板已 Star。', 210, '2026-12-01 20:30:00'),
(2, 9, '芭蕾小胖妞', '/images/avatars/a1.jpg', '想问一下 CI 那部分用 GitHub Actions 还是 Jenkins 更适合课程项目？', 45, '2026-12-02 09:18:00'),
(3, 6, '二次元老阿姨', '/images/avatars/a2.jpg', '爬虫部分能再讲细一点吗？想拿来分析自己追的番。', 33, '2026-11-30 22:00:00'),
(4, 5, '影视飓风的器材党', '/images/avatars/a1.jpg', '钢琴声一出来鸡皮疙瘩就起来了，循环了一整晚。', 302, '2026-11-29 19:20:00'),
(5, 8, '深夜刷题人', '/images/avatars/a4.jpg', '跟着分解练了两天，副歌终于能跟上了，谢谢老师！', 58, '2026-11-28 17:05:00'),
(6, 7, '键盘侠克星', '/images/avatars/a3.jpg', 'A* 的启发函数讲得很清楚，作业就按这个思路写。', 91, '2026-11-27 23:30:00'),
(6, 2, '老番茄的搬运工', '/images/avatars/a2.jpg', '建议下期手搓一个自动寻路的俄罗斯方块。', 27, '2026-11-28 00:10:00'),
(7, 3, '凉风Kaze的课代表', '/images/avatars/a3.jpg', '十大名场面里居然有我心中的第一名，满意离开。', 415, '2026-12-03 10:20:00'),
(9, 4, '一只小仙若的舞鞋', '/images/avatars/a4.jpg', '预算表能分享一下吗？最近也准备改造出租屋。', 62, '2026-12-02 12:40:00'),
(11, 8, '深夜刷题人', '/images/avatars/a4.jpg', '在图书馆看这个差点笑出声，憋得好辛苦。', 523, '2026-12-01 13:50:00');

```

## 2026-12-03 09:15 重建业务表并写入测试数据（字段统一 li_ 前缀）

> 说明：本节 SQL 按顺序执行，会先删除再重建四张业务表，最终结构以本节为准。
> 用户密码为 bcrypt 哈希（bcrypt.hashSync('123456', 10)），测试账号 admin 及普通用户密码均为 123456。
> 视频封面使用 `frontend/images/covers/c1.jpg ~ c8.jpg` 循环，头像使用 `frontend/images/avatars/a1.jpg`。

```sql
-- 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
-- 说明：重建 li_user / li_category / li_video / li_comment 四张表（字段统一 li_ 前缀），并写入测试数据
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
```

