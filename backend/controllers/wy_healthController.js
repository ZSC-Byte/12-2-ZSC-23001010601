/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
*/
function wy_checkHealth(wy_req, wy_res) {
  wy_res.json({ code: 0, msg: '服务正常', data: { wy_time: new Date().toISOString() } });
}

module.exports = { wy_checkHealth };
