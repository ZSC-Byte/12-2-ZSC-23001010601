/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
*/
const wy_express = require('express');
const wy_multer = require('multer');
const wy_health_controller = require('../controllers/wy_healthController');
const wy_database_controller = require('../controllers/wy_databaseController');
const wy_news_controller = require('../controllers/wy_newsController');
const wy_gallery_controller = require('../controllers/wy_galleryController');
const wy_chat_controller = require('../controllers/wy_chatController');
const zsc_knowledge_controller = require('../controllers/zsc_knowledgeController');
const zsc_vision_controller = require('../controllers/zsc_visionController');
const zsc_asr_controller = require('../controllers/zsc_asrController');

const wy_router = wy_express.Router();

// 文件上传：内存存储，单文件上限 25MB（课程作业用）
const zsc_upload = wy_multer({ storage: wy_multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });

wy_router.get('/health', wy_health_controller.wy_checkHealth);
wy_router.post('/database/test', wy_database_controller.wy_testConnection);
wy_router.get('/news', wy_news_controller.wy_getNewsList);
wy_router.get('/gallery', wy_gallery_controller.wy_getGalleryList);
wy_router.post('/chat', wy_chat_controller.wy_chat);
wy_router.get('/chat/providers', wy_chat_controller.wy_listProviders);

// 知识库（RAG）
wy_router.post('/knowledge/upload', zsc_upload.single('file'), zsc_knowledge_controller.zsc_upload);
wy_router.get('/knowledge/list', zsc_knowledge_controller.zsc_list);
wy_router.delete('/knowledge/:id', zsc_knowledge_controller.zsc_remove);
wy_router.post('/knowledge/ask', zsc_knowledge_controller.zsc_ask);

// 图像识别
wy_router.post('/vision', zsc_upload.single('file'), zsc_vision_controller.zsc_describe);

// 语音识别
wy_router.post('/asr', zsc_upload.single('file'), zsc_asr_controller.zsc_transcribe);

module.exports = wy_router;
