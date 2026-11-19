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
