/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/
const zsc_https = require('https');

/** 平台配置表：新增平台只需在这里加一条，业务代码不用改 */
const zsc_PROVIDERS = {
  siliconflow: {
    zsc_name: 'SiliconFlow',
    zsc_keyEnv: 'SILICONFLOW_API_KEY',
    zsc_urlEnv: 'SILICONFLOW_BASE_URL',
    zsc_modelEnv: 'SILICONFLOW_MODEL',
    zsc_defaultUrl: 'https://api.siliconflow.cn/v1',
    zsc_defaultModel: 'deepseek-ai/DeepSeek-V4.1-Flash'
  },
  qiniu: {
    zsc_name: '七牛 AI',
    zsc_keyEnv: 'QINIU_API_KEY',
    zsc_urlEnv: 'QINIU_BASE_URL',
    zsc_modelEnv: 'QINIU_MODEL',
    zsc_defaultUrl: 'https://api.qnaigc.com/v1',
    zsc_defaultModel: 'qiniu/conatus-free'
  }
};

function zsc_maskKey(zsc_key) {
  if (!zsc_key) return '(none)';
  if (zsc_key.length <= 10) return zsc_key.slice(0, 4) + '...';
  return zsc_key.slice(0, 4) + '...' + zsc_key.slice(-4);
}

/** 读取某个平台的 key / baseUrl / model */
function zsc_resolveProvider(zsc_provider) {
  const zsc_cfg = zsc_PROVIDERS[zsc_provider];
  if (!zsc_cfg) return null;
  return {
    zsc_id: zsc_provider,
    zsc_name: zsc_cfg.zsc_name,
    zsc_key: process.env[zsc_cfg.zsc_keyEnv] || '',
    zsc_baseUrl: process.env[zsc_cfg.zsc_urlEnv] || zsc_cfg.zsc_defaultUrl,
    zsc_model: process.env[zsc_cfg.zsc_modelEnv] || zsc_cfg.zsc_defaultModel
  };
}

/** 把日志里的超长 base64 截断，避免刷屏 */
function zsc_trimForLog(zsc_obj) {
  const zsc_str = typeof zsc_obj === 'string' ? zsc_obj : JSON.stringify(zsc_obj);
  if (!zsc_str) return '';
  return zsc_str.replace(/data:([a-z/+.-]+);base64,[A-Za-z0-9+/=]{200,}/g, 'data:$1;base64,<base64已省略>');
}

/** 调用 OpenAI 兼容的 chat/completions，返回完整原始响应 */
function zsc_requestChat(zsc_cfg, zsc_payload, zsc_timeout) {
  return new Promise((zsc_resolve, zsc_reject) => {
    if (!zsc_cfg.zsc_key) { zsc_reject(new Error('API Key 未配置')); return; }
    const zsc_url = new URL(zsc_cfg.zsc_baseUrl + '/chat/completions');
    const zsc_body = JSON.stringify(zsc_payload);

    // 需求：控制台输出「发送给大模型的数据」
    console.log('\n[LLM请求] provider=' + zsc_cfg.zsc_name + ' model=' + zsc_cfg.zsc_model + ' key=' + zsc_maskKey(zsc_cfg.zsc_key));
    console.log('[LLM请求] body=' + zsc_trimForLog(zsc_body).slice(0, 6000));

    const zsc_options = {
      method: 'POST', hostname: zsc_url.hostname, port: 443, path: zsc_url.pathname,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(zsc_body),
        'Authorization': 'Bearer ' + zsc_cfg.zsc_key
      },
      timeout: zsc_timeout
    };

    const zsc_req = zsc_https.request(zsc_options, (zsc_res) => {
      let zsc_data = '';
      zsc_res.on('data', (zsc_chunk) => { zsc_data += zsc_chunk; });
      zsc_res.on('end', () => {
        // 需求：控制台输出「接收自大模型的数据」
        console.log('[LLM响应] status=' + zsc_res.statusCode + ' body=' + zsc_trimForLog(zsc_data).slice(0, 6000));
        try {
          const zsc_json = JSON.parse(zsc_data || '{}');
          if (zsc_res.statusCode >= 200 && zsc_res.statusCode < 300) {
            zsc_resolve(zsc_json);
          } else {
            const zsc_msg = (zsc_json.error && zsc_json.error.message) || zsc_json.message || ('HTTP ' + zsc_res.statusCode);
            zsc_reject(new Error('HTTP ' + zsc_res.statusCode + ': ' + zsc_msg));
          }
        } catch (zsc_err) {
          zsc_reject(new Error('响应解析失败: ' + zsc_data.slice(0, 200)));
        }
      });
    });
    zsc_req.on('timeout', () => { zsc_req.destroy(); zsc_reject(new Error('timeout')); });
    zsc_req.on('error', (zsc_err) => { zsc_reject(new Error(zsc_err.message)); });
    zsc_req.write(zsc_body);
    zsc_req.end();
  });
}

