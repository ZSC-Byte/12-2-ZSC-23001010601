/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/
const zsc_fs = require('fs');
const zsc_path = require('path');
const zsc_os = require('os');

/** 从二进制缓冲里提取可读字符串（老版 .doc/.ppt 的兜底方案） */
function zsc_extractBinaryStrings(zsc_buf) {
  const zsc_parts = [];
  // UTF-16LE（Office 老格式正文多为 UTF-16LE）
  let zsc_cur = '';
  for (let zsc_i = 0; zsc_i + 1 < zsc_buf.length; zsc_i += 2) {
    const zsc_code = zsc_buf.readUInt16LE(zsc_i);
    const zsc_ok = (zsc_code >= 0x4e00 && zsc_code <= 0x9fff) || (zsc_code >= 0x3000 && zsc_code <= 0x303f) ||
                   (zsc_code >= 0x20 && zsc_code <= 0x7e) || zsc_code === 0x0d || zsc_code === 0x0a;
    if (zsc_ok) {
      zsc_cur += String.fromCharCode(zsc_code);
    } else {
      if (zsc_cur.trim().length >= 4) zsc_parts.push(zsc_cur.trim());
      zsc_cur = '';
    }
  }
  if (zsc_cur.trim().length >= 4) zsc_parts.push(zsc_cur.trim());
  // ASCII 单字节兜底
  let zsc_ascii = '';
  for (let zsc_j = 0; zsc_j < zsc_buf.length; zsc_j++) {
    const zsc_b = zsc_buf[zsc_j];
    if (zsc_b >= 0x20 && zsc_b <= 0x7e) zsc_ascii += String.fromCharCode(zsc_b);
    else zsc_ascii += ' ';
  }
  return (zsc_parts.join('\n') + '\n' + zsc_ascii).replace(/[ \t]{2,}/g, ' ').trim();
}

/** 解析 pptx：读取 ppt/slides/slideN.xml 中的 <a:t> 文本 */
async function zsc_parsePptx(zsc_buf) {
  const zsc_JSZip = require('jszip');
  const zsc_zip = await zsc_JSZip.loadAsync(zsc_buf);
  const zsc_files = Object.keys(zsc_zip.files)
    .filter((zsc_f) => /^ppt\/slides\/slide\d+\.xml$/.test(zsc_f))
    .sort((zsc_a, zsc_b) => {
      const zsc_na = Number((zsc_a.match(/slide(\d+)/) || [])[1] || 0);
      const zsc_nb = Number((zsc_b.match(/slide(\d+)/) || [])[1] || 0);
      return zsc_na - zsc_nb;
    });
  const zsc_out = [];
  for (const zsc_f of zsc_files) {
    const zsc_xml = await zsc_zip.file(zsc_f).async('string');
    const zsc_texts = [];
    const zsc_re = /<a:t>([\s\S]*?)<\/a:t>/g;
    let zsc_m;
    while ((zsc_m = zsc_re.exec(zsc_xml)) !== null) {
      const zsc_t = zsc_m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
      if (zsc_t) zsc_texts.push(zsc_t);
    }
    if (zsc_texts.length) zsc_out.push('【第' + zsc_files.indexOf(zsc_f) + 1 + '页】' + zsc_texts.join(' '));
  }
  return zsc_out.join('\n');
}

/** 主解析入口：返回纯文本 */
async function zsc_parseFile(zsc_originalName, zsc_buf) {
  const zsc_ext = zsc_path.extname(zsc_originalName).toLowerCase();
  if (zsc_ext === '.txt' || zsc_ext === '.md' || zsc_ext === '.csv') {
    return zsc_buf.toString('utf8');
  }
  if (zsc_ext === '.docx') {
    const zsc_mammoth = require('mammoth');
    const zsc_res = await zsc_mammoth.extractRawText({ buffer: zsc_buf });
    return zsc_res.value || '';
  }
  if (zsc_ext === '.doc') {
    const zsc_WordExtractor = require('word-extractor');
    const zsc_tmp = zsc_path.join(zsc_os.tmpdir(), 'zsc_' + Date.now() + '.doc');
    zsc_fs.writeFileSync(zsc_tmp, zsc_buf);
    try {
      const zsc_extractor = new zsc_WordExtractor();
      const zsc_doc = await zsc_extractor.extract(zsc_tmp);
      const zsc_body = zsc_doc.getBody() || '';
      if (zsc_body.trim()) return zsc_body;
      return zsc_extractBinaryStrings(zsc_buf);
    } catch (zsc_err) {
      return zsc_extractBinaryStrings(zsc_buf);
    } finally {
      try { zsc_fs.unlinkSync(zsc_tmp); } catch (zsc_e) {}
    }
  }
  if (zsc_ext === '.pdf') {
    const zsc_pdfParse = require('pdf-parse');
    const zsc_res = await zsc_pdfParse(zsc_buf);
    return zsc_res.text || '';
  }
  if (zsc_ext === '.pptx') {
    return zsc_parsePptx(zsc_buf);
  }
  if (zsc_ext === '.ppt') {
    return zsc_extractBinaryStrings(zsc_buf);
  }
  throw new Error('暂不支持的文件类型：' + zsc_ext + '（支持 txt/md/doc/docx/pdf/ppt/pptx）');
}

/** 文本切块：每块约 zsc_size 字，重叠 zsc_overlap 字 */
function zsc_splitChunks(zsc_text, zsc_size, zsc_overlap) {
  zsc_size = zsc_size || 400;
  zsc_overlap = zsc_overlap || 60;
  const zsc_clean = (zsc_text || '').replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/[ \t]{2,}/g, ' ').trim();
  if (!zsc_clean) return [];
  // 先按段落组织，段落过长再硬切
  const zsc_paras = zsc_clean.split(/\n+/).filter((zsc_p) => zsc_p.trim());
  const zsc_chunks = [];
  let zsc_cur = '';
  for (const zsc_p of zsc_paras) {
    if ((zsc_cur + '\n' + zsc_p).length <= zsc_size) {
      zsc_cur = zsc_cur ? zsc_cur + '\n' + zsc_p : zsc_p;
    } else {
      if (zsc_cur) zsc_chunks.push(zsc_cur);
      if (zsc_p.length <= zsc_size) {
        zsc_cur = zsc_p;
      } else {
        for (let zsc_i = 0; zsc_i < zsc_p.length; zsc_i += zsc_size - zsc_overlap) {
          zsc_chunks.push(zsc_p.slice(zsc_i, zsc_i + zsc_size));
        }
        zsc_cur = '';
      }
    }
  }
  if (zsc_cur) zsc_chunks.push(zsc_cur);
  return zsc_chunks;
}

module.exports = { zsc_parseFile, zsc_splitChunks, zsc_extractBinaryStrings };
