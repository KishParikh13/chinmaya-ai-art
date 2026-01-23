# AI Art Playground & Pixel Editor - Comprehensive Plan

## Vision

Transform the current AI illustration app into a **flexible creative playground** similar to DALL-E 3's canvas, where users can:
- Generate AI art in a consistent style using reference images
- Convert images to pixel art for precise editing
- Draw, erase, and modify images directly on a 2D canvas
- Composite multiple images together
- Re-send edited images back to AI for iterative refinement

The key differentiator: **All AI generations maintain your specific art style** through the reference image system.

---

## Current Architecture Summary

| Layer | Current Implementation |
|-------|----------------------|
| **State** | React Context + Custom Hooks |
| **Storage** | IndexedDB via Dexie |
| **AI** | OpenAI Image Edit API (gpt-image-1.5) |
| **Display** | ImageCanvas with pan/zoom |
| **Input** | FloatingPromptBar |

---

## Phase 1: Canvas Foundation

### 1.1 Unified Canvas Layer System

Replace the current `ImageCanvas.tsx` with a proper layered canvas architecture.

**New Components:**
```
src/components/canvas/
├── CanvasWorkspace.tsx      # Main container with tool context
├── LayerCanvas.tsx          # Individual layer renderer
├── LayerStack.tsx           # Manages multiple layers
├── CanvasControls.tsx       # Zoom, pan, grid toggle
└── LayerPanel.tsx           # Layer list sidebar
```

**Layer Data Structure:**
```typescript
// src/types/canvas.types.ts
interface CanvasLayer {
  id: string;
  name: string;
  type: 'image' | 'drawing' | 'ai-generated';
  visible: boolean;
  locked: boolean;
  opacity: number;
  blendMode: 'normal' | 'multiply' | 'screen' | 'overlay';
  position: { x: number; y: number };
  dimensions: { width: number; height: number };
  data: ImageData | HTMLCanvasElement | null;
  sourceImageId?: string; // Links to StoredImage
  history: LayerHistoryEntry[]; // For undo/redo
}

interface CanvasState {
  layers: CanvasLayer[];
  activeLayerId: string | null;
  canvasSize: { width: number; height: number };
  zoom: number;
  pan: { x: number; y: number };
  gridEnabled: boolean;
  gridSize: number; // For pixel art snapping
}
```

### 1.2 Canvas State Management

**New Hook:** `useCanvasState.ts`
```typescript
// Core operations
- addLayer(type, data?)
- removeLayer(id)
- reorderLayers(fromIndex, toIndex)
- mergeLayersDown(id)
- flattenAllLayers()
- duplicateLayer(id)

// Layer manipulation
- setLayerVisibility(id, visible)
- setLayerOpacity(id, opacity)
- setLayerPosition(id, x, y)
- transformLayer(id, transform) // scale, rotate, flip

// History
- undo()
- redo()
- saveHistorySnapshot(layerId)
```

### 1.3 Canvas Rendering Pipeline

```
┌─────────────────────────────────────────────────────────┐
│                  CanvasWorkspace                        │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────┐   │
│  │           Background Layer (grid/checker)        │   │
│  ├─────────────────────────────────────────────────┤   │
│  │           Layer 0: Reference Composite           │   │
│  ├─────────────────────────────────────────────────┤   │
│  │           Layer 1: AI Generated Image            │   │
│  ├─────────────────────────────────────────────────┤   │
│  │           Layer 2: User Drawing                  │   │
│  ├─────────────────────────────────────────────────┤   │
│  │           Layer N: ...                           │   │
│  ├─────────────────────────────────────────────────┤   │
│  │           Tool Overlay (cursor, selection)       │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

---

## Phase 2: Drawing Tools

### 2.1 Tool System Architecture

**New Directory:**
```
src/tools/
├── BaseTool.ts              # Abstract tool interface
├── BrushTool.ts             # Freehand drawing
├── EraserTool.ts            # Erase pixels
├── PencilTool.ts            # Pixel-perfect 1px drawing
├── FillTool.ts              # Flood fill (bucket)
├── SelectionTool.ts         # Rectangular/lasso selection
├── MoveTool.ts              # Move layers/selections
├── EyedropperTool.ts        # Color picker
├── ShapeTool.ts             # Rectangle, ellipse, line
└── index.ts                 # Tool registry
```

**Tool Interface:**
```typescript
// src/types/tools.types.ts
interface Tool {
  id: string;
  name: string;
  icon: string;
  cursor: string;