/**
 * 通用对话调用
 * @param {Array} zsc_messages OpenAI 格式消息（支持多模态 content 数组）
 * @param {Object} zsc_opts { zsc_provider, zsc_model, zsc_temperature, zsc_maxTokens }
 * @return {Promise<{zsc_text, zsc_reasoning, zsc_raw, zsc_model, zsc_usage}>}
 */
async function zsc_chat(zsc_messages, zsc_opts) {
  zsc_opts = zsc_opts || {};
  const zsc_provider = zsc_opts.zsc_provider || 'qiniu';
  const zsc_cfg = zsc_resolveProvider(zsc_provider);
  if (!zsc_cfg) throw new Error('未知平台：' + zsc_provider);

  const zsc_payload = {
    model: zsc_opts.zsc_model || zsc_cfg.zsc_model,
    messages: zsc_messages,
    stream: false
  };
  if (typeof zsc_opts.zsc_temperature === 'number') zsc_payload.temperature = zsc_opts.zsc_temperature;
  if (typeof zsc_opts.zsc_maxTokens === 'number') zsc_payload.max_tokens = zsc_opts.zsc_maxTokens;

  const zsc_timeout = Number(process.env.AI_TIMEOUT) || 120000;
  const zsc_raw = await zsc_requestChat(zsc_cfg, zsc_payload, zsc_timeout);
  const zsc_choice = (zsc_raw.choices && zsc_raw.choices[0]) || {};
  const zsc_message = zsc_choice.message || {};
  const zsc_text = zsc_message.content || '';
  const zsc_reasoning = zsc_message.reasoning_content || '';
  return {
    zsc_text: zsc_text || zsc_reasoning, // 部分推理模型 content 为空时回退到 reasoning_content
    zsc_contentOnly: zsc_text,
    zsc_reasoning,
    zsc_raw,
    zsc_model: zsc_raw.model || zsc_payload.model,
    zsc_usage: zsc_raw.usage || null,
    zsc_provider: zsc_provider
  };
}

/** 统一把上游错误翻译成友好提示 */
function zsc_friendlyError(zsc_errMsg) {
  if (/401|Unauthorized|invalid.*key|Token is invalid|model_not_found|does not exist/i.test(zsc_errMsg)) {
    return 'API Key 或模型配置无效，请检查 backend/.env';
  }
  if (/ENOTFOUND|ECONNREFUSED|network/i.test(zsc_errMsg)) return '网络无法连接 AI 服务，请检查网络';
  if (/timeout/i.test(zsc_errMsg)) return 'AI 服务响应超时，请稍后重试';
  return 'AI 服务暂时不可用：' + zsc_errMsg;
}

module.exports = { zsc_PROVIDERS, zsc_resolveProvider, zsc_chat, zsc_maskKey, zsc_trimForLog, zsc_friendlyError };
