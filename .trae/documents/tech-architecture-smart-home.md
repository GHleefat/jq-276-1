## 1. 架构设计

```mermaid
graph TD
    A["React 应用层"] --> B["状态管理 (Zustand)"]
    A --> C["UI 组件层"]
    B --> D["设备 Store"]
    B --> E["场景 Store"]
    B --> F["播放控制 Store"]
    C --> G["设备库面板"]
    C --> H["房间画布"]
    C --> I["属性面板"]
    C --> J["时间轴编辑器"]
    C --> K["播放控制栏"]
    D --> L["localStorage 持久化"]
    E --> L
```

## 2. 技术说明

- 前端框架：React@18 + TypeScript + Vite@5
- 样式方案：TailwindCSS@3
- 状态管理：Zustand（轻量级，支持中间件持久化）
- 图标库：Lucide React
- 拖拽实现：原生 HTML5 Drag and Drop API
- 动画：CSS Transitions + requestAnimationFrame 时间模拟
- 后端：无（纯前端应用）
- 数据持久化：localStorage 存储场景与设备配置

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主应用页，包含所有功能模块 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    DEVICE {
        string id PK
        string type
        string name
        string room
        number x
        number y
        object state
    }
    SCENE {
        string id PK
        string name
    }
    ACTION {
        string id PK
        string sceneId FK
        string deviceId FK
        number timeMinutes
        string actionType
        number targetValue
    }
    SCENE ||--o{ ACTION : contains
    DEVICE ||--o{ ACTION : targeted_by
```

### 4.2 TypeScript 类型定义

```typescript
// 设备类型
type DeviceType = 'light' | 'curtain' | 'ac' | 'tv' | 'speaker';

interface DeviceState {
  power: boolean;
  brightness?: number;      // 灯光 0-100
  openPercent?: number;     // 窗帘 0-100
  temperature?: number;     // 空调 16-30
  mode?: 'cool' | 'heat' | 'auto';  // 空调模式
  volume?: number;          // 音响 0-100
}

interface Device {
  id: string;
  type: DeviceType;
  name: string;
  room: 'living' | 'bedroom';
  x: number;  // 画布百分比 0-100
  y: number;  // 画布百分比 0-100
  state: DeviceState;
}

// 动作节点
type ActionType = 'power' | 'brightness' | 'openPercent' | 'temperature' | 'volume';

interface Action {
  id: string;
  sceneId: string;
  deviceId: string;
  timeMinutes: number;  // 0-1440 (24h * 60min)
  actionType: ActionType;
  targetValue: number;
}

// 场景
interface Scene {
  id: string;
  name: string;
  actions: Action[];
}

// 播放状态
interface PlaybackState {
  isPlaying: boolean;
  currentTime: number;     // 当前模拟时间（分钟）
  playbackSpeed: number;   // 1x, 5x, 10x, 60x
}
```

### 4.3 设备库预设数据

```typescript
const DEVICE_LIBRARY = [
  { type: 'light', name: '智能灯', icon: 'Lightbulb', defaultState: { power: false, brightness: 80 } },
  { type: 'curtain', name: '智能窗帘', icon: 'Blinds', defaultState: { power: true, openPercent: 100 } },
  { type: 'ac', name: '智能空调', icon: 'Thermometer', defaultState: { power: false, temperature: 26, mode: 'cool' } },
  { type: 'tv', name: '智能电视', icon: 'Tv', defaultState: { power: false, volume: 50 } },
  { type: 'speaker', name: '智能音响', icon: 'Speaker', defaultState: { power: false, volume: 60 } },
];
```

## 5. 组件结构

```
src/
├── App.tsx                    # 主应用布局
├── main.tsx                   # 入口
├── index.css                  # Tailwind 入口 + 全局样式
├── stores/
│   ├── deviceStore.ts         # 设备状态管理
│   ├── sceneStore.ts          # 场景与动作管理
│   └── playbackStore.ts       # 播放控制状态
├── components/
│   ├── TopBar.tsx             # 顶部工具栏
│   ├── DeviceLibrary.tsx      # 左侧设备库
│   ├── RoomCanvas.tsx         # 中间房间画布
│   ├── DeviceItem.tsx         # 画布中的设备项
│   ├── PropertyPanel.tsx      # 右侧属性面板
│   ├── Timeline.tsx           # 底部时间轴
│   ├── ActionNode.tsx         # 时间轴动作节点
│   └── AddActionModal.tsx     # 添加动作弹窗
├── types/
│   └── index.ts               # TypeScript 类型定义
├── utils/
│   └── time.ts                # 时间格式化工具
└── data/
    └── deviceLibrary.ts       # 预设设备库数据
```
