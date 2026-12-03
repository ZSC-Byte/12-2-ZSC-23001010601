/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/
const zsc_path = require('path');

const zsc_ALLOWED = ['.wav', '.mp3', '.m4a', '.ogg', '.webm', '.flac', '.aac'];

/** POST /api/asr —— 上传音频，调用七牛 ASR 转文字 */
async function zsc_transcribe(wy_req, wy_res) {
  if (!wy_req.file) { wy_res.json({ code: 1, msg: '请选择要识别的音频文件', data: null }); return; }
  const zsc_origName = Buffer.from(wy_req.file.originalname, 'latin1').toString('utf8');
  const zsc_ext = zsc_path.extname(zsc_origName).toLowerCase();
  if (!zsc_ALLOWED.includes(zsc_ext)) {
    wy_res.json({ code: 1, msg: '仅支持音频格式：' + zsc_ALLOWED.join(' / '), data: null });
    return;
  }

  const zsc_key = process.env.QINIU_API_KEY;
  const zsc_base = process.env.QINIU_BASE_URL || 'https://api.qnaigc.com/v1';
  const zsc_model = process.env.ASR_MODEL || 'qwen-audio-3.0-asr-flash';
  if (!zsc_key) { wy_res.json({ code: 1, msg: 'QINIU_API_KEY 未配置', data: null }); return; }

  try {
    console.log('[语音识别] 文件=' + zsc_origName + ' size=' + wy_req.file.size + ' model=' + zsc_model);

    const zsc_fd = new FormData();
    zsc_fd.append('file', new Blob([wy_req.file.buffer], { type: wy_req.file.mimetype || 'audio/wav' }), zsc_origName);
    zsc_fd.append('model', zsc_model);

    console.log('[语音识别] 发送给大模型：' + zsc_base + '/audio/transcriptions model=' + zsc_model + ' file=' + zsc_origName);

    const zsc_r = await fetch(zsc_base + '/audio/transcriptions', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + zsc_key },
      body: zsc_fd
    });
    const zsc_txt = await zsc_r.text();
    console.log('[语音识别] 大模型返回 status=' + zsc_r.status + ' body=' + zsc_txt.slice(0, 2000));

    let zsc_json = {};
    try { zsc_json = JSON.parse(zsc_txt); } catch (zsc_e) { zsc_json = {}; }

    if (zsc_r.status >= 200 && zsc_r.status < 300) {
      const zsc_text = zsc_json.text || zsc_json.result || (zsc_json.data && zsc_json.data.text) || '';
      wy_res.json({
        code: 0,
        msg: '语音识别成功',
        data: { zsc_text, zsc_model, zsc_raw: zsc_json, zsc_audio: { zsc_name: zsc_origName, zsc_size: wy_req.file.size } }
      });
    } else {
      const zsc_msg = (zsc_json.error && zsc_json.error.message) || zsc_json.message || ('HTTP ' + zsc_r.status);
      // 静音/无语音时上游会返回 ASR_RESPONSE_HAVE_NO_WORDS，给出更明确提示
      const zsc_friendly = /ASR_RESPONSE_HAVE_NO_WORDS/.test(zsc_txt)
        ? '没有识别到语音内容（可能是静音或音频过短），请上传包含清晰说话声的音频'
        : zsc_msg;
      wy_res.json({ code: 1, msg: zsc_friendly, data: null });
    }
  } catch (zsc_err) {
    console.error('[语音识别] 失败：', zsc_err.message);
    wy_res.json({ code: 1, msg: '语音识别失败：' + zsc_err.message, data: null });
  }
}

module.exports = { zsc_transcribe };
