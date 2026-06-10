import { useState } from "react";
import {
  X,
  Lightbulb,
  Blinds,
  Thermometer,
  Tv,
  Speaker,
  Trash2,
} from "lucide-react";
import type { Action, DeviceType } from "../types";
import { useDeviceStore } from "../stores/deviceStore";
import { useSceneStore } from "../stores/sceneStore";
import { minutesToTimeString } from "../utils/time";
import { ACTION_LABELS } from "../data/deviceLibrary";

const ICONS: Record<DeviceType, typeof Lightbulb> = {
  light: Lightbulb,
  curtain: Blinds,
  ac: Thermometer,
  tv: Tv,
  speaker: Speaker,
};

interface ActionNodeProps {
  action: Action;
}

export function ActionNode({ action }: ActionNodeProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const { getDeviceById } = useDeviceStore();
  const { removeAction } = useSceneStore();
  const device = getDeviceById(action.deviceId);

  if (!device) return null;

  const Icon = ICONS[device.type];
  const leftPercent = (action.timeMinutes / 1440) * 100;

  const displayValue = () => {
    if (action.actionType === "power") {
      return action.targetValue === 1 ? "开" : "关";
    }
    if (action.actionType === "temperature") {
      return `${action.targetValue}°C`;
    }
    return `${action.targetValue}%`;
  };

  return (
    <div
      className="absolute -translate-x-1/2 -top-1 z-10"
      style={{ left: `${leftPercent}%` }}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <div
        className="group relative flex items-center gap-1 px-2 py-1 rounded-full cursor-pointer
                   bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-400 hover:to-brand-500
                   transition-all duration-200 shadow-lg shadow-brand-500/30
                   hover:scale-105 hover:shadow-brand-400/50"
      >
        <Icon className="w-3 h-3 text-white" />
        <span className="text-[10px] font-bold text-white tabular-nums">
          {minutesToTimeString(action.timeMinutes)}
        </span>
      </div>

      {showTooltip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 z-50">
          <div className="glass-panel rounded-xl p-3 border border-brand-400/30 shadow-2xl">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <Icon className="w-3.5 h-3.5 text-brand-400" />
                <span className="text-xs font-semibold text-white">
                  {device.name}
                </span>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeAction(action.id);
                }}
                className="p-0.5 rounded hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
            <div className="space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-400">时间</span>
                <span className="text-brand-300 font-mono">
                  {minutesToTimeString(action.timeMinutes)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">动作</span>
                <span className="text-white">
                  {ACTION_LABELS[action.actionType]}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">目标值</span>
                <span className="text-warm-400 font-semibold">
                  {displayValue()}
                </span>
              </div>
            </div>
          </div>
          <div className="w-3 h-3 bg-night-800 border-r border-b border-brand-400/30 rotate-45 mx-auto -mt-1.5" />
        </div>
      )}
    </div>
  );
}
