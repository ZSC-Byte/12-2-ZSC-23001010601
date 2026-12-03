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

---

## 2026-11-19 13:52 | 大模型：DeepSeek-V4.1-Flash

提示词全文：

> 请初始化本项目：
> 1、git init + .gitignore（排除 node_modules、.env）+ 首次提交
> 2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
> 3、创建前端首页 index.html，包括姓名、学号、项目名称、项目类别（自选、模仿），所有完成的 html 页面的超链接。有 canvas 背景动画。主体是页面链接导航。页面美观。
> 4、创建 readme.md，在根目录下，包括学号、姓名。

产出：git 初始化并首次提交（64a984e）；重写首页（canvas 粒子动画 + 玻璃拟态导航卡片）；新增 readme.md；.gitignore 补充 .screenshots/、.trae-html-share-packages/；浏览器验证页面渲染、导航链接与控制台均正常。项目名称暂定「课程作业系统」，类别「自选」。

---

## 2026-11-19 13:57 | 大模型：DeepSeek-V4.1-Flash

提示词全文：

> 创建运行后台的bat文件，在根目录下。

产出：新增根目录 start.bat（CRLF、纯 ASCII，避免 cmd 乱码）：自动进入 backend/，npm 不在 PATH 时回退到 %ProgramFiles%\nodejs，缺少 node_modules 时自动安装依赖，随后启动 8601 端口服务；实测 GET /api/health 返回 code=0。

---

## 2026-11-19 13:59 | 大模型：DeepSeek-V4.1-Flash

提示词全文：

> 创建 database.html 页面，输入用户名，密码，链接数据库，数据库使用 mysql，成功和错误都有提示，默认用户名 root，密码 xxxx。

产出：新增 frontend/database.html、css/wy_database.css、js/wy_database.js；后端新增 POST /api/database/test（mysql2 临时连接，按 ECONNREFUSED / ER_ACCESS_DENIED_ERROR / ER_BAD_DB_ERROR 返回中文提示）；首页导航追加「数据库连接」卡片；环境说明：本机仅安装 MySQL Shell/Workbench，未安装 MySQL Server，3306 端口未监听，故当前页面会提示无法连接。

---

## 2026-11-19 14:32 | 大模型：DeepSeek-V4.1-Flash

提示词全文：

> 先帮我安装 MySQL Server

产出：winget 官方 CDN 下载停滞（约 8KB/s），改用华为云镜像下载 mysql-8.0.29-winx64.msi 并管理员静默安装；初始化数据目录、注册 MySQL80 服务并设置开机自启、绑定 127.0.0.1；root 密码设为 xxxx，创建 utf8mb4 数据库 wy_db；backend/.env 写入 DB_PASSWORD；实测 /api/database/test 成功返回 8.0.29 / wy_db，错误密码返回「用户名或密码错误」。新增 backend/wy_database.md。

---

## 2026-11-19 14:35 | 大模型：DeepSeek-V4.1-Flash

提示词全文：

> 完成科技新闻列表页面，新闻的数据存在数据库表里。网页显示后端接口链接和数据内容。

产出：新建数据表 wy_news 并插入 10 条科技新闻；新增 GET /api/news（models/wy_newsModel.js、controllers/wy_newsController.js）；新增 frontend/news.html + css/wy_news.css + js/wy_news.js，页面展示接口链接 GET /api/news 与新闻卡片；首页导航追加「科技新闻」入口；浏览器验证 10 条数据渲染、控制台无报错。

---

## 2026-11-19 14:43 | 大模型：DeepSeek-V4.1-Flash

提示词全文：

> 完成图文列表，图片可以使用网络图片或创建图片，创建一个新的表，网页显示后端接口链接和数据内容。

产出：新建数据表 wy_gallery 并插入 10 条图文；用 GenerateImage 生成 10 张科技主题配图存入 frontend/images/gallery/（约 4.49 MB）并把图片字段改为本地相对路径；新增 GET /api/gallery（models/wy_galleryModel.js、controllers/wy_galleryController.js）；新增 frontend/gallery.html + css/wy_gallery.css + js/wy_gallery.js，页面展示接口链接 GET /api/gallery 与图文卡片网格；首页导航追加「科技图文」入口；浏览器验证 10 张卡片图片全部加载（naturalWidth=2240）、控制台无报错。
