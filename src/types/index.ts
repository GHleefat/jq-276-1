export type DeviceType = "light" | "curtain" | "ac" | "tv" | "speaker";

export type RoomType = "living" | "bedroom";

export interface DeviceState {
  power: boolean;
  brightness?: number;
  openPercent?: number;
  temperature?: number;
  mode?: "cool" | "heat" | "auto";
  volume?: number;
}

export interface Device {
  id: string;
  type: DeviceType;
  name: string;
  room: RoomType;
  x: number;
  y: number;
  state: DeviceState;
}

export type ActionType =
  | "power"
  | "brightness"
  | "openPercent"
  | "temperature"
  | "volume";

export interface Action {
  id: string;
  sceneId: string;
  deviceId: string;
  timeMinutes: number;
  actionType: ActionType;
  targetValue: number;
}

export interface Scene {
  id: string;
  name: string;
  actions: Action[];
}

export interface PlaybackState {
  isPlaying: boolean;
  currentTime: number;
  playbackSpeed: number;
}

export interface DeviceLibraryItem {
  type: DeviceType;
  name: string;
  defaultState: DeviceState;
  category: "lighting" | "shading" | "climate" | "entertainment";
}

export type DeviceCategory =
  | "lighting"
  | "shading"
  | "climate"
  | "entertainment";