  // Lifecycle
  onActivate(canvas: CanvasContext): void;
  onDeactivate(): void;

  // Events
  onPointerDown(e: PointerEvent, ctx: DrawContext): void;
  onPointerMove(e: PointerEvent, ctx: DrawContext): void;
  onPointerUp(e: PointerEvent, ctx: DrawContext): void;

  // Settings
  settings: ToolSettings;
  renderSettingsUI(): React.ReactNode;
}

interface DrawContext {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  layer: CanvasLayer;
  color: string;
  brushSize: number;
  pressure: number; // For pressure-sensitive input
  gridSnap: boolean;
  gridSize: number;
}
```

### 2.2 Tool State Hook

**New Hook:** `useToolState.ts`
```typescript
interface ToolState {
  activeTool: Tool;
  primaryColor: string;
  secondaryColor: string;
  brushSize: number;
  brushHardness: number;
  opacity: number;
  pixelPerfect: boolean; // Snap to pixel grid
}

// Functions
- setActiveTool(toolId)
- setPrimaryColor(color)
- setSecondaryColor(color)
- swapColors()
- setBrushSize(size)
- setPixelPerfect(enabled)
```

### 2.3 Drawing Tool UI Components

```
src/components/tools/
├── Toolbar.tsx              # Vertical tool palette
├── ToolSettings.tsx         # Context-sensitive settings
├── ColorPicker.tsx          # Primary/secondary colors
├── BrushPreview.tsx         # Shows brush shape/size
└── ColorPalette.tsx         # Saved/recent colors
```

**Toolbar Layout:**
```
┌─────┐
│ 🖱️  │ Move/Pan
├─────┤
│ ✏️  │ Pencil (1px)
├─────┤
│ 🖌️  │ Brush
├─────┤
│ 🧽  │ Eraser
├─────┤
│ 🪣  │ Fill
├─────┤
│ ⬜  │ Selection
├─────┤
│ 💧  │ Eyedropper
├─────┤
│ ▢   │ Shapes
└─────┘
```

---

## Phase 3: Pixel Art Mode

### 3.1 Pixelation Engine

**New Service:** `src/services/pixelart.service.ts`

```typescript
interface PixelateOptions {
  pixelSize: number;        // Target pixel size (8, 16, 32, 64)
  colorPalette?: string[];  // Optional limited palette
  dithering: 'none' | 'floyd-steinberg' | 'ordered';
  preserveEdges: boolean;
  colorCount?: number;      // Max colors (8, 16, 32, 64, 128, 256)
}

// Core functions
function pixelateImage(
  imageData: ImageData,
  options: PixelateOptions
): ImageData;

function extractPalette(
  imageData: ImageData,
  maxColors: number
): string[];

function applyPalette(
  imageData: ImageData,
  palette: string[],
  dithering: DitheringMode
): ImageData;

