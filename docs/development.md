# AI Smart Home Lab - 开发技术文档

## 1. 技术栈
- **前端框架**: React 19 + Vite 6
- **后端框架**: Express 4
- **数据库**: SQLite (better-sqlite3)
- **AI 模型**: Gemini 3 Flash Preview (Google Generative AI SDK)
- **UI 样式**: Tailwind CSS 4 + Lucide React (图标)
- **动画**: Motion (framer-motion)

## 2. 核心模块说明

### 2.1 `db.ts` (数据库层)
- 封装了 SQLite 的初始化、日志保存和查询逻辑。
- 使用 `better-sqlite3` 提供同步接口，简化后端逻辑。

### 2.2 `server.ts` (后端层)
- 提供 RESTful API 接口：
  - `GET /api/logs`: 获取历史决策日志。
  - `POST /api/log`: 接收前端提交的决策并入库。
- 集成 Vite 中间件，支持开发模式下的热更新。

### 2.3 `src/config/tools.ts` (配置层)
- 独立定义了 Gemini Function Calling 的工具集。
- 包含了 `update_home_state` 函数声明，定义了空调、扫地机、摄像头的精细化参数。

### 2.4 `src/App.tsx` (前端层)
- **状态管理**: 使用 React `useState` 管理环境快照、用户指令和日志列表。
- **AI 交互**: 直接在前端调用 `@google/genai` SDK，并从 `config/tools.ts` 导入工具定义。

## 3. Function Calling 逻辑实现

### 3.1 函数声明 (Tool Definition)
```typescript
const tools = [
  {
    functionDeclarations: [
      {
        name: "update_home_state",
        description: "精细化调整家居设备状态...",
        parameters: {
          type: Type.OBJECT,
          properties: {
            ac_power: { type: Type.STRING, enum: ["on", "off"] },
            ac_mode: { type: Type.STRING, enum: ["cool", "heat", "fan"] },
            ac_temp: { type: Type.INTEGER, minimum: 16, maximum: 30 },
            vacuum_cleaner: { type: Type.STRING, enum: ["start", "dock"] },
            camera_mode: { type: Type.STRING, enum: ["monitoring", "privacy"] }
          },
          required: ["ac_power", "ac_mode", "ac_temp", "vacuum_cleaner", "camera_mode"]
        }
      }
    ]
  }
];
```

### 3.2 System Instruction (硬性规则)
通过 System Instruction 强制 AI 遵守业务逻辑：
- **隐私**: `people_present: true` 时，`camera_mode` 必为 `privacy`。
- **节能**: `people_present: false` 且 `is_last_person: true` 时，`ac_power` 必为 `off`。
- **噪音**: `22:00-07:00` 期间，`vacuum_cleaner` 必为 `dock`。

## 4. 前端 UI 设计
- **黑客帝国风格**: 使用 `#00ff41` (霓虹绿) 和 `#0a0a0a` (深黑) 配色。
- **极客日志流**: 使用 `<details>` 和 `<summary>` 标签展示原始 JSON，支持点击展开。
- **响应式布局**: 适配桌面端和移动端。
