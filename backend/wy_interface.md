# 接口记录（追加写入，禁止覆盖已有内容）

姓名：邹思成 | 学号：23001010601 | 接口前缀：/api | 服务端口：8601

---

## GET /api/health

- 接口路径：/api/health
- HTTP 方法：GET
- 请求参数：无

请求示例：

```
GET http://localhost:8601/api/health
```

- 响应格式（JSON 示例）：

```json
{
  "code": 0,
  "msg": "服务正常",
  "data": {
    "wy_time": "2026-11-19T05:44:02.000Z"
  }
}
```

- 修改时间：2026-11-19 13:44

---

## POST /api/database/test

- 接口路径：/api/database/test
- HTTP 方法：POST
- 请求参数（Content-Type: application/json）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| wy_user | string | 是 | MySQL 用户名，页面默认 root |
| wy_password | string | 否 | MySQL 密码，页面默认 xxxx |
| wy_database | string | 否 | 要连接的数据库名，为空则只验证账号密码 |

请求示例：

```json
{
  "wy_user": "root",
  "wy_password": "xxxx",
  "wy_database": "wy_db"
}
```

- 成功响应示例：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "wy_version": "8.0.40",
    "wy_database": "wy_db",
    "wy_host": "localhost"
  }
}
```

- 失败响应示例（用户名为空）：

```json
{ "code": 1, "msg": "请输入用户名", "data": null }
```

- 失败响应示例（MySQL 未启动）：

```json
{ "code": 1, "msg": "数据库连接失败：无法连接到 MySQL 服务（localhost:3306），请确认 MySQL 服务已启动", "data": null }
```

- 失败响应示例（密码错误）：

```json
{ "code": 1, "msg": "数据库连接失败：用户名或密码错误，请重新输入", "data": null }
```

- 修改时间：2026-11-19 13:59

---

## GET /api/news

- 接口路径：/api/news
- HTTP 方法：GET
- 请求参数：无

请求示例：

```
GET http://localhost:8601/api/news
```

- 响应格式（成功，data 内 wy_total 为总条数，wy_list 为新闻数组，按 wy_publish_time 倒序）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "wy_total": 10,
    "wy_list": [
      {
        "wy_id": 1,
        "wy_title": "国产云端AI训练芯片发布，单卡算力提升40%",
        "wy_summary": "新一代训练芯片采用 chiplet 架构，支持 FP8 与稀疏计算，已在三家智算中心完成适配。",
        "wy_category": "芯片",
        "wy_source": "科技日报",
        "wy_author": "李明",
        "wy_publish_time": "2026-11-19T01:30:00.000Z",
        "wy_views": 12840
      }
    ]
  }
}
```

- 响应格式（失败）：

```json
{ "code": 1, "msg": "查询新闻列表失败", "data": null }
```

- 数据来源：数据库表 wy_news
- 修改时间：2026-11-19 14:35

---

## GET /api/gallery

- 接口路径：/api/gallery
- HTTP 方法：GET
- 请求参数：无

请求示例：

```
GET http://localhost:8601/api/gallery
```