function scalePixelArt(
  imageData: ImageData,
  scale: number
): ImageData; // Nearest-neighbor scaling
```

### 3.2 Pixel Art Conversion Flow

```
┌──────────────────┐
│  AI Generated    │
│     Image        │
│  (1024x1024)     │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Pixelate with   │
│    Options:      │
│  - Pixel size    │
│  - Color count   │
│  - Dithering     │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│   Pixel Art      │
│   (64x64 @16px   │
│   or 128x128 @8px│
│   etc.)          │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Editable Grid   │
│  Layer on Canvas │
└──────────────────┘
```

### 3.3 Pixel Grid Editor Component

**New Component:** `src/components/canvas/PixelGridEditor.tsx`

Features:
- Displays image as editable pixel grid
- Click/drag to paint pixels
- Shows grid lines at zoom > 400%
- Hover highlights current pixel
- Palette sidebar with extracted colors
- Real-time preview at 1:1 scale

```typescript
interface PixelGridEditorProps {
  layer: CanvasLayer;
  pixelSize: number;
  palette: string[];
  onPixelChange: (x: number, y: number, color: string) => void;
  gridVisible: boolean;
}
```

### 3.4 Pixel Art UI Components

```
src/components/pixelart/
├── PixelateDialog.tsx       # Options for conversion
├── PaletteEditor.tsx        # Edit/manage color palette
├── PixelPreview.tsx         # 1:1 scale preview window
└── PixelArtExport.tsx       # Export options (scale, format)
```

---

## Phase 4: AI Re-Edit Loop

### 4.1 Edit-to-AI Pipeline

The core feature: **Send edited images back to AI while preserving style**.

```
┌─────────────────────────────────────────────────────────────┐
│                    AI Re-Edit Workflow                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐              │
│  │ Original │ →  │  User    │ →  │ Flatten  │              │
│  │ AI Image │    │  Edits   │    │ Layers   │              │
│  └──────────┘    └──────────┘    └──────────┘              │
│                                         │                   │
│                                         ▼                   │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Prepare for AI Edit                      │  │
│  │  1. Flatten visible layers to single image           │  │
│  │  2. Detect edited regions → Create mask              │  │
│  │  3. Combine with reference composite                 │  │
│  │  4. Build contextual prompt                          │  │
│  └──────────────────────────────────────────────────────┘  │
│                           │                                 │
│                           ▼                                 │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              OpenAI Image Edit API                    │  │
│  │  - image: flattened user edit                        │  │
│  │  - mask: edited regions (optional)                   │  │
│  │  - prompt: user prompt + style context               │  │
│  │  - reference: style composite                        │  │
│  └──────────────────────────────────────────────────────┘  │
│                           │                                 │
│                           ▼                                 │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐              │
│  │   New    │ →  │ Add as   │ →  │ Continue │              │
│  │ AI Image │    │ Layer    │    │ Editing  │              │
│  └──────────┘    └──────────┘    └──────────┘              │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 Mask Generation System

**New Service:** `src/services/mask.service.ts`

```typescript
// Auto-detect edited regions
function generateMaskFromDiff(
  original: ImageData,
  edited: ImageData,
  threshold: number
): ImageData;

// Create mask from selection
function selectionToMask(
  selection: SelectionPath,
  canvasSize: { width: number; height: number }
): ImageData;

// Create mask from drawn regions
function drawingToMask(
  drawingLayer: CanvasLayer
): ImageData;

// Expand/contract mask
function dilate(mask: ImageData, pixels: number): ImageData;
function erode(mask: ImageData, pixels: number): ImageData;
function feather(mask: ImageData, radius: number): ImageData;
```

### 4.3 AI Edit Request Builder

**Enhanced Service:** `src/services/openai.service.ts`

```typescript
interface AIEditRequest {
  // Current canvas state
  editedImage: File;           // Flattened canvas
  mask?: File;                 // Optional edit mask

  // Style preservation
  referenceComposite: File;    // Your art style references

  // Prompt
  prompt: string;              // User's edit instruction
  stylePrompt?: string;        // Auto-added style context

  // Options
  preserveEdits: boolean;      // Use mask for inpainting
  strength: number;            // How much AI can change (0.1-1.0)
}

async function requestAIEdit(request: AIEditRequest): Promise<GeneratedImage[]>;
```

### 4.4 Re-Edit UI Components

```
src/components/ai/
├── AIEditPanel.tsx           # Right sidebar for AI controls
├── MaskPreview.tsx           # Visualize mask before sending
├── StyleStrengthSlider.tsx   # Control AI influence
├── EditHistoryTimeline.tsx   # Visual history of edits
└── PromptSuggestions.tsx     # Context-aware prompt help
```

**AI Edit Panel Features:**
- "Re-generate" button for full regeneration
- "Inpaint Selection" for masked edits
- "Enhance" for upscaling/detail
- Style strength slider (how much to match reference)
- Prompt input with history
- Preview before/after toggle

---

## Phase 5: Multi-Image Composition

### 5.1 Image Import & Placement

Allow users to bring in multiple images and compose them.

**Features:**
- Drag images from file system onto canvas
- Import from generated image gallery
- Import from reference images
- Paste from clipboard (Ctrl+V)
- Each import creates a new layer

### 5.2 Transform Controls

**New Component:** `src/components/canvas/TransformControls.tsx`

