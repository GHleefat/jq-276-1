import { Play, Pause, RotateCcw, Save, Clock, FastForward } from "lucide-react";
import { usePlaybackStore } from "../stores/playbackStore";
import { useSceneStore } from "../stores/sceneStore";
import { minutesToTimeString } from "../utils/time";

const SPEED_OPTIONS = [1, 5, 10, 30, 60];

export function TopBar() {
  const isPlaying = usePlaybackStore((s) => s.isPlaying);
  const currentTime = usePlaybackStore((s) => s.currentTime);
  const playbackSpeed = usePlaybackStore((s) => s.playbackSpeed);
  const togglePlay = usePlaybackStore((s) => s.togglePlay);
  const reset = usePlaybackStore((s) => s.reset);
  const setPlaybackSpeed = usePlaybackStore((s) => s.setPlaybackSpeed);

  const scenes = useSceneStore((s) => s.scenes);
  const activeSceneId = useSceneStore((s) => s.activeSceneId);
  const activeScene = scenes.find((s) => s.id === activeSceneId);

  const handleSave = () => {
    alert("场景已保存到本地存储！");
  };

  return (
    <header className="h-16 glass-panel border-b border-slate-700/50 flex items-center justify-between px-6 flex-shrink-0">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center">
            <Clock className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-display text-xl font-bold text-white tracking-tight">
            智能家居模拟器
          </h1>
        </div>

        <div className="h-6 w-px bg-slate-600/50 mx-2" />

        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-400">当前场景：</span>
          <span className="font-medium text-brand-300 px-3 py-1 rounded-full bg-brand-400/10 border border-brand-400/30">
            {activeScene?.name || "未选择"}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-night-800/70 border border-slate-700/50">
          <Clock className="w-4 h-4 text-brand-400" />
          <span className="font-display text-lg font-semibold text-white tabular-nums min-w-[70px] text-center">
            {minutesToTimeString(currentTime)}
          </span>
        </div>

        <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-night-800/70 border border-slate-700/50">
          <FastForward className="w-4 h-4 text-slate-400 mr-1" />
          {SPEED_OPTIONS.map((speed) => (
            <button
              key={speed}
              onClick={() => setPlaybackSpeed(speed)}
              className={`px-2 py-0.5 rounded-full text-xs font-medium transition-all ${
                playbackSpeed === speed
                  ? "bg-brand-400 text-white"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {speed}x
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={reset}
            className="btn-icon hover:text-white"
            title="重置"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={togglePlay}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-all ${
              isPlaying
                ? "bg-warm-500 hover:bg-warm-600 shadow-lg shadow-warm-500/40"
                : "bg-brand-400 hover:bg-brand-500 shadow-lg shadow-brand-400/40 animate-pulse-glow"
            }`}
            title={isPlaying ? "暂停" : "播放"}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 text-white" fill="white" />
            ) : (
              <Play className="w-5 h-5 text-white ml-0.5" fill="white" />
            )}
          </button>
        </div>

        <div className="h-6 w-px bg-slate-600/50 mx-1" />

        <button
          onClick={handleSave}
          className="btn-ghost flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          保存
        </button>
      </div>
    </header>
  );
}
