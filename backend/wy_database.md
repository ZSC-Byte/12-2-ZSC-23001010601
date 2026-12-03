# 数据库记录（追加写入，禁止覆盖已有内容）

姓名：邹思成 | 学号：23001010601 | 数据库环境：MySQL 8.0.29（本机 127.0.0.1:3306）

> 凭据说明：root 密码仅存放在 backend/.env 的 DB_PASSWORD 中，本文件不记录密码明文。

---

## 2026-11-19 14:32 创建数据库

```sql
CREATE DATABASE IF NOT EXISTS wy_db
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

说明：首次安装 MySQL 8.0.29 后创建业务数据库 wy_db，后续业务表均建在该库中。

---

## 2026-11-19 14:35 创建科技新闻表 wy_news 并插入测试数据

```sql
USE wy_db;

CREATE TABLE IF NOT EXISTS wy_news (
  wy_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '新闻ID',
  wy_title VARCHAR(200) NOT NULL COMMENT '新闻标题',
  wy_summary VARCHAR(500) NOT NULL COMMENT '新闻摘要',
  wy_category VARCHAR(50) NOT NULL COMMENT '新闻分类',
  wy_source VARCHAR(100) NOT NULL COMMENT '新闻来源',
  wy_author VARCHAR(50) NOT NULL DEFAULT '' COMMENT '作者',
  wy_publish_time DATETIME NOT NULL COMMENT '发布时间',
  wy_views INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览量',
  wy_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (wy_id),
  KEY wy_idx_publish_time (wy_publish_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='科技新闻表';

INSERT INTO wy_news (wy_title, wy_summary, wy_category, wy_source, wy_author, wy_publish_time, wy_views) VALUES
('国产云端AI训练芯片发布，单卡算力提升40%', '新一代训练芯片采用 chiplet 架构，支持 FP8 与稀疏计算，已在三家智算中心完成适配。', '芯片', '科技日报', '李明', '2026-11-19 09:30:00', 12840),
('开源大模型推理框架发布 2.0 版本，端侧延迟降低一半', '2.0 版本新增量化感知调度与算子融合，手机端首字延迟从 320ms 降至 150ms。', '人工智能', '机器之心', '王倩', '2026-11-18 16:20:00', 9560),
('量子计算原型机完成千比特纠错演示', '研究团队在超导体系中完成千比特规模的表面码纠错实验，逻辑错误率下降一个量级。', '量子计算', '中国科学报', '张衡', '2026-11-18 10:05:00', 7620),
('6G 试验网完成首次外场多用户测试', '试验网在毫米波与太赫兹频段完成多用户接入，单用户峰值速率达到 100Gbps。', '通信', '通信世界', '陈曦', '2026-11-17 14:40:00', 6410),
('人形机器人量产线投产，年产能达两万台', '新一代人形机器人整机成本下降 35%，主要面向物流分拣与园区巡检场景。', '机器人', '亿欧网', '刘洋', '2026-11-16 11:15:00', 15320),
('数据中心液冷国家标准正式发布', '标准规定了冷板式与浸没式液冷的能效测试方法，将于 2027 年起正式实施。', '数据中心', '人民邮电报', '赵磊', '2026-11-15 09:00:00', 3180),
('国产操作系统发布 AI 原生版本，支持本地模型调度', '新版本内建模型运行时，可在完全离线环境下完成文档摘要与语音转写。', '操作系统', '开源中国', '孙浩', '2026-11-14 15:30:00', 8870),
('卫星互联网完成全球组网，海上通信时延低于 80 毫秒', '低轨星座在轨卫星数量突破一万颗，船载终端实测下行速率达 220Mbps。', '卫星通信', '航天科技报', '周宁', '2026-11-13 08:45:00', 11260),
('自动驾驶端到端方案通过城市道路测试', '该方案取消高精地图依赖，在 20 个城市完成累计 50 万公里测试，接管里程提升 3 倍。', '智能汽车', '汽车之家', '吴凡', '2026-11-12 17:10:00', 13490),
('固态电池中试线贯通，能量密度达 420Wh/kg', '中试线良品率超过 85%，计划 2027 年实现小批量装车。', '新能源', '电池中国', '郑凯', '2026-11-11 13:25:00', 7215);
```

说明：共 10 条科技新闻测试数据，覆盖芯片、人工智能、量子计算、通信、机器人等分类。

---

## 2026-11-19 14:40 创建科技图文表 wy_gallery 并插入测试数据

```sql
USE wy_db;

CREATE TABLE IF NOT EXISTS wy_gallery (
  wy_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '图文ID',
  wy_title VARCHAR(200) NOT NULL COMMENT '图文标题',
  wy_summary VARCHAR(500) NOT NULL COMMENT '图文简介',
  wy_image_url VARCHAR(1000) NOT NULL COMMENT '图片地址',
  wy_category VARCHAR(50) NOT NULL COMMENT '图文分类',
  wy_author VARCHAR(50) NOT NULL DEFAULT '' COMMENT '作者',
  wy_publish_time DATETIME NOT NULL COMMENT '发布时间',
  wy_views INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览量',
  wy_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (wy_id),
  KEY wy_idx_gallery_publish (wy_publish_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='科技图文表';

INSERT INTO wy_gallery (wy_title, wy_summary, wy_image_url, wy_category, wy_author, wy_publish_time, wy_views) VALUES
('国产AI训练芯片亮相智算中心', '新一代训练芯片采用 chiplet 封装，单卡 FP8 算力较上一代提升 40%，已进入批量交付阶段。', 'images/gallery/wy_ai_chip.jpg', '芯片', '李明', '2026-11-19 09:30:00', 12840),
('超导量子计算实验室新突破', '研究团队在稀释制冷机中完成千比特纠错实验，逻辑量子比特错误率下降一个量级。', 'images/gallery/wy_quantum.jpg', '量子计算', '张衡', '2026-11-18 16:20:00', 7620),
('人形机器人进入汽车工厂实训', '首批人形机器人进入总装车间承担搬运与质检任务，单台日均工作时长超过 12 小时。', 'images/gallery/wy_robot.jpg', '机器人', '刘洋', '2026-11-18 10:05:00', 15320),
('6G外场试验基站完成多用户测试', '毫米波与太赫兹双频段基站完成外场测试，单用户峰值速率达到 100Gbps。', 'images/gallery/wy_6g_tower.jpg', '通信', '陈曦', '2026-11-17 14:40:00', 6410),
('液冷数据中心降低三成能耗', '冷板式液冷方案在大型数据中心落地，PUE 降至 1.15，年节电超过两千万度。', 'images/gallery/wy_datacenter.jpg', '数据中心', '赵磊', '2026-11-16 09:15:00', 3180),
('低轨卫星互联网完成全球组网', '在轨卫星数量突破一万颗，海上船载终端实测下行速率达 220Mbps，时延低于 80 毫秒。', 'images/gallery/wy_satellite.jpg', '卫星通信', '周宁', '2026-11-15 08:45:00', 11260),
('AI原生操作系统开放公测', '系统内建模型运行时，可在离线状态下完成文档摘要、语音转写与图像检索。', 'images/gallery/wy_ai_os.jpg', '操作系统', '孙浩', '2026-11-14 15:30:00', 8870),
('固态电池中试线贯通', '中试线良品率超过 85%，电芯能量密度达到 420Wh/kg，计划 2027 年小批量装车。', 'images/gallery/wy_battery.jpg', '新能源', '郑凯', '2026-11-13 13:25:00', 7215),
('自动驾驶端到端方案完成城市测试', '方案取消高精地图依赖，在 20 个城市累计测试 50 万公里，接管里程提升 3 倍。', 'images/gallery/wy_auto_car.jpg', '智能汽车', '吴凡', '2026-11-12 17:10:00', 13490),
('开源推理框架助力端侧大模型', '2.0 版本新增量化感知调度与算子融合，手机端首字延迟从 320ms 降至 150ms。', 'images/gallery/wy_gpu_cluster.jpg', '人工智能', '王倩', '2026-11-11 11:00:00', 9560);
```

说明：
- 共 10 条图文测试数据，图片为本地生成文件，存放于 frontend/images/gallery/（10 张，约 4.49 MB），字段 wy_image_url 保存相对路径。
- 首次插入时 wy_image_url 使用临时在线图片地址，随后按 wy_id 逐条更新为上表中的本地路径（最终状态即上方 INSERT 内容）。重建数据库后把 frontend/images/gallery/ 一并拷贝即可完整还原页面。

---

## 2026-12-03 知识库（RAG）建表与测试数据

```sql
-- ========== 知识库（RAG）表结构 ==========
CREATE TABLE IF NOT EXISTS zsc_knowledge_doc (
  zsc_id INT AUTO_INCREMENT PRIMARY KEY,
  zsc_name VARCHAR(255) NOT NULL,
  zsc_ext VARCHAR(16) NOT NULL,
  zsc_size INT NOT NULL DEFAULT 0,
  zsc_text LONGTEXT,
  zsc_chunk_count INT NOT NULL DEFAULT 0,
  zsc_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库文档';

CREATE TABLE IF NOT EXISTS zsc_knowledge_chunk (
  zsc_id INT AUTO_INCREMENT PRIMARY KEY,
  zsc_doc_id INT NOT NULL,
  zsc_seq INT NOT NULL DEFAULT 0,
  zsc_content TEXT NOT NULL,
  zsc_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY zsc_idx_doc (zsc_doc_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库分块';

-- ========== 测试数据：知识库文档（8 条） ==========
INSERT INTO zsc_knowledge_doc (zsc_id, zsc_name, zsc_ext, zsc_size, zsc_text, zsc_chunk_count) VALUES (1, '中华美食街客服手册.txt', '.txt', 1858, '中华美食街 · 客服知识手册（测试知识库文件一）\n\n一、营业时间\n本店每日 10:00 开门营业，22:00 打烊。节假日照常营业，除夕当天营业至 18:00。\n午餐高峰为 11:30 至 13:30，晚餐高峰为 17:30 至 20:00，建议提前 30 分钟到店或提前预订。\n\n二、招牌菜\n1. 红烧肉：选用五花三层肉，慢火焖制 90 分钟，肥而不腻，售价 68 元。\n2. 麻婆豆腐：正宗川味，麻辣鲜香，售价 28 元。\n3. 宫保鸡丁：鸡腿肉配花生米，酸甜微辣，售价 38 元。\n4. 老北京炸酱面：手擀面配六必居黄酱，售价 22 元。\n5. 酸梅汤：古法熬制，冰镇解腻，售价 12 元一杯。\n\n三、配送范围\n北京市三环以内免费配送，起送价 30 元，预计 40 分钟送达。\n三环以外至五环需加收 10 元配送费，五环以外暂不配送。\n配送时间为每日 10:30 至 21:00，恶劣天气可能延迟。\n\n四、预订与包间\n接受电话预订与微信公众号预订，8 人以上可预订包间，包间最低消费 600 元。\n预订需支付 100 元定金，到店消费后抵扣。\n\n五、停车与交通\n门店自带地下停车场，用餐顾客可免费停车 2 小时，凭消费小票到前台登记。\n地铁 10 号线 A 口出站步行 300 米即到。\n\n六、发票与支付\n支持微信、支付宝、银行卡及现金支付。\n可开具电子发票，消费满 100 元可在前台扫码申请，3 个工作日内发送至邮箱。\n\n七、会员与优惠\n会员充值 500 元送 50 元，充值 1000 元送 120 元。\n每周二会员日，招牌菜 8.8 折。\n会员生日当天赠送长寿面一份。\n\n八、退换与投诉\n菜品如有质量问题，可当场要求重做或退款。\n如对服务不满意，可拨打客服电话 400-601-8888 进行投诉，我们会在 24 小时内回访处理。\n', 2);
INSERT INTO zsc_knowledge_doc (zsc_id, zsc_name, zsc_ext, zsc_size, zsc_text, zsc_chunk_count) VALUES (2, '课程作业系统使用说明.docx', '.docx', 5806, '课程作业系统 · 使用说明（测试知识库文件二）\n\n一、项目概况\n\n本项目是高级网页设计课程实践作业，作者邹思成，学号 23001010601，学号后三位为 601。\n\n后端使用 Node.js 与 Express 框架，端口固定为 8601；前端使用原生 HTML、CSS、JavaScript，不使用任何第三方框架。\n\n二、页面清单\n\n首页 index.html：课程作业系统入口，展示全部页面链接。\n\n科技新闻 news.html：展示科技新闻列表，数据来自 wy_news 表。\n\n科技图文 gallery.html：展示科技图文卡片，数据来自 wy_gallery 表。\n\n数据库连接 database.html：输入账号密码测试 MySQL 连接是否成功。\n\n在线客服 chat.html：支持硅基流动与七牛两个大模型平台热切换，内置中华美食街客服人设。\n\nLLM 实践操作痕迹展示 llm-lab.html：包含 AI 客服切换、知识库问答 RAG、图像识别、语音识别四个模块。\n\n三、接口规范\n\n所有接口以 /api 为前缀，统一返回 JSON 格式，包含 code、msg、data 三个字段，code 为 0 表示成功，非 0 表示失败。\n\n主要接口包括：GET /api/health 健康检查、GET /api/news 新闻列表、GET /api/gallery 图文列表、POST /api/database/test 数据库连接测试、POST /api/chat 大模型对话、POST /api/knowledge/upload 知识库上传、POST /api/knowledge/ask 知识库问答、POST /api/vision 图像识别、POST /api/asr 语音识别。\n\n四、知识库功能\n\n知识库支持上传 txt、md、doc、docx、pdf、ppt、pptx 等格式文件，后端解析文本后按约 400 字切块存入 MySQL 的 zsc_knowledge_doc 与 zsc_knowledge_chunk 两张表。\n\n提问时使用关键词加权检索出最相关的 3 个片段，拼接进提示词交给大模型回答，从而实现基于本地知识库的 RAG 问答。\n\n五、图像与语音识别\n\n图像识别使用七牛平台的多模态模型 qwen/qwen3.8-omni-flash，上传图片后返回中文描述。\n\n语音识别使用七牛平台的 qwen-audio-3.0-asr-flash 模型，上传音频后返回转写文字，支持 30 个语种。\n\n六、安全说明\n\n所有 API Key 只存放在 backend/.env 文件中，该文件已加入 .gitignore，不会提交到 Git 仓库；前端源码中不包含任何密钥。\n\n', 3);
INSERT INTO zsc_knowledge_doc (zsc_id, zsc_name, zsc_ext, zsc_size, zsc_text, zsc_chunk_count) VALUES (3, '营业时间公告.txt', '.txt', 209, '中华美食街营业时间公告：门店每日10:00-22:00营业，早餐档口07:30开始供应豆浆油条。节假日不休息，除夕当天营业至18:00。夜宵档口每周五、周六延长至23:30。', 1);
INSERT INTO zsc_knowledge_doc (zsc_id, zsc_name, zsc_ext, zsc_size, zsc_text, zsc_chunk_count) VALUES (4, '招牌菜介绍.txt', '.txt', 207, '招牌菜介绍：本店五大招牌菜为红烧肉68元、麻婆豆腐28元、宫保鸡丁38元、老北京炸酱面22元、酸梅汤12元。红烧肉每日限量80份，售完即止，建议提前预订。', 1);
INSERT INTO zsc_knowledge_doc (zsc_id, zsc_name, zsc_ext, zsc_size, zsc_text, zsc_chunk_count) VALUES (5, '配送范围说明.txt', '.txt', 215, '配送范围说明：北京市三环以内免费配送，起送价30元；三环至五环加收10元配送费；五环以外暂不配送。配送时间10:30-21:00，预计40分钟送达，恶劣天气可能延迟。', 1);
INSERT INTO zsc_knowledge_doc (zsc_id, zsc_name, zsc_ext, zsc_size, zsc_text, zsc_chunk_count) VALUES (6, '预订与包间规则.txt', '.txt', 221, '预订与包间规则：接受电话和微信公众号预订，8人以上可订包间，包间最低消费600元，预订需支付100元定金，到店消费后抵扣。取消预订需提前2小时，否则定金不退。', 1);
INSERT INTO zsc_knowledge_doc (zsc_id, zsc_name, zsc_ext, zsc_size, zsc_text, zsc_chunk_count) VALUES (7, '会员与优惠活动.txt', '.txt', 176, '会员与优惠：充值500元送50元，充值1000元送120元。每周二会员日招牌菜8.8折。会员生日当天赠送长寿面一份。新客首次下单立减10元。', 1);
INSERT INTO zsc_knowledge_doc (zsc_id, zsc_name, zsc_ext, zsc_size, zsc_text, zsc_chunk_count) VALUES (8, '发票与投诉渠道.txt', '.txt', 210, '发票与投诉：支持微信、支付宝、银行卡、现金支付。消费满100元可扫码申请电子发票，3个工作日发送到邮箱。服务投诉请拨打400-601-8888，24小时内回访处理。', 1);

-- ========== 测试数据：知识库分块 ==========
INSERT INTO zsc_knowledge_chunk (zsc_id, zsc_doc_id, zsc_seq, zsc_content) VALUES (1, 1, 1, '中华美食街 · 客服知识手册（测试知识库文件一）\n一、营业时间\n本店每日 10:00 开门营业，22:00 打烊。节假日照常营业，除夕当天营业至 18:00。\n午餐高峰为 11:30 至 13:30，晚餐高峰为 17:30 至 20:00，建议提前 30 分钟到店或提前预订。\n二、招牌菜\n1. 红烧肉：选用五花三层肉，慢火焖制 90 分钟，肥而不腻，售价 68 元。\n2. 麻婆豆腐：正宗川味，麻辣鲜香，售价 28 元。\n3. 宫保鸡丁：鸡腿肉配花生米，酸甜微辣，售价 38 元。\n4. 老北京炸酱面：手擀面配六必居黄酱，售价 22 元。\n5. 酸梅汤：古法熬制，冰镇解腻，售价 12 元一杯。\n三、配送范围\n北京市三环以内免费配送，起送价 30 元，预计 40 分钟送达。\n三环以外至五环需加收 10 元配送费，五环以外暂不配送。\n配送时间为每日 10:30 至 21:00，恶劣天气可能延迟。');
INSERT INTO zsc_knowledge_chunk (zsc_id, zsc_doc_id, zsc_seq, zsc_content) VALUES (2, 1, 2, '四、预订与包间\n接受电话预订与微信公众号预订，8 人以上可预订包间，包间最低消费 600 元。\n预订需支付 100 元定金，到店消费后抵扣。\n五、停车与交通\n门店自带地下停车场，用餐顾客可免费停车 2 小时，凭消费小票到前台登记。\n地铁 10 号线 A 口出站步行 300 米即到。\n六、发票与支付\n支持微信、支付宝、银行卡及现金支付。\n可开具电子发票，消费满 100 元可在前台扫码申请，3 个工作日内发送至邮箱。\n七、会员与优惠\n会员充值 500 元送 50 元，充值 1000 元送 120 元。\n每周二会员日，招牌菜 8.8 折。\n会员生日当天赠送长寿面一份。\n八、退换与投诉\n菜品如有质量问题，可当场要求重做或退款。\n如对服务不满意，可拨打客服电话 400-601-8888 进行投诉，我们会在 24 小时内回访处理。');
INSERT INTO zsc_knowledge_chunk (zsc_id, zsc_doc_id, zsc_seq, zsc_content) VALUES (3, 2, 1, '课程作业系统 · 使用说明（测试知识库文件二）\n一、项目概况\n本项目是高级网页设计课程实践作业，作者邹思成，学号 23001010601，学号后三位为 601。\n后端使用 Node.js 与 Express 框架，端口固定为 8601；前端使用原生 HTML、CSS、JavaScript，不使用任何第三方框架。\n二、页面清单\n首页 index.html：课程作业系统入口，展示全部页面链接。\n科技新闻 news.html：展示科技新闻列表，数据来自 wy_news 表。\n科技图文 gallery.html：展示科技图文卡片，数据来自 wy_gallery 表。\n数据库连接 database.html：输入账号密码测试 MySQL 连接是否成功。\n在线客服 chat.html：支持硅基流动与七牛两个大模型平台热切换，内置中华美食街客服人设。');
INSERT INTO zsc_knowledge_chunk (zsc_id, zsc_doc_id, zsc_seq, zsc_content) VALUES (4, 2, 2, 'LLM 实践操作痕迹展示 llm-lab.html：包含 AI 客服切换、知识库问答 RAG、图像识别、语音识别四个模块。\n三、接口规范\n所有接口以 /api 为前缀，统一返回 JSON 格式，包含 code、msg、data 三个字段，code 为 0 表示成功，非 0 表示失败。\n主要接口包括：GET /api/health 健康检查、GET /api/news 新闻列表、GET /api/gallery 图文列表、POST /api/database/test 数据库连接测试、POST /api/chat 大模型对话、POST /api/knowledge/upload 知识库上传、POST /api/knowledge/ask 知识库问答、POST /api/vision 图像识别、POST /api/asr 语音识别。\n四、知识库功能');
INSERT INTO zsc_knowledge_chunk (zsc_id, zsc_doc_id, zsc_seq, zsc_content) VALUES (5, 2, 3, '知识库支持上传 txt、md、doc、docx、pdf、ppt、pptx 等格式文件，后端解析文本后按约 400 字切块存入 MySQL 的 zsc_knowledge_doc 与 zsc_knowledge_chunk 两张表。\n提问时使用关键词加权检索出最相关的 3 个片段，拼接进提示词交给大模型回答，从而实现基于本地知识库的 RAG 问答。\n五、图像与语音识别\n图像识别使用七牛平台的多模态模型 qwen/qwen3.8-omni-flash，上传图片后返回中文描述。\n语音识别使用七牛平台的 qwen-audio-3.0-asr-flash 模型，上传音频后返回转写文字，支持 30 个语种。\n六、安全说明\n所有 API Key 只存放在 backend/.env 文件中，该文件已加入 .gitignore，不会提交到 Git 仓库；前端源码中不包含任何密钥。');
INSERT INTO zsc_knowledge_chunk (zsc_id, zsc_doc_id, zsc_seq, zsc_content) VALUES (6, 3, 1, '中华美食街营业时间公告：门店每日10:00-22:00营业，早餐档口07:30开始供应豆浆油条。节假日不休息，除夕当天营业至18:00。夜宵档口每周五、周六延长至23:30。');
INSERT INTO zsc_knowledge_chunk (zsc_id, zsc_doc_id, zsc_seq, zsc_content) VALUES (7, 4, 1, '招牌菜介绍：本店五大招牌菜为红烧肉68元、麻婆豆腐28元、宫保鸡丁38元、老北京炸酱面22元、酸梅汤12元。红烧肉每日限量80份，售完即止，建议提前预订。');
INSERT INTO zsc_knowledge_chunk (zsc_id, zsc_doc_id, zsc_seq, zsc_content) VALUES (8, 5, 1, '配送范围说明：北京市三环以内免费配送，起送价30元；三环至五环加收10元配送费；五环以外暂不配送。配送时间10:30-21:00，预计40分钟送达，恶劣天气可能延迟。');
INSERT INTO zsc_knowledge_chunk (zsc_id, zsc_doc_id, zsc_seq, zsc_content) VALUES (9, 6, 1, '预订与包间规则：接受电话和微信公众号预订，8人以上可订包间，包间最低消费600元，预订需支付100元定金，到店消费后抵扣。取消预订需提前2小时，否则定金不退。');
INSERT INTO zsc_knowledge_chunk (zsc_id, zsc_doc_id, zsc_seq, zsc_content) VALUES (10, 7, 1, '会员与优惠：充值500元送50元，充值1000元送120元。每周二会员日招牌菜8.8折。会员生日当天赠送长寿面一份。新客首次下单立减10元。');
INSERT INTO zsc_knowledge_chunk (zsc_id, zsc_doc_id, zsc_seq, zsc_content) VALUES (11, 8, 1, '发票与投诉：支持微信、支付宝、银行卡、现金支付。消费满100元可扫码申请电子发票，3个工作日发送到邮箱。服务投诉请拨打400-601-8888，24小时内回访处理。');
```n