When a layer/selection is active:
- Bounding box with resize handles
- Rotation handle
- Flip horizontal/vertical buttons
- Scale input fields
- Aspect ratio lock toggle

```typescript
interface Transform {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number; // degrees
  scaleX: number;
  scaleY: number;
  flipX: boolean;
  flipY: boolean;
}
```

### 5.3 Blend Modes & Compositing

Support layer blend modes for creative compositions:

```typescript
type BlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten'
  | 'color-dodge'
  | 'color-burn'
  | 'hard-light'
  | 'soft-light'
  | 'difference'
  | 'exclusion';
```

### 5.4 Selection & Region Operations

**Selection Types:**
- Rectangular marquee
- Elliptical marquee
- Lasso (freehand)
- Magic wand (color-based)
- Select all on layer

**Operations on Selection:**
- Cut / Copy / Paste
- Delete
- Fill with color
- Create mask from selection
- Invert selection
- Expand / Contract / Feather

---

## Phase 6: Persistence & Export

### 6.1 Project Save Format

**New Type:** `src/types/project.types.ts`

```typescript
interface Project {
  id: string;
  name: string;
  created: number;
  modified: number;

  canvas: {
    width: number;
    height: number;
    backgroundColor: string;
  };

  layers: ProjectLayer[];

  // Metadata
  generationHistory: GenerationRecord[];
  usedReferences: string[];
  tags: string[];
}

interface ProjectLayer {
  id: string;
  name: string;
  type: 'image' | 'drawing' | 'ai-generated';
  visible: boolean;
  locked: boolean;
  opacity: number;
  blendMode: BlendMode;
  transform: Transform;

  // Layer data stored as base64
  imageData: string;

  // For AI layers, track generation info
  generationSettings?: GenerationSettings;
}
```

### 6.2 Storage Enhancement

**Updated Service:** `src/services/storage.service.ts`

```typescript
// New tables in IndexedDB
const db = new Dexie('AIArtPlayground');
db.version(2).stores({
  images: '++id, type, timestamp',
  projects: '++id, name, modified',
  palettes: '++id, name',
  presets: '++id, name, type'
});

// Project operations
async function saveProject(project: Project): Promise<string>;
async function loadProject(id: string): Promise<Project>;
async function listProjects(): Promise<ProjectMeta[]>;
async function deleteProject(id: string): Promise<void>;
async function duplicateProject(id: string): Promise<string>;
```

### 6.3 Export Options

**New Component:** `src/components/export/ExportDialog.tsx`

**Export Formats:**
- PNG (with transparency)
- JPEG (with quality slider)
- WebP (modern, smaller)
- GIF (for pixel art, limited colors)
- PSD (layers preserved) - stretch goal
- SVG (vector trace) - stretch goal

**Export Options:**
- Scale factor (1x, 2x, 4x for pixel art)
- Include/exclude layers
- Flatten or preserve transparency
- Color profile (sRGB)

---

## Phase 7: UI/UX Overhaul

### 7.1 New Layout Structure

```
┌─────────────────────────────────────────────────────────────────────┐
│  Menu Bar: File | Edit | View | Layer | Filter | AI | Help         │
├────────┬────────────────────────────────────────────────┬───────────┤
│        │                                                │           │
│  Tool  │                                                │  Right    │
│  Bar   │              Canvas Workspace                  │  Panel    │
│        │                                                │           │
│  [🖱️]  │     ┌────────────────────────────────┐        │  ┌─────┐  │
│  [✏️]  │     │                                │        │  │Layer│  │
│  [🖌️]  │     │                                │        │  │Panel│  │
│  [🧽]  │     │        Editable Canvas          │        │  │     │  │
│  [🪣]  │     │                                │        │  │ L3  │  │
│  [⬜]  │     │                                │        │  │ L2  │  │
│  [💧]  │     │                                │        │  │ L1  │  │
│        │     │                                │        │  └─────┘  │
│        │     └────────────────────────────────┘        │           │
│        │                                                │  ┌─────┐  │
│ Color  │                                                │  │ AI  │  │
│ Picker │                                                │  │Panel│  │
│ [■][□] │                                                │  │     │  │
│        │                                                │  └─────┘  │
├────────┴────────────────────────────────────────────────┴───────────┤
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │  Floating Prompt Bar: [Enter prompt for AI...]    [Generate] │    │
│  └─────────────────────────────────────────────────────────────┘    │
├─────────────────────────────────────────────────────────────────────┤
│  Status: 1024x1024 | Zoom: 100% | Layer: Background | Tool: Brush  │
└─────────────────────────────────────────────────────────────────────┘
```

