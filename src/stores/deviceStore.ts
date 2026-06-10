import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Device, DeviceState, RoomType } from "../types";
import { generateId } from "../utils/time";

interface DeviceStore {
  devices: Device[];
  selectedDeviceId: string | null;
  addDevice: (
    type: Device["type"],
    name: string,
    room: RoomType,
    defaultState: DeviceState,
    x?: number,
    y?: number,
  ) => void;
  removeDevice: (id: string) => void;
  updateDevice: (id: string, updates: Partial<Device>) => void;
  updateDeviceState: (id: string, stateUpdates: Partial<DeviceState>) => void;
  selectDevice: (id: string | null) => void;
  moveDevice: (id: string, x: number, y: number) => void;
  resetAllDeviceStates: () => void;
  getDeviceById: (id: string) => Device | undefined;
}

export const useDeviceStore = create<DeviceStore>()(
  persist(
    (set, get) => ({
      devices: [],
      selectedDeviceId: null,

      addDevice: (type, name, room, defaultState, x, y) => {
        const newDevice: Device = {
          id: generateId(),
          type,
          name,
          room,
          x: x ?? 50,
          y: y ?? 50,
          state: { ...defaultState },
        };
        set((state) => ({
          devices: [...state.devices, newDevice],
          selectedDeviceId: newDevice.id,
        }));
      },

      removeDevice: (id) => {
        set((state) => ({
          devices: state.devices.filter((d) => d.id !== id),
          selectedDeviceId:
            state.selectedDeviceId === id ? null : state.selectedDeviceId,
        }));
      },

      updateDevice: (id, updates) => {
        set((state) => ({
          devices: state.devices.map((d) =>
            d.id === id ? { ...d, ...updates } : d,
          ),
        }));
      },

      updateDeviceState: (id, stateUpdates) => {
        set((state) => ({
          devices: state.devices.map((d) =>
            d.id === id ? { ...d, state: { ...d.state, ...stateUpdates } } : d,
          ),
        }));
      },

      selectDevice: (id) => {
        set({ selectedDeviceId: id });
      },

      moveDevice: (id, x, y) => {
        set((state) => ({
          devices: state.devices.map((d) => (d.id === id ? { ...d, x, y } : d)),
        }));
      },

      resetAllDeviceStates: () => {
        set((state) => ({
          devices: state.devices.map((d) => ({
            ...d,
            state: {
              power: false,
              brightness: 80,
              openPercent: 100,
              temperature: 26,
              volume: 50,
            },
          })),
          currentTime: 0,
        }));
      },

      getDeviceById: (id) => {
        return get().devices.find((d) => d.id === id);
      },
    }),
    {
      name: "smart-home-devices",
    },
  ),
);
