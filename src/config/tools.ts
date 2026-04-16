import { Type } from "@google/genai";

export const tools = [
  {
    functionDeclarations: [
      {
        name: "update_home_state",
        description: "精细化调整家居设备状态，需严格遵守隐私和节能规则",
        parameters: {
          type: Type.OBJECT,
          properties: {
            ac_power: { type: Type.STRING, description: "空调电源开关", enum: ["on", "off"] },
            ac_mode: { type: Type.STRING, description: "空调运行模式", enum: ["cool", "heat", "fan"] },
            ac_temp: { type: Type.INTEGER, description: "空调目标温度 (16-30)", minimum: 16, maximum: 30 },
            vacuum_cleaner: { type: Type.STRING, description: "扫地机器人动作", enum: ["start", "dock"] },
            camera_mode: { type: Type.STRING, description: "安防摄像头模式", enum: ["monitoring", "privacy"] }
          },
          required: ["ac_power", "ac_mode", "ac_temp", "vacuum_cleaner", "camera_mode"]
        }
      }
    ]
  }
];