### 7.2 Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `B` | Brush tool |
| `E` | Eraser |
| `P` | Pencil (pixel) |
| `G` | Fill (bucket) |
| `M` | Selection (marquee) |
| `V` | Move tool |
| `I` | Eyedropper |
| `Space + Drag` | Pan canvas |
| `Cmd/Ctrl + Z` | Undo |
| `Cmd/Ctrl + Shift + Z` | Redo |
| `Cmd/Ctrl + D` | Deselect |
| `Cmd/Ctrl + A` | Select all |
| `Cmd/Ctrl + C/X/V` | Copy/Cut/Paste |
| `Delete/Backspace` | Delete selection |
| `Cmd/Ctrl + Enter` | Generate AI |
| `[` / `]` | Decrease/Increase brush size |
| `X` | Swap colors |
| `D` | Default colors (black/white) |
| `Cmd/Ctrl + +/-` | Zoom in/out |
| `Cmd/Ctrl + 0` | Fit to screen |
| `Cmd/Ctrl + 1` | Zoom to 100% |

### 7.3 Context Menus

Right-click menus for:
- Canvas (paste, select all, generate)
- Layer (duplicate, merge, delete, convert to pixel art)
- Selection (cut, copy, fill, create mask)
- Tool settings (reset, presets)

---

## Implementation Roadmap

### Sprint 1: Canvas Foundation (Week 1-2)
- [ ] Create layer data structures and types
- [ ] Implement `useCanvasState` hook
- [ ] Build `CanvasWorkspace` with layer rendering
- [ ] Add basic pan/zoom (already exists, enhance)
- [ ] Implement layer panel UI
- [ ] Add layer operations (add, remove, reorder, visibility)

### Sprint 2: Drawing Tools (Week 2-3)
- [ ] Create tool system architecture
- [ ] Implement Brush tool with basic drawing
- [ ] Implement Eraser tool
- [ ] Implement Pencil tool (1px, pixel-perfect)
- [ ] Add color picker component
- [ ] Build toolbar UI
- [ ] Add tool settings panel
- [ ] Implement undo/redo system

### Sprint 3: Pixel Art Mode (Week 3-4)
- [ ] Create pixelation algorithm
- [ ] Implement color palette extraction
- [ ] Add dithering options
- [ ] Build pixel grid editor overlay
- [ ] Create pixelate dialog UI
- [ ] Add palette editor
- [ ] Implement nearest-neighbor scaling for export

### Sprint 4: AI Re-Edit Integration (Week 4-5)
- [ ] Implement canvas flattening for AI input
- [ ] Create mask generation from edits
- [ ] Enhance OpenAI service for edit workflow
- [ ] Build AI edit panel UI
- [ ] Add "regenerate selection" feature
- [ ] Implement style strength control
- [ ] Create edit history tracking

### Sprint 5: Multi-Image Composition (Week 5-6)
- [ ] Add image import (drag/drop, paste)
- [ ] Implement transform controls
- [ ] Add blend modes
- [ ] Create selection tools (marquee, lasso)
- [ ] Implement cut/copy/paste
- [ ] Add magic wand selection

### Sprint 6: Polish & Export (Week 6-7)
- [ ] Implement project save/load
- [ ] Create export dialog with options
- [ ] Add keyboard shortcuts
- [ ] Build context menus
- [ ] Performance optimization
- [ ] Mobile/touch support (stretch)
- [ ] Testing and bug fixes

---

## Technical Considerations

### Performance
- Use OffscreenCanvas for layer compositing in web workers
- Implement dirty rectangle tracking (only redraw changed regions)
- Lazy load layer image data
- Debounce rapid tool operations
- Use requestAnimationFrame for smooth rendering

### Memory Management
- Limit undo history depth (e.g., 50 states)
- Compress layer data in IndexedDB
- Unload non-visible layer data
- Implement virtual scrolling for large galleries

