import { useState } from "react";
import { Plus, MoreHorizontal, Pencil, Trash2, Clock } from "lucide-react";
import { useSceneStore } from "../stores/sceneStore";
import { usePlaybackStore } from "../stores/playbackStore";
import { ActionNode } from "./ActionNode";
import { AddActionModal } from "./AddActionModal";
import { minutesToTimeString } from "../utils/time";

export function Timeline() {
  const {
    scenes,
    activeSceneId,
    setActiveScene,
    addScene,
    renameScene,
    removeScene,
    getSortedActions,
  } = useSceneStore();
  const currentTime = usePlaybackStore((s) => s.currentTime);
  const setCurrentTime = usePlaybackStore((s) => s.setCurrentTime);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSceneId, setEditingSceneId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [menuOpenFor, setMenuOpenFor] = useState<string | null>(null);

  const activeScene = scenes.find((s) => s.id === activeSceneId);
  const sortedActions = activeScene ? getSortedActions(activeScene.id) : [];

  const timeTicks = [];
  for (let h = 0; h <= 24; h += 2) {
    timeTicks.push(h * 60);
  }

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percent = x / rect.width;
    setCurrentTime(Math.max(0, Math.min(1440, Math.floor(percent * 1440))));
  };

  const handleStartRename = (id: string, name: string) => {
    setEditingSceneId(id);
    setEditingName(name);
    setMenuOpenFor(null);
  };

  const handleFinishRename = () => {
    if (editingSceneId && editingName.trim()) {
      renameScene(editingSceneId, editingName.trim());
    }
    setEditingSceneId(null);
  };

  return (
    <div className="h-60 glass-panel border-t border-slate-700/50 flex flex-col flex-shrink-0">
      <div className="flex items-stretch border-b border-slate-700/30">
        <div className="flex items-end gap-1 px-3 pt-3 pb-0 overflow-x-auto scrollbar-thin">
          {scenes.map((scene) => (
            <div
              key={scene.id}
              className={`relative group flex items-center gap-2 px-4 py-2 rounded-t-xl cursor-pointer transition-all ${
                activeSceneId === scene.id
                  ? "bg-night-700/70 text-white"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
              onClick={() => setActiveScene(scene.id)}
            >
              {editingSceneId === scene.id ? (
                <input
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  onBlur={handleFinishRename}
                  onKeyDown={(e) => e.key === "Enter" && handleFinishRename()}
                  onClick={(e) => e.stopPropagation()}
                  autoFocus
                  className="w-24 px-2 py-0.5 bg-night-800 border border-brand-400/50 rounded text-sm text-white outline-none"
                />
              ) : (
                <>
                  <div
                    className={`w-2 h-2 rounded-full ${
                      activeSceneId === scene.id
                        ? "bg-brand-400 animate-pulse"
                        : "bg-slate-500"
                    }`}
                  />
                  <span className="text-sm font-medium whitespace-nowrap">
                    {scene.name}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    ({scene.actions.length})
                  </span>
                </>
              )}

              {activeSceneId === scene.id && editingSceneId !== scene.id && (
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpenFor(
                        menuOpenFor === scene.id ? null : scene.id,
                      );
                    }}
                    className="p-0.5 rounded opacity-0 group-hover:opacity-100 hover:bg-white/10 text-slate-400 hover:text-white transition-all"
                  >
                    <MoreHorizontal className="w-3.5 h-3.5" />
                  </button>

                  {menuOpenFor === scene.id && (
                    <div className="absolute right-0 top-full mt-1 z-20 glass-panel rounded-lg border border-slate-600/50 py-1 min-w-[120px] shadow-xl">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartRename(scene.id, scene.name);
                        }}
                        className="w-full px-3 py-1.5 text-xs text-left text-slate-300 hover:bg-white/5 hover:text-white flex items-center gap-2"
                      >
                        <Pencil className="w-3 h-3" />
                        重命名
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (scenes.length > 1) removeScene(scene.id);
                          setMenuOpenFor(null);
                        }}
                        className="w-full px-3 py-1.5 text-xs text-left text-red-400 hover:bg-red-500/10 flex items-center gap-2"
                      >
                        <Trash2 className="w-3 h-3" />
                        删除场景
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          <button
            onClick={() => addScene(`场景 ${scenes.length + 1}`)}
            className="flex items-center gap-1 px-3 py-2 mb-0.5 rounded-t-lg text-slate-400 hover:text-white hover:bg-white/5 text-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            新场景
          </button>
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-2 px-4">
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center gap-1.5 text-sm"
          >
            <Plus className="w-4 h-4" />
            添加动作
          </button>
        </div>
      </div>

      <div className="flex-1 relative px-4 py-3 overflow-hidden">
        <div className="absolute left-4 right-4 top-8 bottom-4">
          <div className="relative w-full h-full">
            <div className="absolute top-0 left-0 right-0 h-1 bg-night-700 rounded-full overflow-hidden">
              <div
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-brand-400 to-brand-500 transition-all"
                style={{ width: `${(currentTime / 1440) * 100}%` }}
              />
            </div>

            <div className="absolute top-3 left-0 right-0 flex justify-between">
              {timeTicks.map((t) => (
                <div key={t} className="flex flex-col items-center">
                  <div className="w-px h-2 bg-slate-600" />
                  <span className="text-[10px] text-slate-500 mt-0.5 tabular-nums">
                    {minutesToTimeString(t)}
                  </span>
                </div>
              ))}
            </div>

            <div
              className="absolute top-0 bottom-0 cursor-pointer"
              style={{ left: 0, right: 0 }}
              onClick={handleTimelineClick}
            >
              {sortedActions.map((action) => (
                <ActionNode key={action.id} action={action} />
              ))}
            </div>

            <div
              className="absolute top-0 bottom-0 w-0.5 bg-warm-400 z-20 pointer-events-none -translate-x-1/2"
              style={{ left: `${(currentTime / 1440) * 100}%` }}
            >
              <div className="absolute -top-1 -translate-y-full left-1/2 -translate-x-1/2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-warm-500 text-[10px] font-bold text-night-900 whitespace-nowrap">
                <Clock className="w-3 h-3" />
                {minutesToTimeString(currentTime)}
              </div>
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-warm-400 border-2 border-night-900" />
            </div>
          </div>
        </div>

        {sortedActions.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center text-slate-500">
              <p className="text-sm">暂无动作节点</p>
              <p className="text-xs mt-1">点击右上角「添加动作」开始编排场景</p>
            </div>
          </div>
        )}
      </div>

      <AddActionModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        defaultTime={currentTime > 0 ? currentTime : 420}
      />
    </div>
  );
}
