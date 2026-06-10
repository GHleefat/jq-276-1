import { Sofa, Bed } from "lucide-react";
import { useDeviceStore } from "../stores/deviceStore";
import { DeviceItem } from "./DeviceItem";
import type { Device, DeviceState, RoomType } from "../types";

interface RoomCanvasProps {
  room: RoomType;
  label: string;
  icon: typeof Sofa;
}

function RoomSection({ room, label, icon: Icon }: RoomCanvasProps) {
  const { devices, addDevice, selectDevice } = useDeviceStore();
  const roomDevices = devices.filter((d) => d.room === room);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    try {
      const data = JSON.parse(e.dataTransfer.getData("application/json")) as {
        type: Device["type"];
        name: string;
        defaultState: DeviceState;
      };
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      addDevice(data.type, data.name, room, data.defaultState, x, y);
    } catch (err) {
      console.error("Drop error:", err);
    }
  };

  return (
    <div
      className="relative flex-1 rounded-2xl border-2 border-dashed transition-all duration-200
                 bg-gradient-to-br from-night-800/40 to-night-900/60 overflow-hidden"
      style={{
        borderColor:
          roomDevices.length > 0
            ? "rgba(14, 165, 233, 0.3)"
            : "rgba(100, 116, 139, 0.3)",
      }}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={() => selectDevice(null)}
    >
      <div className="absolute top-4 left-4 flex items-center gap-2 z-30 pointer-events-none">
        <div className="w-8 h-8 rounded-lg bg-brand-400/20 flex items-center justify-center border border-brand-400/30">
          <Icon className="w-4 h-4 text-brand-400" />
        </div>
        <div>
          <div className="font-display font-semibold text-white text-sm">
            {label}
          </div>
          <div className="text-[11px] text-slate-400">
            {roomDevices.length} 个设备
          </div>
        </div>
      </div>

      <div className="absolute inset-0 pointer-events-none opacity-5">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
                 linear-gradient(rgba(148,163,184,0.1) 1px, transparent 1px),
                 linear-gradient(90deg, rgba(148,163,184,0.1) 1px, transparent 1px)
               `,
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="absolute bottom-4 right-4 pointer-events-none opacity-10">
        {room === "living" ? (
          <Sofa className="w-40 h-40 text-slate-400" />
        ) : (
          <Bed className="w-40 h-40 text-slate-400" />
        )}
      </div>

      {roomDevices.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <div className="text-slate-500 text-sm mb-1">将设备拖拽到此处</div>
            <div className="text-slate-600 text-xs">从左侧设备库选择</div>
          </div>
        </div>
      )}

      {roomDevices.map((device) => (
        <DeviceItem key={device.id} device={device} />
      ))}
    </div>
  );
}

export function RoomCanvas() {
  return (
    <main className="flex-1 p-4 overflow-hidden flex flex-col gap-4 min-w-0">
      <div className="flex-1 flex gap-4 min-h-0">
        <RoomSection room="living" label="客厅" icon={Sofa} />
        <RoomSection room="bedroom" label="卧室" icon={Bed} />
      </div>
    </main>
  );
}
