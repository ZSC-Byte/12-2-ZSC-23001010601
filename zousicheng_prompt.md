# 提示词记录（追加写入，禁止覆盖已有内容）

姓名：邹思成 | 学号：23001010601

---

## 2026-11-19 13:40 | 大模型：DeepSeek-V4.1-Flash

提示词全文：

> 在当前项目根目录创建 AGENTS.md，写入以下规则。
>
> ## 项目结构与技术栈
> - 前端：frontend/ 目录
>   - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
>   - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
>     fonts/ 存放 iconfont 图标文件（如果有）
> - 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
>   所有接口以 /api/ 为前缀，端口固定为 8xxx（xxx 为本人学号最后三位，示例：学号后 325，则端口为 8325）。
> - 使用 express.static 托管 frontend/ 静态资源目录。
> - 后端通过 cors 中间件开放全部跨域访问，本配置仅用于课程作业。
> - 后端依赖安装：预先将 npm 源切换为国内镜像：
>   npm config set registry `https://registry.npmmirror.com`
> - 后端依赖安装： npm i 包名
> - 数据库：MySQL（用户名 root、密码：****）
> - 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、DB_HOST、DB_NAME），
>   不得出现在代码或 AGENTS.md 中；.env 同时加入 .gitignore
> - 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据
>
> ## 命名与注释
> - CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）一律以 wy_ 开头
> - 每个文件头部包含注释块：姓名 | 学号 | 时间 | 大模型
>
> ## 记录文件（一律追加写入，禁止覆盖已有内容）
> - wangyao_prompt.md（项目根目录）：每次向 AI 发出开发指令后，追加记录：时间 | 提示词全文 | 大模型名称
> - backend/wy_interface.md：每次创建或修改接口后，追加：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
> - backend/wy_database.md：每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT）
> - 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，code=0 表示成功，非 0 表示失败
>
> ## 前端约定
> - 服务器返回的数据和错误信息输出到浏览器控制台（console.log / console.error）
> - 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；文件名包含 detail 的页面除外

补充说明：模板中的 8xxx、****、wangyao、【需修改】等占位符按本人信息解析为 8601、backend/.env 中的 DB_PASSWORD、zousicheng、邹思成 / 23001010601。

---

## 2026-11-19 13:44 | 大模型：DeepSeek-V4.1-Flash

提示词全文：

> 好的，按这个方案开始开发

产出：frontend/ 静态页面骨架（index.html、css/wy_main.css、js/wy_main.js）、backend/ Express 骨架（app.js、server.js、routes、controllers、config/wy_db.js）、backend/.env、.gitignore。

---

## 2026-11-19 13:48 | 大模型：DeepSeek-V4.1-Flash

提示词全文：

> 好的，执行吧

产出：安装 Node.js LTS（v26.13.1）+ npm 11.20.0，npm 源切换为 https://registry.npmmirror.com，backend 安装 81 个依赖包；启动服务并验证 GET /api/health 返回 code=0、首页 200、未知接口返回统一 404 JSON。
