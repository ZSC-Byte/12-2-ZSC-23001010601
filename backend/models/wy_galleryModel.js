/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
*/
const wy_db = require('../config/wy_db');

// 查询全部科技图文，按发布时间倒序
async function wy_findAll() {
  const [wy_rows] = await wy_db.query(
    `SELECT wy_id, wy_title, wy_summary, wy_image_url, wy_category,
            wy_author, wy_publish_time, wy_views
       FROM wy_gallery
      ORDER BY wy_publish_time DESC`
  );
  return wy_rows;
}

module.exports = { wy_findAll };
