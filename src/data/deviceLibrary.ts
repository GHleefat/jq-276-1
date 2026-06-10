import type { DeviceLibraryItem } from "../types";

export const DEVICE_LIBRARY: DeviceLibraryItem[] = [
  {
    type: "light",
    name: "智能吸顶灯",
    category: "lighting",
    defaultState: {
      power: false,
      brightness: 80,
    },
  },
  {
    type: "light",
    name: "智能台灯",
    category: "lighting",
    defaultState: {
      power: false,
      brightness: 60,
    },
  },
  {
    type: "curtain",
    name: "智能窗帘",
    category: "shading",
    defaultState: {
      power: true,
      openPercent: 100,
    },
  },
  {
    type: "ac",
    name: "智能空调",
    category: "climate",
    defaultState: {
      power: false,
      temperature: 26,
      mode: "cool",
    },
  },
  {
    type: "tv",
    name: "智能电视",
    category: "entertainment",
    defaultState: {
      power: false,
      volume: 50,
    },
  },
  {
    type: "speaker",
    name: "智能音响",
    category: "entertainment",
    defaultState: {
      power: false,
      volume: 60,
    },
  },
];

export const CATEGORY_LABELS: Record<string, string> = {
  lighting: "照明设备",
  shading: "遮阳设备",
  climate: "温控设备",
  entertainment: "娱乐设备",
};

export const ACTION_LABELS: Record<string, string> = {
  power: "开关",
  brightness: "亮度",
  openPercent: "开合度",
  temperature: "温度",
  volume: "音量",
};

export const ACTION_MIN_MAX: Record<
  string,
  { min: number; max: number; step: number; unit: string }
> = {
  power: { min: 0, max: 1, step: 1, unit: "" },
  brightness: { min: 0, max: 100, step: 1, unit: "%" },
  openPercent: { min: 0, max: 100, step: 1, unit: "%" },
  temperature: { min: 16, max: 30, step: 1, unit: "°C" },
  volume: { min: 0, max: 100, step: 1, unit: "%" },
};

export const DEVICE_AVAILABLE_ACTIONS: Record<string, string[]> = {
  light: ["power", "brightness"],
  curtain: ["openPercent"],
  ac: ["power", "temperature"],
  tv: ["power", "volume"],
  speaker: ["power", "volume"],
};
