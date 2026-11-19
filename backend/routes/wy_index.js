/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
*/
const wy_express = require('express');
const wy_health_controller = require('../controllers/wy_healthController');

const wy_router = wy_express.Router();

wy_router.get('/health', wy_health_controller.wy_checkHealth);

module.exports = wy_router;
