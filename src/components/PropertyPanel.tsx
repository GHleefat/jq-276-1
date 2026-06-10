import {
  Trash2,
  Lightbulb,
  Blinds,
  Thermometer,
  Tv,
  Speaker,
  Power,
  PowerOff,
} from "lucide-react";
import { useDeviceStore } from "../stores/deviceStore";
import type { DeviceType, DeviceState } from "../types";

const ICONS: Record<DeviceType, typeof Lightbulb> = {
  light: Lightbulb,
  curtain: Blinds,
  ac: Thermometer,
  tv: Tv,
  speaker: Speaker,
};

const DEVICE_LABELS: Record<DeviceType, string> = {
  light: "灯光",
  curtain: "窗帘",
  ac: "空调",
  tv: "电视",
  speaker: "音响",
};

export function PropertyPanel() {
  const {
    devices,
    selectedDeviceId,
    updateDevice,
    updateDeviceState,
    removeDevice,
  } = useDeviceStore();
  const selectedDevice = devices.find((d) => d.id === selectedDeviceId);

  if (!selectedDevice) {
    return (
      <aside className="w-72 glass-panel border-l border-slate-700/50 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-slate-700/50">
          <h2 className="font-display text-base font-semibold text-white">
            设备属性
          </h2>
          <p className="text-xs text-slate-400 mt-1">选择设备以编辑</p>
        </div>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center text-slate-500">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-night-700/50 flex items-center justify-center">
              <Lightbulb className="w-8 h-8 opacity-30" />
            </div>
            <p className="text-sm">点击房间中的设备</p>
            <p className="text-xs mt-1">查看和编辑属性</p>
          </div>
        </div>
      </aside>
    );
  }

  const Icon = ICONS[selectedDevice.type];
  const state = selectedDevice.state;

  const handleNameChange = (name: string) => {
    updateDevice(selectedDevice.id, { name });
  };

  const handleTogglePower = () => {
    updateDeviceState(selectedDevice.id, { power: !state.power });
  };

  const handleSliderChange = (key: keyof DeviceState, value: number) => {
    updateDeviceState(selectedDevice.id, { [key]: value });
  };

  const sliderStyle = (value: number, max: number = 100) =>
    ({
      "--value": `${(value / max) * 100}%`,
    }) as React.CSSProperties;

  return (
    <aside className="w-72 glass-panel border-l border-slate-700/50 flex flex-col flex-shrink-0">
      <div className="p-4 border-b border-slate-700/50">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-white">
            设备属性
          </h2>
          <button
            onClick={() => removeDevice(selectedDevice.id)}
            className="btn-icon hover:text-red-400"
            title="删除设备"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-5">
        <div className="text-center">
          <div
            className={`w-20 h-20 mx-auto rounded-2xl flex items-center justify-center mb-3 transition-all duration-300 ${
              state.power ? "animate-pulse-glow" : ""
            }`}
            style={{
              backgroundColor: state.power
                ? "rgba(14, 165, 233, 0.2)"
                : "rgba(51, 65, 85, 0.5)",
              border: `1px solid ${state.power ? "rgba(14, 165, 233, 0.4)" : "rgba(100, 116, 139, 0.3)"}`,
            }}
          >
            <Icon
              className="w-10 h-10 transition-all duration-300"
              style={{ color: state.power ? "#0EA5E9" : "#64748B" }}
            />
          </div>
          <div className="text-xs text-slate-400">
            {DEVICE_LABELS[selectedDevice.type]}
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1.5 font-medium">
            设备名称
          </label>
          <input
            type="text"
            value={selectedDevice.name}
            onChange={(e) => handleNameChange(e.target.value)}
            className="input-field text-sm"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1.5 font-medium">
            所在房间
          </label>
          <div className="flex gap-2">
            {(["living", "bedroom"] as const).map((room) => (
              <button
                key={room}
                onClick={() => updateDevice(selectedDevice.id, { room })}
                className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  selectedDevice.room === room
                    ? "bg-brand-400 text-white"
                    : "bg-night-800/50 text-slate-400 hover:text-white border border-slate-700/50"
                }`}
              >
                {room === "living" ? "客厅" : "卧室"}
              </button>
            ))}
          </div>
        </div>

        {(selectedDevice.type === "light" ||
          selectedDevice.type === "ac" ||
          selectedDevice.type === "tv" ||
          selectedDevice.type === "speaker") && (
          <div>
            <label className="block text-xs text-slate-400 mb-2 font-medium">
              电源开关
            </label>
            <button
              onClick={handleTogglePower}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 ${
                state.power
                  ? "bg-brand-400/20 border border-brand-400/50"
                  : "bg-night-800/50 border border-slate-700/50"
              }`}
            >
              <div className="flex items-center gap-3">
                {state.power ? (
                  <Power className="w-5 h-5 text-brand-400" />
                ) : (
                  <PowerOff className="w-5 h-5 text-slate-500" />
                )}
                <span
                  className={`text-sm font-medium ${state.power ? "text-white" : "text-slate-500"}`}
                >
                  {state.power ? "已开启" : "已关闭"}
                </span>
              </div>
              <div
                className={`w-12 h-7 rounded-full relative transition-all duration-300 ${
                  state.power ? "bg-brand-400" : "bg-slate-600"
                }`}
              >
                <div
                  className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300 ${
                    state.power ? "left-6" : "left-1"
                  }`}
                />
              </div>
            </button>
          </div>
        )}

        {selectedDevice.type === "light" && (
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs text-slate-400 font-medium">亮度</label>
              <span className="text-sm text-brand-300 font-mono">
                {state.brightness}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={state.brightness ?? 80}
              onChange={(e) =>
                handleSliderChange("brightness", Number(e.target.value))
              }
              className="slider-track w-full"
              style={sliderStyle(state.brightness ?? 80)}
            />
          </div>
        )}

        {selectedDevice.type === "curtain" && (
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs text-slate-400 font-medium">
                开合度
              </label>
              <span className="text-sm text-brand-300 font-mono">
                {state.openPercent}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={state.openPercent ?? 100}
              onChange={(e) =>
                handleSliderChange("openPercent", Number(e.target.value))
              }
              className="slider-track w-full"
              style={sliderStyle(state.openPercent ?? 100)}
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>已关闭</span>
              <span>完全打开</span>
            </div>
          </div>
        )}

        {selectedDevice.type === "ac" && (
          <>
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs text-slate-400 font-medium">
                  温度
                </label>
                <span className="text-sm text-brand-300 font-mono">
                  {state.temperature}°C
                </span>
              </div>
              <input
                type="range"
                min="16"
                max="30"
                value={state.temperature ?? 26}
                onChange={(e) =>
                  handleSliderChange("temperature", Number(e.target.value))
                }
                className="slider-track w-full"
                style={sliderStyle((state.temperature ?? 26) - 16, 14)}
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>16°C</span>
                <span>30°C</span>
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5 font-medium">
                模式
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(["cool", "heat", "auto"] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() =>
                      updateDeviceState(selectedDevice.id, { mode })
                    }
                    className={`px-2 py-2 rounded-lg text-xs font-medium transition-all ${
                      state.mode === mode
                        ? "bg-brand-400 text-white"
                        : "bg-night-800/50 text-slate-400 hover:text-white border border-slate-700/50"
                    }`}
                  >
                    {mode === "cool"
                      ? "制冷"
                      : mode === "heat"
                        ? "制热"
                        : "自动"}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {(selectedDevice.type === "tv" ||
          selectedDevice.type === "speaker") && (
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs text-slate-400 font-medium">音量</label>
              <span className="text-sm text-brand-300 font-mono">
                {state.volume}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={state.volume ?? 50}
              onChange={(e) =>
                handleSliderChange("volume", Number(e.target.value))
              }
              className="slider-track w-full"
              style={sliderStyle(state.volume ?? 50)}
            />
          </div>
        )}
      </div>
    </aside>
  );
}
