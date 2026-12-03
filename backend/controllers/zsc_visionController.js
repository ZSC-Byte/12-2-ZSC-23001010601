/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/
const zsc_path = require('path');
const zsc_llm = require('../services/zsc_llm');

const zsc_ALLOWED = ['.jpg', '.jpeg', '.png', '.webp', '.bmp', '.gif'];
const zsc_MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.bmp': 'image/bmp', '.gif': 'image/gif' };

/** POST /api/vision —— 上传图片，返回大模型对图片的描述 */
async function zsc_describe(wy_req, wy_res) {
  if (!wy_req.file) { wy_res.json({ code: 1, msg: '请选择要识别的图片', data: null }); return; }
  const zsc_origName = Buffer.from(wy_req.file.originalname, 'latin1').toString('utf8');
  const zsc_ext = zsc_path.extname(zsc_origName).toLowerCase();
  if (!zsc_ALLOWED.includes(zsc_ext)) {
    wy_res.json({ code: 1, msg: '仅支持图片格式：' + zsc_ALLOWED.join(' / '), data: null });
    return;
  }
  const zsc_question = (wy_req.body.zsc_question || '请用中文详细描述这张图片的内容、场景和关键物体。').trim();
  const zsc_provider = process.env.VISION_PROVIDER || 'qiniu';
  const zsc_model = process.env.VISION_MODEL || 'qwen/qwen3.8-omni-flash';

  try {
    const zsc_b64 = wy_req.file.buffer.toString('base64');
    const zsc_dataUrl = 'data:' + (zsc_MIME[zsc_ext] || 'image/jpeg') + ';base64,' + zsc_b64;
    console.log('[视觉识别] 图片=' + zsc_origName + ' size=' + wy_req.file.size + ' model=' + zsc_model);

    const zsc_messages = [{
      role: 'user',
      content: [
        { type: 'text', text: zsc_question },
        { type: 'image_url', image_url: { url: zsc_dataUrl } }
      ]
    }];

    const zsc_result = await zsc_llm.zsc_chat(zsc_messages, {
      zsc_provider: zsc_provider, zsc_model: zsc_model, zsc_maxTokens: 600
    });

    wy_res.json({
      code: 0,
      msg: '识别成功',
      data: {
        zsc_description: zsc_result.zsc_text,
        zsc_model: zsc_result.zsc_model,
        zsc_provider: zsc_result.zsc_provider,
        zsc_usage: zsc_result.zsc_usage,
        zsc_image: { zsc_name: zsc_origName, zsc_size: wy_req.file.size }
      }
    });
  } catch (zsc_err) {
    console.error('[视觉识别] 失败：', zsc_err.message);
    wy_res.json({ code: 1, msg: zsc_llm.zsc_friendlyError(zsc_err.message), data: null });
  }
}

module.exports = { zsc_describe };
