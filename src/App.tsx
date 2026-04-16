import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { 
  Thermometer, 
  Clock, 
  Users, 
  UserMinus, 
  Power, 
  Snowflake, 
  Sun, 
  Wind, 
  Camera, 
  Shield, 
  EyeOff, 
  Trash2, 
  Play, 
  Square, 
  ChevronDown, 
  ChevronUp,
  Terminal,
  Activity,
  Database as DbIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { tools } from './config/tools';
import { EnvSnapshot, AIDecision, LogEntry } from './types';

// --- Gemini Configuration ---
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

// --- Main Component ---
export default function App() {
  const [env, setEnv] = useState<EnvSnapshot>({
    temp: 25,
    time: "12:00",
    people_present: true,
    is_last_person: false
  });
  const [query, setQuery] = useState("");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentDecision, setCurrentDecision] = useState<AIDecision | null>(null);
  const [expandedLogId, setExpandedLogId] = useState<number | null>(null);

  const logContainerRef = useRef<HTMLDivElement>(null);

  // Fetch logs on mount
  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const response = await fetch('/api/logs');
      if (response.ok) {
        const data = await response.json();
        setLogs(data);
      }
    } catch (error) {
      console.error("Failed to fetch logs:", error);
    }
  };

  const handleExecute = async () => {
    if (!query.trim() || isProcessing) return;
    setIsProcessing(true);

    try {
      // 1. Identify Scene Tag (Simple logic)
      let sceneTag = "GENERAL";
      const q = query.toLowerCase();
      if (q.includes("出门")) sceneTag = "LEAVE";
      else if (q.includes("回家")) sceneTag = "HOME";
      else if (q.includes("睡觉") || q.includes("困了")) sceneTag = "SLEEP";
      else if (q.includes("起床")) sceneTag = "AWAKE";

      // 2. Call Gemini API
      const systemInstruction = `你是一个精准的智能家居管家。
      当前环境：时间 ${env.time}, 室温 ${env.temp}°C, 有人在家: ${env.people_present}, 且你是最后一人离开: ${env.is_last_person}。
      
      ## 执行准则：
      1. 隐私：只要有人 (people_present: true)，摄像头模式必须为 privacy。
      2. 节能：没人 (people_present: false) 且你是最后一人离开 (is_last_person: true) 时，所有空调电源必须为 off。
      3. 温控：有人时，温度 >25°C 开启 cool，<15°C 开启 heat，15-25°C 之间关闭。
      4. 噪音：22:00-07:00 期间，扫地机器人必须 dock。
      
      请根据用户指令 "${query}" 做出决策。`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ role: "user", parts: [{ text: query }] }],
        config: {
          systemInstruction,
          tools,
        }
      });

      const functionCalls = response.functionCalls;
      if (functionCalls && functionCalls[0].name === "update_home_state") {
        const decision = functionCalls[0].args as unknown as AIDecision;
        setCurrentDecision(decision);

        // 3. Save to SQLite via backend
        await fetch('/api/log', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scene: sceneTag,
            query: query,
            env: env,
            decision: decision
          })
        });

        // 4. Refresh logs
        await fetchLogs();
        setQuery("");
      }
    } catch (error) {
      console.error("AI Processing Error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const randomizeEnv = () => {
    const hours = Math.floor(Math.random() * 24).toString().padStart(2, '0');
    const minutes = Math.floor(Math.random() * 60).toString().padStart(2, '0');
    setEnv({
      temp: Math.floor(Math.random() * 55) - 10, // -10 to 45
      time: `${hours}:${minutes}`,
      people_present: Math.random() > 0.5,
      is_last_person: Math.random() > 0.7
    });
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#00ff41] font-mono p-4 md:p-8 flex flex-col md:flex-row gap-8 overflow-hidden">
      {/* --- Left Panel: Environment Injector --- */}
      <motion.div 
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="w-full md:w-1/3 border border-[#00ff41]/30 bg-[#111] p-6 rounded-lg shadow-[0_0_20px_rgba(0,255,65,0.1)] flex flex-col gap-6"
      >
        <div className="flex items-center justify-between border-b border-[#00ff41]/30 pb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Terminal size={24} /> [ENV_INJECTOR]
          </h2>
          <button 
            onClick={randomizeEnv}
            className="text-xs border border-[#00ff41] px-2 py-1 hover:bg-[#00ff41] hover:text-black transition-colors"
          >
            RANDOMIZE
          </button>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm flex items-center justify-between">
              <span className="flex items-center gap-2"><Thermometer size={16} /> TEMP</span>
              <span className="text-[#00ff41]">{env.temp}°C</span>
            </label>
            <input 
              type="range" min="-10" max="45" value={env.temp}
              onChange={(e) => setEnv({...env, temp: parseInt(e.target.value)})}
              className="w-full accent-[#00ff41] bg-[#222] h-1 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm flex items-center gap-2">
              <Clock size={16} /> TIME
            </label>
            <input 
              type="time" value={env.time}
              onChange={(e) => setEnv({...env, time: e.target.value})}
              className="w-full bg-[#222] border border-[#00ff41]/30 p-2 text-[#00ff41] outline-none focus:border-[#00ff41]"
            />
          </div>

          <div className="flex items-center justify-between p-3 border border-[#00ff41]/10 bg-[#151515]">
            <span className="text-sm flex items-center gap-2"><Users size={16} /> PEOPLE_PRESENT</span>
            <button 
              onClick={() => setEnv({...env, people_present: !env.people_present})}
              className={`w-12 h-6 rounded-full relative transition-colors ${env.people_present ? 'bg-[#00ff41]' : 'bg-[#333]'}`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-black transition-all ${env.people_present ? 'left-7' : 'left-1'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between p-3 border border-[#00ff41]/10 bg-[#151515]">
            <span className="text-sm flex items-center gap-2"><UserMinus size={16} /> LAST_PERSON_LEAVING</span>
            <button 
              onClick={() => setEnv({...env, is_last_person: !env.is_last_person})}
              className={`w-12 h-6 rounded-full relative transition-colors ${env.is_last_person ? 'bg-[#00ff41]' : 'bg-[#333]'}`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-black transition-all ${env.is_last_person ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
        </div>

        <div className="mt-auto space-y-4">
          <div className="relative">
            <input 
              type="text" 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleExecute()}
              placeholder="ENTER COMMAND..."
              className="w-full bg-transparent border-b border-[#00ff41] p-2 text-[#00ff41] placeholder-[#00ff41]/30 outline-none"
            />
          </div>
          <button 
            onClick={handleExecute}
            disabled={isProcessing || !query.trim()}
            className="w-full py-3 bg-[#00ff41] text-black font-bold hover:bg-[#00ff41]/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            {isProcessing ? <Activity className="animate-spin" /> : <Play size={18} />}
            EXECUTE_COMMAND
          </button>
        </div>
      </motion.div>

      {/* --- Right Panel: Data Stream --- */}
      <div className="flex-1 flex flex-col gap-6 overflow-hidden">
        {/* Live Status Monitor */}
        <motion.div 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="border border-[#00ff41]/30 bg-[#111] p-6 rounded-lg shadow-[0_0_20px_rgba(0,255,65,0.1)]"
        >
          <h2 className="text-xl font-bold flex items-center gap-2 border-b border-[#00ff41]/30 pb-4 mb-4">
            <Activity size={24} /> [LIVE_STATUS_MONITOR]
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <StatusItem label="AC_POWER" value={currentDecision?.ac_power || 'OFF'} icon={<Snowflake size={16} />} active={currentDecision?.ac_power === 'on'} />
            <StatusItem label="AC_MODE" value={currentDecision?.ac_mode || 'N/A'} icon={<Wind size={16} />} />
            <StatusItem label="AC_TEMP" value={currentDecision ? `${currentDecision.ac_temp}°C` : 'N/A'} icon={<Thermometer size={16} />} />
            <StatusItem label="VACUUM" value={currentDecision?.vacuum_cleaner || 'DOCK'} icon={<Trash2 size={16} />} active={currentDecision?.vacuum_cleaner === 'start'} />
            <StatusItem label="CAMERA" value={currentDecision?.camera_mode || 'PRIVACY'} icon={<Camera size={16} />} active={currentDecision?.camera_mode === 'monitoring'} />
            <StatusItem label="SECURITY" value={currentDecision?.camera_mode === 'monitoring' ? 'ACTIVE' : 'SECURE'} icon={<Shield size={16} />} active={currentDecision?.camera_mode === 'monitoring'} />
          </div>
        </motion.div>

        {/* System Logs */}
        <motion.div 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex-1 border border-[#00ff41]/30 bg-[#111] p-6 rounded-lg shadow-[0_0_20px_rgba(0,255,65,0.1)] flex flex-col overflow-hidden"
        >
          <h2 className="text-xl font-bold flex items-center gap-2 border-b border-[#00ff41]/30 pb-4 mb-4">
            <DbIcon size={24} /> [SYSTEM_LOGS_STREAM]
          </h2>
          <div ref={logContainerRef} className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
            <AnimatePresence initial={false}>
              {logs.map((log) => (
                <motion.div 
                  key={log.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="border border-[#00ff41]/10 bg-[#0a0a0a] p-4 rounded"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <span className="bg-[#00ff41] text-black px-2 py-0.5 text-[10px] font-bold">{log.scene_tag}</span>
                      <span className="text-xs text-[#00ff41]/50">{new Date(log.created_at).toLocaleTimeString()}</span>
                    </div>
                    <button 
                      onClick={() => setExpandedLogId(expandedLogId === log.id ? null : log.id)}
                      className="text-[#00ff41]/50 hover:text-[#00ff41]"
                    >
                      {expandedLogId === log.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>
                  <div className="text-sm mb-2">&gt; USER: {log.user_query}</div>
                  
                  <AnimatePresence>
                    {expandedLogId === log.id && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-4 space-y-4 border-t border-[#00ff41]/10 pt-4">
                          <div>
                            <div className="text-[10px] text-[#00ff41]/50 mb-1">ENV_SNAPSHOT</div>
                            <pre className="text-[10px] bg-black p-2 rounded border border-[#00ff41]/5 text-white/70 overflow-x-auto">
                              {JSON.stringify(log.env_snapshot, null, 2)}
                            </pre>
                          </div>
                          <div>
                            <div className="text-[10px] text-[#00ff41]/50 mb-1">AI_DECISION</div>
                            <pre className="text-[10px] bg-black p-2 rounded border border-[#00ff41]/5 text-white/70 overflow-x-auto">
                              {JSON.stringify(log.ai_decision, null, 2)}
                            </pre>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #00ff4133; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #00ff4166; }
      `}} />
    </div>
  );
}

function StatusItem({ label, value, icon, active = false }: { label: string, value: string | number, icon: React.ReactNode, active?: boolean }) {
  return (
    <div className={`p-3 border ${active ? 'border-[#00ff41] bg-[#00ff41]/5' : 'border-[#00ff41]/10 bg-[#151515]'} transition-all`}>
      <div className="text-[10px] text-[#00ff41]/50 mb-1 flex items-center gap-1">
        {icon} {label}
      </div>
      <div className={`text-sm font-bold ${active ? 'text-[#00ff41]' : 'text-white/70'}`}>
        {value}
      </div>
    </div>
  );
}
