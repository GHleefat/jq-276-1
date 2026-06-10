import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Plus } from "lucide-react";
import { useDeviceStore } from "../stores/deviceStore";
import { useSceneStore } from "../stores/sceneStore";
import { minutesToTimeString, timeStringToMinutes } from "../utils/time";
import {
  ACTION_LABELS,
  ACTION_MIN_MAX,
  DEVICE_AVAILABLE_ACTIONS,
} from "../data/deviceLibrary";
import type { ActionType } from "../types";

interface AddActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTime?: number;
}

export function AddActionModal({
  isOpen,
  onClose,
  defaultTime = 420,
}: AddActionModalProps) {
  const { devices } = useDeviceStore();
  const { activeSceneId, addAction } = useSceneStore();

  const [deviceId, setDeviceId] = useState("");
  const [timeStr, setTimeStr] = useState(minutesToTimeString(defaultTime));
  const [actionType, setActionType] = useState<ActionType>("power");
  const [targetValue, setTargetValue] = useState(1);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTimeStr(minutesToTimeString(defaultTime));
      if (devices.length > 0) {
        const firstDevice = devices[0];
        setDeviceId(firstDevice.id);
        const actions = DEVICE_AVAILABLE_ACTIONS[firstDevice.type];
        const firstAction = actions[0] as ActionType;
        setActionType(firstAction);
        if (firstAction === "power") {
          setTargetValue(1);
        } else if (firstAction === "temperature") {
          setTargetValue(26);
        } else {
          setTargetValue(50);
        }
      } else {
        setDeviceId("");
      }
    }
  }, [isOpen, defaultTime, devices]);

  const selectedDevice = devices.find((d) => d.id === deviceId);
  const availableActions = selectedDevice
    ? DEVICE_AVAILABLE_ACTIONS[selectedDevice.type]
    : [];
  const range = ACTION_MIN_MAX[actionType];

  const handleDeviceChange = (id: string) => {
    setDeviceId(id);
    const dev = devices.find((d) => d.id === id);
    if (dev) {
      const actions = DEVICE_AVAILABLE_ACTIONS[dev.type];
      setActionType(actions[0] as ActionType);
      if (actions[0] === "power") {
        setTargetValue(1);
      } else if (actions[0] === "temperature") {
        setTargetValue(26);
      } else {
        setTargetValue(50);
      }
    }
  };

  const handleSubmit = () => {
    if (!deviceId || !activeSceneId) return;
    const timeMinutes = timeStringToMinutes(timeStr);
    addAction(activeSceneId, deviceId, timeMinutes, actionType, targetValue);
    onClose();
  };

  if (!isOpen || !mounted || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative glass-panel rounded-2xl w-full max-w-md border border-slate-600/50 shadow-2xl overflow-hidden z-[10000]">
        <div className="flex items-center justify-between p-4 border-b border-slate-700/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-400/20 flex items-center justify-center">
              <Plus className="w-4 h-4 text-brand-400" />
            </div>
            <h3 className="font-display font-semibold text-white">
              添加动作节点
            </h3>
          </div>
          <button onClick={onClose} className="btn-icon hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1.5 font-medium">
              执行时间
            </label>
            <input
              type="time"
              value={timeStr}
              onChange={(e) => setTimeStr(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5 font-medium">
              目标设备
            </label>
            <select
              value={deviceId}
              onChange={(e) => handleDeviceChange(e.target.value)}
              className="input-field appearance-none cursor-pointer"
            >
              {devices.length === 0 ? (
                <option value="" disabled>
                  请先在房间中添加设备
                </option>
              ) : (
                devices.map((d) => (
                  <option key={d.id} value={d.id} className="bg-night-800">
                    {d.name} ({d.room === "living" ? "客厅" : "卧室"})
                  </option>
                ))
              )}
            </select>
          </div>

          {selectedDevice && (
            <>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5 font-medium">
                  动作类型
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {availableActions.map((a) => (
                    <button
                      key={a}
                      onClick={() => {
                        setActionType(a as ActionType);
                        if (a === "power") setTargetValue(1);
                        else if (a === "temperature") setTargetValue(26);
                        else setTargetValue(50);
                      }}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        actionType === a
                          ? "bg-brand-400 text-white"
                          : "bg-night-800/50 text-slate-400 hover:text-white border border-slate-700/50"
                      }`}
                    >
                      {ACTION_LABELS[a]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs text-slate-400 font-medium">
                    {actionType === "power" ? "状态" : "目标值"}
                  </label>
                  <span className="text-sm text-brand-300 font-mono">
                    {actionType === "power"
                      ? targetValue === 1
                        ? "开启"
                        : "关闭"
                      : `${targetValue}${range.unit}`}
                  </span>
                </div>
                {actionType === "power" ? (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setTargetValue(1)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        targetValue === 1
                          ? "bg-green-500/20 text-green-400 border border-green-500/50"
                          : "bg-night-800/50 text-slate-400 border border-slate-700/50"
                      }`}
                    >
                      开启
                    </button>
                    <button
                      onClick={() => setTargetValue(0)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        targetValue === 0
                          ? "bg-red-500/20 text-red-400 border border-red-500/50"
                          : "bg-night-800/50 text-slate-400 border border-slate-700/50"
                      }`}
                    >
                      关闭
                    </button>
                  </div>
                ) : (
                  <input
                    type="range"
                    min={range.min}
                    max={range.max}
                    step={range.step}
                    value={targetValue}
                    onChange={(e) => setTargetValue(Number(e.target.value))}
                    className="slider-track w-full"
                    style={
                      {
                        "--value": `${((targetValue - range.min) / (range.max - range.min)) * 100}%`,
                      } as React.CSSProperties
                    }
                  />
                )}
              </div>
            </>
          )}
        </div>

        <div className="p-4 border-t border-slate-700/50 flex gap-3 justify-end">
          <button onClick={onClose} className="btn-ghost">
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={devices.length === 0}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            添加动作
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
