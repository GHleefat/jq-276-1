import { TopBar } from "./components/TopBar";
import { DeviceLibrary } from "./components/DeviceLibrary";
import { RoomCanvas } from "./components/RoomCanvas";
import { PropertyPanel } from "./components/PropertyPanel";
import { Timeline } from "./components/Timeline";
import { usePlaybackEngine } from "./stores/playbackStore";

export default function App() {
  usePlaybackEngine();

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-gradient-to-br from-night-900 to-night-800">
      <TopBar />
      <div className="flex-1 flex overflow-hidden min-h-0">
        <DeviceLibrary />
        <RoomCanvas />
        <PropertyPanel />
      </div>
      <Timeline />
    </div>
  );
}
