/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/
const wy_https = require('https');

/** 支持的 provider 配置表（.env 里对应的变量前缀） */
const wy_PROVIDERS = {
  siliconflow: {
    name: 'SiliconFlow',
    keyEnv: 'SILICONFLOW_API_KEY',
    urlEnv: 'SILICONFLOW_BASE_URL',
    modelEnv: 'SILICONFLOW_MODEL',
    defaultUrl: 'https://api.siliconflow.cn/v1',
    defaultModel: 'deepseek-ai/DeepSeek-V4.1-Flash'
  },
  qiniu: {
    name: '七牛 AI',
    keyEnv: 'QINIU_API_KEY',
    urlEnv: 'QINIU_BASE_URL',
    modelEnv: 'QINIU_MODEL',
    defaultUrl: 'https://api.qnaigc.com/v1',
    defaultModel: 'qiniu/conatus-free'
  }
};

function wy_maskKey(wy_key) {
  if (!wy_key) return '(none)';
  if (wy_key.length <= 10) return wy_key.slice(0, 4) + '...';
  return wy_key.slice(0, 4) + '...' + wy_key.slice(-4);
}

/** 根据 provider 名取 baseUrl / model / key */
function wy_getProviderConfig(wy_provider) {
  const wy_cfg = wy_PROVIDERS[wy_provider];
  if (!wy_cfg) return null;
  const wy_key = process.env[wy_cfg.keyEnv] || '';
  const wy_baseUrl = process.env[wy_cfg.urlEnv] || wy_cfg.defaultUrl;
  const wy_model = process.env[wy_cfg.modelEnv] || wy_cfg.defaultModel;
  return { name: wy_cfg.name, key: wy_key, baseUrl: wy_baseUrl, model: wy_model };
}

/** 统一友好错误信息生成 */
function wy_friendlyError(wy_provider, wy_errMsg) {
  if (/Token is invalid|Unauthorized|Invalid API key|401/i.test(wy_errMsg)) {
    return 'API Key 无效（' + wy_provider + '），请检查 .env 中的 Key 是否正确';
  }
  if (/ENOTFOUND|ETIMEDOUT|ECONNREFUSED|network/i.test(wy_errMsg)) {
    return '网络无法连接到 ' + wy_provider + '，请检查网络或稍后重试';
  }
  if (/timeout/i.test(wy_errMsg)) {
    return 'AI 服务响应超时，请稍后重试';
  }
  if (/ECONNRESET/i.test(wy_errMsg)) {
    return 'AI 服务连接被重置，请稍后重试';
  }
  return 'AI 服务暂时不可用：' + wy_errMsg;
}

function wy_callProvider(wy_baseUrl, wy_key, wy_model, wy_payload, wy_timeout) {
  return new Promise((wy_resolve, wy_reject) => {
    if (!wy_key) { wy_reject(new Error('API Key 未配置')); return; }
    const wy_url = new URL(wy_baseUrl + '/chat/completions');
    const wy_body = JSON.stringify({ model: wy_model, ...wy_payload });
    const wy_options = {
      method: 'POST', hostname: wy_url.hostname, port: 443, path: wy_url.pathname,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(wy_body),
        'Authorization': 'Bearer ' + wy_key
      },
      timeout: wy_timeout
    };
    const wy_req = wy_https.request(wy_options, (wy_res) => {
      let wy_data = '';
      wy_res.on('data', (wy_chunk) => { wy_data += wy_chunk; });
      wy_res.on('end', () => {
        try {
          const wy_json = JSON.parse(wy_data || '{}');
          if (wy_res.statusCode >= 200 && wy_res.statusCode < 300) { wy_resolve(wy_json); }
          else {
            const wy_msg = wy_json.error?.message || wy_json.message || ('HTTP ' + wy_res.statusCode);
            wy_reject(new Error('HTTP ' + wy_res.statusCode + ': ' + wy_msg));
          }
        } catch (wy_parseErr) {
          wy_reject(new Error('响应解析失败: ' + wy_data.slice(0, 200)));
        }
      });
    });
    wy_req.on('timeout', () => { wy_req.destroy(); wy_reject(new Error('timeout')); });
    wy_req.on('error', (wy_err) => { wy_reject(new Error(wy_err.message)); });
    wy_req.write(wy_body);
    wy_req.end();
  });
}

