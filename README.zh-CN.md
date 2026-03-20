[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/DnqlZtdt)

**语言：** [English](README.md) · 中文

# StockForm

**CSCC09 全栈课程项目**：股票行情与**模拟交易** Web 应用。用户可浏览标的、查看 K 线/资讯、使用账户余额**买入/卖出**、管理自选、添加好友、实时聊天与排行榜（Socket.io）。

**技术栈：** React 18 · Express · MongoDB (Mongoose) · Socket.io · Finnhub / Yahoo Finance · Session 登录 · GitHub / Google OAuth（可选）· 邮件（注册验证 / 重置密码）

---

## 功能概览

| 模块 | 说明 |
|------|------|
| 认证 | 注册、登录、邮箱验证、重置密码；支持 GitHub / Google OAuth（需配置） |
| 首页 | 股票列表、市场相关资讯摘要 |
| 个股 | 行情与图表、公司简介、推荐、新闻、模拟买入/卖出 |
| 自选 | 收藏与管理关注标的 |
| 社交 | 搜索用户、好友申请、好友列表、私聊（WebSocket） |
| 排行 | 资产等排行，服务端事件驱动更新 |
| 账户 | 个人资料、当前持仓与资产 |

---

## 仓库结构

```
project-stockform/
├── client/          # React 前端（Create React App）
│   ├── public/
│   └── src/         # 页面与组件（路由、Socket、图表等）
└── server/          # Node 后端（Express + Socket.io）
    ├── Model/       # Mongoose 模型
    ├── routes/      # OAuth 等路由
    └── index.mjs    # 入口与 API
```

---

## 环境要求

- **Node.js**（建议 LTS）
- **MongoDB**（本地或 [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)）
- **Finnhub** [API Key](https://finnhub.io/)（行情数据）
- 若使用 OAuth / 发信：对应开发者控制台与邮箱 SMTP 配置

---

## 本地运行

### 1. 安装依赖

```bash
cd server && npm install
cd ../client && npm install
```

### 2. 配置环境变量

在 **`server/`** 下创建 `.env`（勿提交到 Git），示例：

```env
PORT=5001
MONGODB_URL=mongodb://127.0.0.1:27017/stockform
SESSION_SECRET=your-random-secret

FRONTEND_URL=http://localhost:3000

FINNHUB_API_KEY=your-finnhub-api-key

# 邮件（注册验证 / 重置密码）
DEVELOPER_EMAIL=your@gmail.com
DEVELOPER_EMAIL_PASSWORD=your-app-password

# GitHub OAuth（可选）
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GITHUB_CALLBACK_URL=http://localhost:5001/oauth/github/callback

# Google OAuth（可选，需与前端回调一致）
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

在 **`client/`** 下创建 `.env`：

```env
REACT_APP_API_BASE_URL=http://localhost:5001/api
REACT_APP_SOCKET_URL=http://localhost:5001
# 若组件中使用 WebSocket 行情等，按需配置：
# REACT_APP_WS_URL=ws://localhost:5001
```

> **说明：** `FRONTEND_URL` 必须与前端实际访问源一致，否则 CORS / Socket.io 跨域会失败。部署到 HTTPS 时，前后端与 Cookie、`secure` 等需一并调整。  
> **GitHub 登录：** GitHub App 里填写的 Callback URL 需与 `GITHUB_CALLBACK_URL` 一致（本地一般为 `http://localhost:5001/oauth/github/callback`）。若登录成功后被跳到线上前端，请检查 `server/routes/oauth.mjs` 中 OAuth 成功后的 `res.redirect` 是否指向你的本地或部署域名。

### 3. 启动

**终端 1 — 后端**

```bash
cd server
npm run dev
```

默认监听 **`http://localhost:5001`**（`PORT` 可改）。

**终端 2 — 前端**

```bash
cd client
npm start
```

浏览器打开 **`http://localhost:3000`**。

---

## 生产构建（前端）

```bash
cd client
npm run build
```

将 `client/build` 交由静态服务器或 CDN 托管，并确保 `REACT_APP_*` 指向生产环境 API 与 Socket 地址。

---

## 安全提示

- 不要将 **`server/.env`、`client/.env`**、**`*.pem` 证书私钥**、**`node_modules`** 提交到公开仓库。
- 第三方 API Key、Session 密钥、数据库连接串仅保存在本地或部署平台的私密环境变量中。

---

## 作者 / 课程

CSCC09 — **StockForm**
