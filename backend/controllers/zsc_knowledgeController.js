/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/
const zsc_path = require('path');
const zsc_knowledgeModel = require('../models/zsc_knowledgeModel');
const zsc_parser = require('../services/zsc_parser');
const zsc_llm = require('../services/zsc_llm');

/** 中文按二元组切词 + 英文/数字按单词，用于轻量关键词打分检索 */
function zsc_tokenize(zsc_text) {
  const zsc_lower = (zsc_text || '').toLowerCase();
  const zsc_tokens = [];
  // 英文/数字
  const zsc_words = zsc_lower.match(/[a-z0-9_]{2,}/g) || [];
  zsc_tokens.push(...zsc_words);
  // 中文二元组
  const zsc_cn = zsc_lower.replace(/[^\u4e00-\u9fa5]+/g, ' ');
  zsc_cn.split(/\s+/).forEach((zsc_seg) => {
    for (let zsc_i = 0; zsc_i + 1 < zsc_seg.length; zsc_i++) {
      zsc_tokens.push(zsc_seg.slice(zsc_i, zsc_i + 2));
    }
  });
  return zsc_tokens.filter((zsc_t) => zsc_t.length >= 2);
}

/** 检索 TopK 片段 */
function zsc_retrieve(zsc_question, zsc_chunks, zsc_topK) {
  const zsc_qTokens = zsc_tokenize(zsc_question);
  if (!zsc_qTokens.length) return [];
  const zsc_df = {};
  zsc_chunks.forEach((zsc_c) => {
    const zsc_set = new Set(zsc_tokenize(zsc_c.zsc_content + ' ' + zsc_c.zsc_name));
    Object.keys(zsc_set).forEach((zsc_t) => { zsc_df[zsc_t] = (zsc_df[zsc_t] || 0) + 1; });
  });
  const zsc_N = zsc_chunks.length || 1;
  const zsc_scored = zsc_chunks.map((zsc_c) => {
    const zsc_content = (zsc_c.zsc_content + ' ' + zsc_c.zsc_name).toLowerCase();
    let zsc_score = 0;
    zsc_qTokens.forEach((zsc_t) => {
      const zsc_count = zsc_content.split(zsc_t).length - 1;
      if (zsc_count > 0) {
        const zsc_idf = Math.log(1 + zsc_N / (1 + (zsc_df[zsc_t] || 0)));
        zsc_score += (1 + Math.log(zsc_count)) * zsc_idf;
      }
    });
    return { zsc_chunk: zsc_c, zsc_score: zsc_score };
  }).filter((zsc_x) => zsc_x.zsc_score > 0);

  zsc_scored.sort((zsc_a, zsc_b) => zsc_b.zsc_score - zsc_a.zsc_score);
  return zsc_scored.slice(0, zsc_topK || 3);
}

/** POST /api/knowledge/upload —— 上传并解析知识库文件 */
async function zsc_upload(wy_req, wy_res) {
  if (!wy_req.file) {
    wy_res.json({ code: 1, msg: '请选择要上传的文件', data: null });
    return;
  }
  try {
    // multer 按 latin1 解码文件名，这里转回 UTF-8，避免中文文件名乱码
    const zsc_origName = Buffer.from(wy_req.file.originalname, 'latin1').toString('utf8');
    const zsc_ext = zsc_path.extname(zsc_origName).toLowerCase();
    console.log('[知识库] 收到上传：' + zsc_origName + ' size=' + wy_req.file.size + ' type=' + zsc_ext);

    const zsc_text = await zsc_parser.zsc_parseFile(zsc_origName, wy_req.file.buffer);
    if (!zsc_text || !zsc_text.trim()) {
      wy_res.json({ code: 1, msg: '文件解析后没有可用的文本内容（可能为扫描件或空文件）', data: null });
      return;
    }
    const zsc_chunks = zsc_parser.zsc_splitChunks(zsc_text, 400, 60);
    const zsc_docId = await zsc_knowledgeModel.zsc_insertDoc({
      zsc_name: zsc_origName,
      zsc_ext: zsc_ext,
      zsc_size: wy_req.file.size,
      zsc_text: zsc_text.slice(0, 200000),
      zsc_chunk_count: zsc_chunks.length
    });
    await zsc_knowledgeModel.zsc_insertChunks(zsc_docId, zsc_chunks);

    console.log('[知识库] 解析完成：docId=' + zsc_docId + ' 字符数=' + zsc_text.length + ' 分块数=' + zsc_chunks.length);
    wy_res.json({
      code: 0,
      msg: '上传并解析成功',
      data: {
        zsc_id: zsc_docId,
        zsc_name: zsc_origName,
        zsc_ext: zsc_ext,
        zsc_size: wy_req.file.size,
        zsc_char_count: zsc_text.length,
        zsc_chunk_count: zsc_chunks.length,
        zsc_preview: zsc_text.slice(0, 200)
      }
    });
  } catch (zsc_err) {
    console.error('[知识库] 上传失败：', zsc_err.message);
    wy_res.json({ code: 1, msg: '上传失败：' + zsc_err.message, data: null });
  }
}

