# AI Smart Home Lab - 数据表设计文档

## 1. 数据库概览
本项目使用 **SQLite** 作为轻量级持久化存储方案，通过 `better-sqlite3` 驱动进行交互。数据库文件名为 `home_assistant.db`。

## 2. 数据表结构：`home_logs`
该表记录了每一轮 AI 决策的完整上下文，用于审计、分析和历史回溯。

| 字段名 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | 自增主键 |
| `scene_tag` | TEXT | NOT NULL | 场景标签（如 `SLEEP`, `AWAKE`, `LEAVE`, `HOME`, `GENERAL`） |
| `user_query` | TEXT | NOT NULL | 用户的原始自然语言指令 |
| `env_snapshot` | TEXT | NOT NULL | 序列化后的环境参数（JSON 字符串），包含温度、时间、在场情况等 |
| `ai_decision` | TEXT | NOT NULL | 序列化后的 AI 决策结果（JSON 字符串），即 Function Calling 的参数 |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | 记录创建时间 |

## 3. 核心字段 JSON 结构示例

### 3.1 `env_snapshot` 结构
```json
{
  "temp": 28,
  "time": "14:30",
  "people_present": false,
  "is_last_person": true
}
```

### 3.2 `ai_decision` 结构
```json
{
  "ac_power": "off",
  "ac_mode": "cool",
  "ac_temp": 24,
  "vacuum_cleaner": "start",
  "camera_mode": "monitoring"
}
```

## 4. 查询逻辑
- **倒序排列**：为了前端实时展示，所有查询均按 `id DESC` 排列。
- **限制条数**：默认返回最近 50 条记录，以保证性能。