- 响应格式（成功，data 内 wy_total 为总条数，wy_list 为图文数组，按 wy_publish_time 倒序）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "wy_total": 10,
    "wy_list": [
      {
        "wy_id": 1,
        "wy_title": "国产AI训练芯片亮相智算中心",
        "wy_summary": "新一代训练芯片采用 chiplet 封装，单卡 FP8 算力较上一代提升 40%，已进入批量交付阶段。",
        "wy_image_url": "images/gallery/wy_ai_chip.jpg",
        "wy_category": "芯片",
        "wy_author": "李明",
        "wy_publish_time": "2026-11-19T01:30:00.000Z",
        "wy_views": 12840
      }
    ]
  }
}
```

- 响应格式（失败）：

```json
{ "code": 1, "msg": "查询图文列表失败", "data": null }
```

- 数据来源：数据库表 wy_gallery；wy_image_url 为相对路径，前端基于站点根目录解析
- 修改时间：2026-11-19 14:43

---

## /api/chat | POST

**请求体：**
`json
{
  "messages": [
    { "role": "user", "content": "你好" },
    { "role": "assistant", "content": "你好！我是AI助手。" },
    { "role": "user", "content": "今天天气怎么样？" }
  ],
  "system": "你是一个友好的助手",
  "temperature": 0.7,
  "max_tokens": 1024
}
`

**字段说明：**
- messages（必填）：对话历史数组，每项含 ole（system/user/assistant）和 content（字符串）
- system（可选）：独立的 system 提示词，会自动放到 messages 最前面
- 	emperature（可选，0~2）：采样温度，默认 API 默认值
- max_tokens（可选）：最大生成 token 数

**成功响应（code=0）：**
`json
{
  "code": 0,
  "msg": "对话成功",
  "data": {
    "wy_reply": "今天北京天气晴朗，气温约15℃~22℃。",
    "wy_model": "deepseek-ai/DeepSeek-V3",
    "wy_usage": {
      "prompt_tokens": 23,
      "completion_tokens": 18,
      "total_tokens": 41
    }
  }
}
`

**失败响应（code=1）：**
`json
{ "code": 1, "msg": "AI 服务暂时不可用：SILICONFLOW_API_KEY 未配置", "data": null }
`

**修改时间：** 2026-12-03 11:10

---

## /api/chat（扩展）

新增可选参数 **provider**：siliconflow（默认）/ qiniu，后端热切换，无需重启。
新增接口 **GET /api/chat/providers**：返回可用 provider 列表，供前端下拉框读取。

**POST /api/chat 完整请求体：**
`json
{
  "provider": "siliconflow",
  "messages": [
    { "role": "user", "content": "你好" }
  ],
  "system": "你是中华美食街在线客服…",
  "temperature": 0.7
}
`

**错误响应（友好）：**
- Key 无效："API Key 无效（SiliconFlow），请检查 .env 中的 Key 是否正确"
- 网络不可达："网络无法连接到 七牛 AI，请检查网络或稍后重试"
- 超时："AI 服务响应超时，请稍后重试"

**GET /api/chat/providers 响应：**
`json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "wy_providers": [
      { "wy_id": "siliconflow", "wy_name": "SiliconFlow", "wy_model": "deepseek-ai/DeepSeek-V4.1-Flash", "wy_ready": true },
      { "wy_id": "qiniu", "wy_name": "七牛 AI", "wy_model": "qiniu/conatus-free", "wy_ready": true }
    ]
  }
}
`

**修改时间：** 2026-12-03 11:55

---

## 知识库 / 图像识别 / 语音识别 接口

### POST /api/knowledge/upload
- 请求：multipart/form-data，字段 \ile\（支持 txt/md/doc/docx/pdf/ppt/pptx，单文件≤25MB）
- 响应：
\\\json
{ "code": 0, "msg": "上传并解析成功",
  "data": { "zsc_id": 1, "zsc_name": "中华美食街客服手册.txt", "zsc_ext": ".txt",
            "zsc_size": 1858, "zsc_char_count": 773, "zsc_chunk_count": 2,
            "zsc_preview": "中华美食街 · 客服知识手册…" } }
\\\

### GET /api/knowledge/list
- 响应：\{ "code": 0, "msg": "ok", "data": { "zsc_docs": [ { "zsc_id":1, "zsc_name":"…", "zsc_ext":".txt", "zsc_size":1858, "zsc_chunk_count":2, "zsc_created_at":"…" } ] } }\

### DELETE /api/knowledge/:id
- 响应：\{ "code": 0, "msg": "删除成功", "data": { "zsc_deleted": 1 } }\

### POST /api/knowledge/ask（RAG 问答）
- 请求：\{ "zsc_question": "你们的营业时间和招牌菜是什么？", "zsc_provider": "qiniu" }\
- 响应：
\\\json
{ "code": 0, "msg": "问答成功",
  "data": { "zsc_answer": "营业时间：每日10:00-22:00…",
            "zsc_model": "qiniu/conatus-free", "zsc_provider": "qiniu",
            "zsc_usage": { "prompt_tokens": 713, "completion_tokens": 237, "total_tokens": 950 },
            "zsc_sources": [ { "zsc_doc": "中华美食街客服手册.txt", "zsc_seq": 1, "zsc_score": 12.68, "zsc_snippet": "…" } ] } }
\\\

### POST /api/vision（图像识别）
- 请求：multipart/form-data，字段 \ile\（jpg/png/webp/bmp/gif），可选 \zsc_question\
- 模型：\VISION_MODEL=qwen/qwen3.8-omni-flash\（七牛）
- 响应：\{ "code": 0, "msg": "识别成功", "data": { "zsc_description": "这是一张展现…", "zsc_model": "qwen/qwen3.8-omni-flash", "zsc_usage": {…} } }\

### POST /api/asr（语音识别）
- 请求：multipart/form-data，字段 \ile\（wav/mp3/m4a/ogg/webm/flac/aac）
- 模型：\ASR_MODEL=qwen-audio-3.0-asr-flash\（七牛 AI，OpenAI 兼容 /v1/audio/transcriptions）
- 响应：\{ "code": 0, "msg": "语音识别成功", "data": { "zsc_text": "你好，欢迎光临中华美食街，我们的营业时间是每天早上10点到晚上10点。", "zsc_model": "qwen-audio-3.0-asr-flash" } }\
- 静音/无语音时：\{ "code": 1, "msg": "没有识别到语音内容（可能是静音或音频过短），请上传包含清晰说话声的音频" }\

**修改时间：** 2026-12-03 13:30
