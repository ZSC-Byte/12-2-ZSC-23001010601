/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
*/
const wy_path = require('path');
const wy_express = require('express');
const wy_cors = require('cors');
const wy_routes = require('./routes/wy_index');

const wy_app = wy_express();

// 开放全部跨域访问，仅用于课程作业
wy_app.use(wy_cors());
wy_app.use(wy_express.json());
wy_app.use(wy_express.urlencoded({ extended: true }));

// 托管前端静态资源
wy_app.use(wy_express.static(wy_path.join(__dirname, '..', 'frontend')));

// 所有接口统一 /api 前缀
wy_app.use('/api', wy_routes);

// 404 处理
wy_app.use((wy_req, wy_res) => {
  wy_res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

// 统一异常处理
wy_app.use((wy_err, wy_req, wy_res, wy_next) => {
  console.error('[服务器异常]', wy_err);
  wy_res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

module.exports = wy_app;