### Browser Compatibility
- Target: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- Use PointerEvents for unified mouse/touch/pen input
- Feature detect for advanced Canvas2D features
- Provide fallbacks for older browsers

### Mobile Considerations
- Touch-friendly toolbar (larger targets)
- Pinch-to-zoom gesture support
- Pressure sensitivity for stylus
- Responsive layout adjustments

---

## File Structure (Final)

```
src/
├── components/
│   ├── canvas/
│   │   ├── CanvasWorkspace.tsx
│   │   ├── LayerCanvas.tsx
│   │   ├── LayerStack.tsx
│   │   ├── LayerPanel.tsx
│   │   ├── CanvasControls.tsx
│   │   ├── TransformControls.tsx
│   │   └── PixelGridEditor.tsx
│   ├── tools/
│   │   ├── Toolbar.tsx
│   │   ├── ToolSettings.tsx
│   │   ├── ColorPicker.tsx
│   │   ├── BrushPreview.tsx
│   │   └── ColorPalette.tsx
│   ├── pixelart/
│   │   ├── PixelateDialog.tsx
│   │   ├── PaletteEditor.tsx
│   │   ├── PixelPreview.tsx
│   │   └── PixelArtExport.tsx
│   ├── ai/
│   │   ├── AIEditPanel.tsx
│   │   ├── MaskPreview.tsx
│   │   ├── StyleStrengthSlider.tsx
│   │   └── PromptSuggestions.tsx
│   ├── export/
│   │   └── ExportDialog.tsx
│   ├── layout/
│   │   ├── MenuBar.tsx
│   │   ├── StatusBar.tsx
│   │   └── RightPanel.tsx
│   └── ui/ (existing shadcn components)
├── hooks/
│   ├── useCanvasState.ts
│   ├── useToolState.ts
│   ├── useLayerHistory.ts
│   ├── useKeyboardShortcuts.ts
│   ├── useImageStorage.ts (existing)
│   ├── useImageGeneration.ts (enhanced)
│   └── useReferenceImages.ts (existing)
├── tools/
│   ├── BaseTool.ts
│   ├── BrushTool.ts
│   ├── EraserTool.ts
│   ├── PencilTool.ts
│   ├── FillTool.ts
│   ├── SelectionTool.ts
│   ├── MoveTool.ts
│   ├── EyedropperTool.ts
│   ├── ShapeTool.ts
│   └── index.ts
├── services/
│   ├── storage.service.ts (enhanced)
│   ├── openai.service.ts (enhanced)
│   ├── image.service.ts (existing)
│   ├── pixelart.service.ts (new)
│   ├── mask.service.ts (new)
│   └── project.service.ts (new)
├── types/
│   ├── canvas.types.ts (new)
│   ├── tools.types.ts (new)
│   ├── project.types.ts (new)
│   ├── storage.types.ts (enhanced)
│   └── openai.types.ts (existing)
├── context/
│   ├── AppContext.tsx (enhanced)
│   ├── CanvasContext.tsx (new)
│   └── ToolContext.tsx (new)
└── lib/
    └── utils.ts (existing)
```

---

## Success Metrics

1. **Usability**: User can complete draw → AI → edit → AI cycle in under 2 minutes
2. **Performance**: Canvas renders at 60fps with 10+ layers
3. **Style Consistency**: AI outputs maintain reference style with edited input
4. **Pixel Art Quality**: Converted pixel art is clean with limited palette
5. **Reliability**: No data loss, projects save/load correctly

---

## Open Questions

1. **Pixel art resolution**: What's the ideal default? 64x64? 128x128?
2. **Color palette size**: Default to 16 colors? 32? User configurable?
3. **AI mask behavior**: Auto-detect changes or require manual selection?
4. **Layer limit**: Should we cap layers for performance? (Suggest 20)
5. **Project file format**: Custom JSON or industry standard (ORA)?

---

## Next Steps

1. Review and approve this plan
2. Prioritize features for MVP vs. future releases
3. Set up branch structure for incremental development
4. Begin Sprint 1: Canvas Foundation

---

*Plan created: January 2026*
*Target completion: MVP in 6-7 weeks*
