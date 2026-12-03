/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
*/
const wy_gallery_model = require('../models/wy_galleryModel');

// 获取科技图文列表
async function wy_getGalleryList(wy_req, wy_res) {
  try {
    const wy_list = await wy_gallery_model.wy_findAll();
    wy_res.json({
      code: 0,
      msg: '查询成功',
      data: {
        wy_total: wy_list.length,
        wy_list: wy_list
      }
    });
  } catch (wy_err) {
    console.error('[查询图文列表失败]', wy_err.message);
    wy_res.json({ code: 1, msg: '查询图文列表失败', data: null });
  }
}

module.exports = { wy_getGalleryList };
