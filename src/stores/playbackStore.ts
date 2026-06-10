import { create } from "zustand";
import { useEffect, useRef } from "react";
import type { PlaybackState, Action } from "../types";
import { useDeviceStore } from "./deviceStore";
import { useSceneStore } from "./sceneStore";

interface PlaybackStore extends PlaybackState {
  triggeredActions: Set<string>;
  setPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;
  setPlaybackSpeed: (speed: number) => void;
  togglePlay: () => void;
  reset: () => void;
  tick: (deltaMinutes: number) => void;
}

export const usePlaybackStore = create<PlaybackStore>((set, get) => ({
  isPlaying: false,
  currentTime: 0,
  playbackSpeed: 60,
  triggeredActions: new Set(),

  setPlaying: (playing) => set({ isPlaying: playing }),

  setCurrentTime: (time) =>
    set({ currentTime: time, triggeredActions: new Set() }),

  setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),

  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

  reset: () => {
    const { resetAllDeviceStates } = useDeviceStore.getState();
    resetAllDeviceStates();
    set({ currentTime: 0, isPlaying: false, triggeredActions: new Set() });
  },

  tick: (deltaMinutes) => {
    const state = get();
    let newTime = state.currentTime + deltaMinutes;
    let reachedEnd = false;

    if (newTime >= 1440) {
      newTime = 1440;
      reachedEnd = true;
    }

    const { scenes, activeSceneId } = useSceneStore.getState();
    const activeScene = scenes.find((s) => s.id === activeSceneId);
    if (activeScene) {
      const sortedActions = [...activeScene.actions].sort(
        (a, b) => a.timeMinutes - b.timeMinutes,
      );

      const { updateDeviceState } = useDeviceStore.getState();
      const triggered = new Set(state.triggeredActions);

      sortedActions.forEach((action: Action) => {
        if (
          action.timeMinutes <= newTime &&
          action.timeMinutes > state.currentTime &&
          !triggered.has(action.id)
        ) {
          triggered.add(action.id);
          if (action.actionType === "power") {
            updateDeviceState(action.deviceId, {
              power: action.targetValue === 1,
            });
          } else {
            updateDeviceState(action.deviceId, {
              [action.actionType]: action.targetValue,
            });
          }
        }
      });

      set({
        currentTime: newTime,
        triggeredActions: triggered,
        isPlaying: reachedEnd ? false : state.isPlaying,
      });
    } else {
      set({
        currentTime: newTime,
        isPlaying: reachedEnd ? false : state.isPlaying,
      });
    }
  },
}));

export function usePlaybackEngine() {
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const isPlaying = usePlaybackStore((s) => s.isPlaying);
  const playbackSpeed = usePlaybackStore((s) => s.playbackSpeed);
  const tick = usePlaybackStore((s) => s.tick);

  useEffect(() => {
    if (isPlaying) {
      lastTimeRef.current = performance.now();

      const loop = (now: number) => {
        const deltaMs = now - lastTimeRef.current;
        lastTimeRef.current = now;
        const deltaMinutes = (deltaMs / 1000) * playbackSpeed;
        tick(deltaMinutes);
        rafRef.current = requestAnimationFrame(loop);
      };

      rafRef.current = requestAnimationFrame(loop);
    } else if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isPlaying, playbackSpeed, tick]);
}
