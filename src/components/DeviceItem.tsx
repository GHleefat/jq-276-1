import { useRef, useState } from "react";
import { Lightbulb, Blinds, Thermometer, Tv, Speaker } from "lucide-react";
import type { Device, DeviceType } from "../types";
import { useDeviceStore } from "../stores/deviceStore";

const ICONS: Record<DeviceType, typeof Lightbulb> = {
  light: Lightbulb,
  curtain: Blinds,
  ac: Thermometer,
  tv: Tv,
  speaker: Speaker,
};

const DEVICE_COLORS: Record<DeviceType, { on: string; off: string }> = {
  light: { on: "#FBBF24", off: "#64748B" },
  curtain: { on: "#0EA5E9", off: "#64748B" },
  ac: { on: "#22D3EE", off: "#64748B" },
  tv: { on: "#A78BFA", off: "#64748B" },
  speaker: { on: "#F472B6", off: "#64748B" },
};

interface DeviceItemProps {
  device: Device;
}

export function DeviceItem({ device }: DeviceItemProps) {
  const Icon = ICONS[device.type];
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    deviceX: number;
    deviceY: number;
  } | null>(null);

  const { selectDevice, selectedDeviceId, moveDevice } = useDeviceStore();
  const isSelected = selectedDeviceId === device.id;
  const colors = DEVICE_COLORS[device.type];
  const isOn = device.state.power !== false;
  const currentColor = isOn ? colors.on : colors.off;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    selectDevice(device.id);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    selectDevice(device.id);
    setIsDragging(true);
    const canvas = (e.currentTarget as HTMLElement).parentElement;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      deviceX: device.x,
      deviceY: device.y,
    };

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!dragStartRef.current) return;
      const deltaX = moveEvent.clientX - dragStartRef.current.x;
      const deltaY = moveEvent.clientY - dragStartRef.current.y;
      const newX = Math.max(
        5,
        Math.min(
          95,
          dragStartRef.current.deviceX + (deltaX / rect.width) * 100,
        ),
      );
      const newY = Math.max(
        10,
        Math.min(
          90,
          dragStartRef.current.deviceY + (deltaY / rect.height) * 100,
        ),
      );
      moveDevice(device.id, newX, newY);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      dragStartRef.current = null;
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const getGlowIntensity = () => {
    if (!isOn) return "0px";
    if (device.type === "light") {
      const brightness = device.state.brightness ?? 80;
      return `${brightness / 5}px`;
    }
    return "12px";
  };

  return (
    <div
      onMouseDown={handleMouseDown}
      onClick={handleClick}
      className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-move select-none
                  transition-transform duration-100 ${isDragging ? "scale-110 z-20" : "z-10"}`}
      style={{
        left: `${device.x}%`,
        top: `${device.y}%`,
      }}
    >
      <div
        className={`relative p-3 rounded-2xl transition-all duration-300
                    ${isSelected ? "ring-2 ring-brand-400 ring-offset-2 ring-offset-night-900" : ""}`}
        style={{
          backgroundColor: isOn ? `${currentColor}20` : "rgba(51, 65, 85, 0.6)",
          backdropFilter: "blur(8px)",
          border: `1px solid ${isOn ? `${currentColor}50` : "rgba(100, 116, 139, 0.3)"}`,
          boxShadow: isOn
            ? `0 0 ${getGlowIntensity()} ${currentColor}60`
            : "none",
        }}
      >
        <Icon
          className="w-7 h-7 transition-all duration-300"
          style={{ color: currentColor }}
        />

        {device.type === "light" && isOn && (
          <div
            className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{
              background: `radial-gradient(circle, ${currentColor}30 0%, transparent 70%)`,
              transform: "scale(2.5)",
              opacity: (device.state.brightness ?? 80) / 100,
            }}
          />
        )}

        {device.type === "curtain" && (
          <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 w-10 h-1 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${100 - (device.state.openPercent ?? 100)}%`,
                backgroundColor: currentColor,
              }}
            />
          </div>
        )}

        {device.type === "ac" && isOn && (
          <div
            className="absolute -top-1 -right-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full"
            style={{ backgroundColor: currentColor, color: "#0F172A" }}
          >
            {device.state.temperature}°
          </div>
        )}
      </div>

      <div
        className="absolute top-full mt-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap
                    text-[11px] text-slate-300 font-medium px-2 py-0.5 rounded-full
                    bg-night-800/80 backdrop-blur-sm border border-slate-700/30"
      >
        {device.name}
      </div>
    </div>
  );
}