/** GET /api/knowledge/list */
async function zsc_list(wy_req, wy_res) {
  try {
    const zsc_docs = await zsc_knowledgeModel.zsc_listDocs();
    wy_res.json({ code: 0, msg: 'ok', data: { zsc_docs } });
  } catch (zsc_err) {
    wy_res.json({ code: 1, msg: '查询失败：' + zsc_err.message, data: null });
  }
}

/** DELETE /api/knowledge/:id */
async function zsc_remove(wy_req, wy_res) {
  const zsc_id = Number(wy_req.params.id);
  if (!zsc_id) { wy_res.json({ code: 1, msg: '缺少文档ID', data: null }); return; }
  try {
    const zsc_n = await zsc_knowledgeModel.zsc_deleteDoc(zsc_id);
    wy_res.json({ code: zsc_n ? 0 : 1, msg: zsc_n ? '删除成功' : '文档不存在', data: { zsc_deleted: zsc_n } });
  } catch (zsc_err) {
    wy_res.json({ code: 1, msg: '删除失败：' + zsc_err.message, data: null });
  }
}

/** POST /api/knowledge/ask —— 基于知识库的 RAG 问答 */
async function zsc_ask(wy_req, wy_res) {
  const zsc_question = (wy_req.body.zsc_question || '').trim();
  const zsc_provider = wy_req.body.zsc_provider || process.env.RAG_PROVIDER || 'qiniu';
  if (!zsc_question) { wy_res.json({ code: 1, msg: '请输入问题', data: null }); return; }

  try {
    const zsc_chunks = await zsc_knowledgeModel.zsc_allChunks();
    if (!zsc_chunks.length) {
      wy_res.json({ code: 1, msg: '知识库为空，请先上传知识库文件', data: null });
      return;
    }
    const zsc_hits = zsc_retrieve(zsc_question, zsc_chunks, 3);
    const zsc_context = zsc_hits.map((zsc_h, zsc_i) =>
      '【片段' + (zsc_i + 1) + '｜来源：' + zsc_h.zsc_chunk.zsc_name + ' 第' + zsc_h.zsc_chunk.zsc_seq + '块】\n' + zsc_h.zsc_chunk.zsc_content
    ).join('\n\n');

    const zsc_messages = [
      { role: 'system', content: '你是企业知识库客服。只能依据下面提供的知识库片段回答；如果片段里没有答案，请明确回答“知识库中没有找到相关信息”，不要编造。回答使用中文，简洁准确。' },
      { role: 'user', content: '知识库片段：\n' + (zsc_context || '（无匹配片段）') + '\n\n用户问题：' + zsc_question }
    ];

    console.log('\n[RAG] 检索到 ' + zsc_hits.length + ' 个片段，准备发送给大模型');
    const zsc_result = await zsc_llm.zsc_chat(zsc_messages, { zsc_provider: zsc_provider, zsc_temperature: 0.2, zsc_maxTokens: 800 });

    wy_res.json({
      code: 0,
      msg: '问答成功',
      data: {
        zsc_answer: zsc_result.zsc_text,
        zsc_model: zsc_result.zsc_model,
        zsc_provider: zsc_result.zsc_provider,
        zsc_usage: zsc_result.zsc_usage,
        zsc_sources: zsc_hits.map((zsc_h) => ({
          zsc_doc: zsc_h.zsc_chunk.zsc_name,
          zsc_seq: zsc_h.zsc_chunk.zsc_seq,
          zsc_score: Number(zsc_h.zsc_score.toFixed(2)),
          zsc_snippet: zsc_h.zsc_chunk.zsc_content.slice(0, 120)
        }))
      }
    });
  } catch (zsc_err) {
    console.error('[RAG] 失败：', zsc_err.message);
    wy_res.json({ code: 1, msg: zsc_llm.zsc_friendlyError(zsc_err.message), data: null });
  }
}

module.exports = { zsc_upload, zsc_list, zsc_remove, zsc_ask };
