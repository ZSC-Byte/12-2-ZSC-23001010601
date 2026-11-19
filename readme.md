# 课程作业系统

- 学号：23001010601
- 姓名：邹思成
- 项目类别：自选

## 项目简介

基于原生 HTML / CSS / JavaScript 的前端页面，配合 Node.js + Express 后端接口与 MySQL 数据库的课程作业项目。首页展示项目信息与全部已完成页面的导航入口，并使用 canvas 实现背景粒子动画。

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML、CSS、JavaScript（无框架、无第三方库） |
| 后端 | Node.js + Express（RESTful + MVC，接口前缀 /api） |
| 数据库 | MySQL |

## 目录结构

```
.
├── frontend/            # 前端静态资源（由 express.static 托管）
│   ├── index.html       # 首页：项目信息 + 页面导航
│   ├── css/wy_main.css
│   ├── js/wy_main.js
│   ├── images/
│   └── fonts/
├── backend/             # 后端服务
│   ├── app.js           # Express 应用（cors、静态托管、/api 路由）
│   ├── server.js        # 启动入口，端口 8601
│   ├── routes/          # 路由层
│   ├── controllers/     # 控制器层
│   ├── config/          # 数据库连接池
│   ├── wy_interface.md  # 接口记录
│   └── wy_database.md   # 数据库建表与数据记录
├── AGENTS.md            # 项目开发约定
└── zousicheng_prompt.md # 提示词记录
```

## 运行方式

1. 进入后端目录并安装依赖：

```
cd backend
npm i
```

2. 在 `backend/.env` 中填写数据库凭据：

```
DB_USER=root
DB_PASSWORD=你的数据库密码
DB_HOST=localhost
DB_NAME=wy_db
```

3. 启动服务并访问首页：

```
npm start
```

浏览器打开 http://localhost:8601
