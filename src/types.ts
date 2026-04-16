export interface EnvSnapshot {
  temp: number;
  time: string;
  people_present: boolean;
  is_last_person: boolean;
}

export interface AIDecision {
  ac_power: 'on' | 'off';
  ac_mode: 'cool' | 'heat' | 'fan';
  ac_temp: number;
  vacuum_cleaner: 'start' | 'dock';
  camera_mode: 'monitoring' | 'privacy';
}

export interface LogEntry {
  id: number;
  scene_tag: string;
  user_query: string;
  env_snapshot: EnvSnapshot;
  ai_decision: AIDecision;
  created_at: string;
}
