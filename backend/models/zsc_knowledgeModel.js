/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/
const zsc_db = require('../config/wy_db');

/** 知识库文档列表（不含正文，节省带宽） */
async function zsc_listDocs() {
  const [zsc_rows] = await zsc_db.query(
    `SELECT zsc_id, zsc_name, zsc_ext, zsc_size, zsc_chunk_count, zsc_created_at
       FROM zsc_knowledge_doc
      ORDER BY zsc_id DESC`
  );
  return zsc_rows;
}

/** 新增文档，返回自增ID */
async function zsc_insertDoc(zsc_doc) {
  const [zsc_res] = await zsc_db.query(
    `INSERT INTO zsc_knowledge_doc (zsc_name, zsc_ext, zsc_size, zsc_text, zsc_chunk_count)
     VALUES (?, ?, ?, ?, ?)`,
    [zsc_doc.zsc_name, zsc_doc.zsc_ext, zsc_doc.zsc_size, zsc_doc.zsc_text, zsc_doc.zsc_chunk_count]
  );
  return zsc_res.insertId;
}

/** 批量写入分块 */
async function zsc_insertChunks(zsc_docId, zsc_chunks) {
  if (!zsc_chunks.length) return;
  const zsc_values = zsc_chunks.map((zsc_c, zsc_i) => [zsc_docId, zsc_i + 1, zsc_c]);
  await zsc_db.query(
    `INSERT INTO zsc_knowledge_chunk (zsc_doc_id, zsc_seq, zsc_content) VALUES ?`,
    [zsc_values]
  );
}

/** 删除文档及其分块 */
async function zsc_deleteDoc(zsc_docId) {
  await zsc_db.query(`DELETE FROM zsc_knowledge_chunk WHERE zsc_doc_id = ?`, [zsc_docId]);
  const [zsc_res] = await zsc_db.query(`DELETE FROM zsc_knowledge_doc WHERE zsc_id = ?`, [zsc_docId]);
  return zsc_res.affectedRows;
}

/** 取出全部分块（含文档名），用于关键词检索 */
async function zsc_allChunks() {
  const [zsc_rows] = await zsc_db.query(
    `SELECT c.zsc_id, c.zsc_doc_id, c.zsc_seq, c.zsc_content, d.zsc_name
       FROM zsc_knowledge_chunk c
       JOIN zsc_knowledge_doc d ON d.zsc_id = c.zsc_doc_id
      ORDER BY c.zsc_doc_id, c.zsc_seq`
  );
  return zsc_rows;
}

module.exports = { zsc_listDocs, zsc_insertDoc, zsc_insertChunks, zsc_deleteDoc, zsc_allChunks };
