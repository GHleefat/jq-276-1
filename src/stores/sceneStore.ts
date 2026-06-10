import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Scene, Action, ActionType } from "../types";
import { generateId } from "../utils/time";

interface SceneStore {
  scenes: Scene[];
  activeSceneId: string | null;
  activeSceneActions: Action[];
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

const computeActiveSceneActions = (
  scenes: Scene[],
  activeSceneId: string | null,
): Action[] => {
  const scene = scenes.find((s) => s.id === activeSceneId);
  if (!scene) return [];
  return [...scene.actions].sort((a, b) => a.timeMinutes - b.timeMinutes);
};

export const useSceneStore = create<SceneStore>()(
  persist(
    (set, get) => ({
      scenes: defaultScenes,
      activeSceneId: "default-wakeup",
      activeSceneActions: computeActiveSceneActions(
        defaultScenes,
        "default-wakeup",
      ),

      addScene: (name) => {
        const newScene: Scene = {
          id: generateId(),
          name,
          actions: [],
        };
        set((state) => {
          const newScenes = [...state.scenes, newScene];
          return {
            scenes: newScenes,
            activeSceneId: newScene.id,
            activeSceneActions: computeActiveSceneActions(
              newScenes,
              newScene.id,
            ),
          };
        });
      },

      removeScene: (id) => {
        set((state) => {
          const newScenes = state.scenes.filter((s) => s.id !== id);
          const newActiveId =
            state.activeSceneId === id
              ? (newScenes[0]?.id ?? null)
              : state.activeSceneId;
          return {
            scenes: newScenes,
            activeSceneId: newActiveId,
            activeSceneActions: computeActiveSceneActions(
              newScenes,
              newActiveId,
            ),
          };
        });
      },

      renameScene: (id, name) => {
        set((state) => ({
          scenes: state.scenes.map((s) => (s.id === id ? { ...s, name } : s)),
        }));
      },

      setActiveScene: (id) => {
        set((state) => ({
          activeSceneId: id,
          activeSceneActions: computeActiveSceneActions(state.scenes, id),
        }));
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
        set((state) => {
          const newScenes = state.scenes.map((s) =>
            s.id === sceneId ? { ...s, actions: [...s.actions, newAction] } : s,
          );
          return {
            scenes: newScenes,
            activeSceneActions:
              state.activeSceneId === sceneId
                ? computeActiveSceneActions(newScenes, state.activeSceneId)
                : state.activeSceneActions,
          };
        });
      },

      removeAction: (actionId) => {
        set((state) => {
          const newScenes = state.scenes.map((s) => ({
            ...s,
            actions: s.actions.filter((a) => a.id !== actionId),
          }));
          return {
            scenes: newScenes,
            activeSceneActions: computeActiveSceneActions(
              newScenes,
              state.activeSceneId,
            ),
          };
        });
      },

      updateAction: (actionId, updates) => {
        set((state) => {
          const newScenes = state.scenes.map((s) => ({
            ...s,
            actions: s.actions.map((a) =>
              a.id === actionId ? { ...a, ...updates } : a,
            ),
          }));
          return {
            scenes: newScenes,
            activeSceneActions: computeActiveSceneActions(
              newScenes,
              state.activeSceneId,
            ),
          };
        });
      },
    }),
    {
      name: "smart-home-scenes",
    },
  ),
);
