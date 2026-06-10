import { useState } from "react";
import {
  Lightbulb,
  Blinds,
  Thermometer,
  Tv,
  Speaker,
  LayoutGrid,
} from "lucide-react";
import type { DeviceType, DeviceCategory } from "../types";
import { DEVICE_LIBRARY, CATEGORY_LABELS } from "../data/deviceLibrary";

const ICONS: Record<DeviceType, typeof Lightbulb> = {
  light: Lightbulb,
  curtain: Blinds,
  ac: Thermometer,
  tv: Tv,
  speaker: Speaker,
};

const CATEGORIES: DeviceCategory[] = [
  "lighting",
  "shading",
  "climate",
  "entertainment",
];

export function DeviceLibrary() {
  const [activeCategory, setActiveCategory] = useState<DeviceCategory | "all">(
    "all",
  );

  const filteredDevices =
    activeCategory === "all"
      ? DEVICE_LIBRARY
      : DEVICE_LIBRARY.filter((d) => d.category === activeCategory);

  const handleDragStart = (
    e: React.DragEvent,
    device: (typeof DEVICE_LIBRARY)[0],
  ) => {
    e.dataTransfer.setData(
      "application/json",
      JSON.stringify({
        type: device.type,
        name: device.name,
        defaultState: device.defaultState,
      }),
    );
    e.dataTransfer.effectAllowed = "copy";
  };

  return (
    <aside className="w-64 glass-panel border-r border-slate-700/50 flex flex-col flex-shrink-0">
      <div className="p-4 border-b border-slate-700/50">
        <h2 className="font-display text-base font-semibold text-white flex items-center gap-2">
          <LayoutGrid className="w-4 h-4 text-brand-400" />
          设备库
        </h2>
        <p className="text-xs text-slate-400 mt-1">拖拽设备到房间</p>
      </div>

      <div className="p-3 flex flex-wrap gap-1.5 border-b border-slate-700/30">
        <button
          onClick={() => setActiveCategory("all")}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
            activeCategory === "all"
              ? "bg-brand-400 text-white"
              : "text-slate-400 hover:text-white bg-white/5 hover:bg-white/10"
          }`}
        >
          全部
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
              activeCategory === cat
                ? "bg-brand-400 text-white"
                : "text-slate-400 hover:text-white bg-white/5 hover:bg-white/10"
            }`}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin p-3">
        <div className="grid grid-cols-2 gap-3">
          {filteredDevices.map((device, idx) => {
            const Icon = ICONS[device.type];
            return (
              <div
                key={`${device.type}-${idx}`}
                draggable
                onDragStart={(e) => handleDragStart(e, device)}
                className="group glass-panel rounded-xl p-3 cursor-grab active:cursor-grabbing
                         hover:border-brand-400/50 hover:shadow-lg hover:shadow-brand-400/10
                         transition-all duration-200 card-hover"
              >
                <div
                  className="w-full aspect-square rounded-lg bg-gradient-to-br from-night-700 to-night-800
                              flex items-center justify-center mb-2 group-hover:from-brand-400/20
                              group-hover:to-brand-600/20 transition-all duration-300"
                >
                  <Icon
                    className="w-8 h-8 text-brand-300 group-hover:text-brand-400
                                 group-hover:scale-110 transition-all duration-300"
                  />
                </div>
                <p className="text-xs text-center text-slate-300 font-medium truncate">
                  {device.name}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
