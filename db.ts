import Database from 'better-sqlite3';

const db = new Database('home_assistant.db');

export function initDB() {
  db.prepare(`
    CREATE TABLE IF NOT EXISTS home_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      scene_tag TEXT,
      user_query TEXT,
      env_snapshot TEXT,
      ai_decision TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `).run();
}

export function saveLog(scene: string, query: string, env: any, decision: any) {
  const stmt = db.prepare(`
    INSERT INTO home_logs (scene_tag, user_query, env_snapshot, ai_decision)
    VALUES (?, ?, ?, ?)
  `);
  return stmt.run(scene, query, JSON.stringify(env), JSON.stringify(decision));
}

export function getAllLogs() {
  const rows = db.prepare('SELECT * FROM home_logs ORDER BY id DESC LIMIT 50').all();
  return rows.map((row: any) => ({
    ...row,
    env_snapshot: JSON.parse(row.env_snapshot),
    ai_decision: JSON.parse(row.ai_decision)
  }));
}
