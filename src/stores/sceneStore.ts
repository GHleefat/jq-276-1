import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Scene, Action, ActionType } from "../types";
import { generateId } from "../utils/time";

interface SceneStore {
  scenes: Scene[];
  activeSceneId: string | null;
  addScene: (name: string) => void;
  removeScene: (id: string) => void;
  renameScene: (id: string, name: string) => void;
  setActiveScene: (id: string | null) => void;
  addAction: (
    sceneId: string,
    deviceId: string,
    timeMinutes: number,
    actionType: ActionType,
    targetValue: number,
  ) => void;
  removeAction: (actionId: string) => void;
  updateAction: (actionId: string, updates: Partial<Action>) => void;
  getActiveScene: () => Scene | undefined;
  getSortedActions: (sceneId: string) => Action[];
}

const defaultScenes: Scene[] = [
  {
    id: "default-wakeup",
    name: "起床模式",
    actions: [],
  },
  {
    id: "default-sleep",
    name: "睡眠模式",
    actions: [],
  },
];

export const useSceneStore = create<SceneStore>()(
  persist(
    (set, get) => ({
      scenes: defaultScenes,
      activeSceneId: "default-wakeup",

      addScene: (name) => {
        const newScene: Scene = {
          id: generateId(),
          name,
          actions: [],
        };
        set((state) => ({
          scenes: [...state.scenes, newScene],
          activeSceneId: newScene.id,
        }));
      },

      removeScene: (id) => {
        set((state) => ({
          scenes: state.scenes.filter((s) => s.id !== id),
          activeSceneId:
            state.activeSceneId === id
              ? (state.scenes[0]?.id ?? null)
              : state.activeSceneId,
        }));
      },

      renameScene: (id, name) => {
        set((state) => ({
          scenes: state.scenes.map((s) => (s.id === id ? { ...s, name } : s)),
        }));
      },

      setActiveScene: (id) => {
        set({ activeSceneId: id });
      },

      addAction: (sceneId, deviceId, timeMinutes, actionType, targetValue) => {
        const newAction: Action = {
          id: generateId(),
          sceneId,
          deviceId,
          timeMinutes,
          actionType,
          targetValue,
        };
        set((state) => ({
          scenes: state.scenes.map((s) =>
            s.id === sceneId ? { ...s, actions: [...s.actions, newAction] } : s,
          ),
        }));
      },

      removeAction: (actionId) => {
        set((state) => ({
          scenes: state.scenes.map((s) => ({
            ...s,
            actions: s.actions.filter((a) => a.id !== actionId),
          })),
        }));
      },

      updateAction: (actionId, updates) => {
        set((state) => ({
          scenes: state.scenes.map((s) => ({
            ...s,
            actions: s.actions.map((a) =>
              a.id === actionId ? { ...a, ...updates } : a,
            ),
          })),
        }));
      },

      getActiveScene: () => {
        const state = get();
        return state.scenes.find((s) => s.id === state.activeSceneId);
      },

      getSortedActions: (sceneId) => {
        const scene = get().scenes.find((s) => s.id === sceneId);
        if (!scene) return [];
        return [...scene.actions].sort((a, b) => a.timeMinutes - b.timeMinutes);
      },
    }),
    {
      name: "smart-home-scenes",
    },
  ),
);
