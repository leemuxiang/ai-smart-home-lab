import express from "express";
import { createServer as createViteServer } from "vite";
import { initDB, saveLog, getAllLogs } from "./db.ts";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  initDB();

  app.use(express.json());

  // API Routes
  app.get("/api/logs", (req, res) => {
    try {
      const logs = getAllLogs();
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch logs" });
    }
  });

  app.post("/api/log", (req, res) => {
    const { scene, query, env, decision } = req.body;
    try {
      saveLog(scene, query, env, decision);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to save log" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
