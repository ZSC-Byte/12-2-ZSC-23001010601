/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
*/
require('dotenv').config();

const wy_app = require('./app');
const wy_port = 8601;

wy_app.listen(wy_port, () => {
  console.log(`服务已启动：http://localhost:${wy_port}`);
  console.log(`接口前缀：http://localhost:${wy_port}/api`);
});