function wy_sanitizeMessages(wy_raw) {
  if (!Array.isArray(wy_raw) || wy_raw.length === 0) return null;
  return wy_raw
    .filter((wy_m) => wy_m && typeof wy_m.content === 'string' && ['system', 'user', 'assistant'].includes(wy_m.role))
    .map((wy_m) => ({ role: wy_m.role, content: wy_m.content }));
}

async function wy_chat(wy_req, wy_res) {
  const wy_providerName = (wy_req.body.provider || 'siliconflow').toString().toLowerCase();
  const wy_cfg = wy_getProviderConfig(wy_providerName);
  if (!wy_cfg) {
    const wy_valid = Object.keys(wy_PROVIDERS).join(' / ');
    wy_res.json({ code: 1, msg: '未知的 provider，请使用：' + wy_valid, data: null });
    return;
  }

  const wy_messages = wy_sanitizeMessages(wy_req.body.messages);
  if (!wy_messages) { wy_res.json({ code: 1, msg: 'messages 不能为空', data: null }); return; }

  const wy_systemPrompt = typeof wy_req.body.system === 'string' ? wy_req.body.system.trim() : '';
  const wy_fullMessages = wy_systemPrompt
    ? [{ role: 'system', content: wy_systemPrompt }, ...wy_messages]
    : wy_messages;

  const wy_payload = { messages: wy_fullMessages, stream: false };
  const wy_temp = Number(wy_req.body.temperature);
  if (!isNaN(wy_temp) && wy_temp >= 0 && wy_temp <= 2) wy_payload.temperature = wy_temp;
  const wy_maxTokens = Number(wy_req.body.max_tokens);
  if (!isNaN(wy_maxTokens) && wy_maxTokens > 0) wy_payload.max_tokens = wy_maxTokens;

  const wy_timeout = Number(process.env.AI_TIMEOUT) || 60000;

  console.log('[AI Chat] → provider=' + wy_providerName + ' (' + wy_cfg.name + ') model=' + wy_cfg.model + ' key=' + wy_maskKey(wy_cfg.key));

  try {
    const wy_apiRes = await wy_callProvider(wy_cfg.baseUrl, wy_cfg.key, wy_cfg.model, wy_payload, wy_timeout);
    const wy_choice = wy_apiRes.choices && wy_apiRes.choices[0];
    const wy_reply = wy_choice && wy_choice.message ? wy_choice.message.content : '';
    const wy_usage = wy_apiRes.usage || null;
    wy_res.json({
      code: 0, msg: '对话成功',
      data: { wy_reply, wy_model: wy_apiRes.model || wy_cfg.model, wy_provider: wy_providerName, wy_usage }
    });
  } catch (wy_err) {
    console.error('[AI Chat] ← provider=' + wy_providerName, wy_err.message);
    wy_res.json({ code: 1, msg: wy_friendlyError(wy_cfg.name, wy_err.message), data: null });
  }
}

/** GET /api/chat/providers —— 返回支持的 provider 列表与简短说明（前端下拉框用） */
function wy_listProviders(wy_req, wy_res) {
  const wy_list = Object.keys(wy_PROVIDERS).map((wy_key) => {
    const wy_cfg = wy_PROVIDERS[wy_key];
    const wy_hasKey = !!process.env[wy_cfg.keyEnv];
    return { wy_id: wy_key, wy_name: wy_cfg.name, wy_model: process.env[wy_cfg.modelEnv] || wy_cfg.defaultModel, wy_ready: wy_hasKey };
  });
  wy_res.json({ code: 0, msg: 'ok', data: { wy_providers: wy_list } });
}

module.exports = { wy_chat, wy_listProviders };
