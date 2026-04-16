# AI Smart Home Lab - 部署文档

## 1. 环境准备
- **Node.js**: 18.x 或更高版本。
- **Gemini API Key**: 必须在 Google AI Studio 中获取并配置。

## 2. 环境变量配置
在项目根目录下创建 `.env` 文件（或在部署平台设置环境变量）：

| 变量名 | 说明 | 示例 |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | 必须配置，用于调用 Gemini 模型。 | `AIzaSy...` |
| `APP_URL` | 应用部署后的访问地址。 | `https://your-app.run.app` |

## 3. 依赖安装
在项目根目录下运行：
```bash
npm install
```
该命令将安装 `express`, `better-sqlite3`, `@google/genai`, `react`, `vite` 等核心依赖。

## 4. 本地开发启动
运行以下命令启动全栈开发服务器：
```bash
npm run dev
```
- 前端开发服务器：`http://localhost:3000`
- 后端 API 接口：`http://localhost:3000/api/*`

## 5. 生产环境构建与部署
1. **构建前端静态资源**：
   ```bash
   npm run build
   ```
2. **启动生产服务器**：
   ```bash
   NODE_ENV=production node server.ts
   ```
   生产环境下，Express 将自动托管 `dist/` 目录下的静态文件。

## 6. 注意事项
- **SQLite 数据库文件**：生产环境下请确保 `home_assistant.db` 文件具有写权限。
- **端口配置**：应用固定监听 `3000` 端口。
- **HMR 禁用**：在 AI Studio 环境中，HMR 已被禁用以防止开发过程中的闪烁。
