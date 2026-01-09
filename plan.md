# AI Illustration Sandbox Implementation Plan

## Current Implementation Status
**Last Updated:** 2026-01-09 00:45

### ✅ Completed
- **Project Initialization:** Vite + React 18 + TypeScript setup complete
- **Dependencies Installed:**
  - Core: `openai` (v6.15.0), `dexie` (v4.2.1), `dexie-react-hooks` (v4.2.0)
  - UI: `lucide-react`, `sonner`, `react-dropzone`, `date-fns`
  - Styling: `tailwindcss`, `shadcn/ui` components (button, card, input, textarea, select, dialog, tabs)
- **Configuration:**
  - Tailwind CSS configured with PostCSS and Autoprefixer
  - shadcn/ui initialized with New York style and Neutral base color
  - TypeScript config with path aliases (@/components, @/lib, etc.)
  - ESLint configured for TypeScript + React
  - Playwright installed for E2E testing
- **Environment:**
  - `.env` file created (contains API key)
  - `.env.example` template created
  - `.gitignore` updated to exclude `.env`
- **Preset Images:**
  - `public/presets/` ✅ Created with 5 PNG images (512x512, all under 100KB)
  - `public/presets/manifest.json` ✅ Metadata for preset images
- **Project Tracking & Automation:**
  - `.claude/instructions.md` ✅ Auto-loaded project context for all new chat sessions
  - `PROJECT_RULES.md` ✅ Documentation for progress tracking workflow
  - `CHANGELOG.md` ✅ Detailed change log with verification status
- **Folder Structure:**
  - `src/components/ui/` ✅ (shadcn components)
  - `src/lib/` ✅ (utils.ts)
  - `public/presets/` ✅ (5 preset images + manifest)
  - `src/services/` ✅ Created
  - `src/hooks/` ✅ Created
  - `src/types/` ✅ Created
  - `src/context/` ✅ Created
- **Type Definitions:**
  - `src/types/openai.types.ts` ✅ (ImageSize, EditImageParams, GeneratedImage, OpenAIError)
  - `src/types/storage.types.ts` ✅ (ImageType, StoredImage, GenerationSettings, ImageDatabase)
  - `src/types/app.types.ts` ✅ (ValidationResult, PresetManifest, PresetImage, Toast, ToastType)
- **Services Layer:**
  - `src/services/image.service.ts` ✅ (Validation, conversion, thumbnails, download utilities)
  - `src/services/openai.service.ts` ✅ (GPT Image 1.5 API integration with error handling)
  - `src/services/storage.service.ts` ✅ (IndexedDB operations via Dexie with storage monitoring)
- **Custom Hooks:**
  - `src/hooks/useImageStorage.ts` ✅ (Storage operations with React state management)
  - `src/hooks/useReferenceImages.ts` ✅ (Reference uploads, presets, selection state)
  - `src/hooks/useImageGeneration.ts` ✅ (AI generation workflow with OpenAI integration)
- **State Management:**
  - `src/context/AppContext.tsx` ✅ (Global state combining all hooks)
- **Utility Components:**
  - `src/components/ImageCard.tsx` ✅ (Image thumbnail card with actions)
  - `src/components/ImageUploader.tsx` ✅ (Drag-and-drop file uploader)
  - `src/components/ImagePreview.tsx` ✅ (Full-size image preview modal)
- **Main Components:**
  - `src/components/ReferenceGallery.tsx` ✅ (Reference images display and management)
  - `src/components/PromptPanel.tsx` ✅ (Generation settings and prompt input)
  - `src/components/GenerationPanel.tsx` ✅ (Generated images gallery)
- **App Integration:**
  - `src/App.tsx` ✅ (Complete app layout with all components)
  - `src/main.tsx` ✅ (Entry point with Toaster)
  - Responsive 2-column layout ✅
  - Toast notifications ✅
  - Loading states ✅
  - Empty states ✅
  - Error handling ✅

### 🎉 Phase 1 Complete - MVP READY!

**What's Working:**
- ✅ Full end-to-end image generation workflow
- ✅ Reference image management (upload, presets, selection)
- ✅ AI generation with OpenAI GPT Image 1.5
- ✅ IndexedDB storage with persistence
- ✅ Download and delete functionality
- ✅ Responsive UI with Tailwind CSS
- ✅ Toast notifications for all actions
- ✅ Cost estimation
- ✅ Loading and empty states

### 🚧 Next Steps (Phase 2 & 3 - Optional Enhancements)
**Testing & Polish:**
1. User testing and bug fixes
2. Performance optimization
3. Enhanced error handling
4. Accessibility improvements

**Optional Features:**
5. Mask editor for targeted edits
6. Batch generation queue
7. Prompt templates library
8. Dark mode toggle
9. Export all images as ZIP
10. Storage usage dashboard

---

## Overview
Build a React + Vite + TypeScript application for generating AI images using OpenAI's GPT Image 1.5 model with the Image Edit endpoint. The app provides a creative workflow with prompt input, reference image management (preset + user uploads), and organized output storage in IndexedDB.

## Tech Stack
- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS + shadcn/ui components
- **API**: OpenAI GPT Image 1.5 (Image Edit endpoint)
- **Storage**: IndexedDB (via Dexie) for persisting images and metadata
- **UI Components**: shadcn/ui (button, card, input, textarea, select, dialog, tabs)
- **Notifications**: Sonner toast library
- **Icons**: Lucide React

## Project Structure
```
chinmaya-ai-art/
├── public/
│   └── presets/                    # Bundled demo reference images
│       ├── preset-1.png
│       ├── preset-2.png
│       ├── preset-3.png
│       └── manifest.json           # Metadata for presets
├── src/
│   ├── components/
│   │   ├── ui/                     # shadcn/ui components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── textarea.tsx
│   │   │   ├── select.tsx
│   │   │   ├── dialog.tsx
│   │   │   └── tabs.tsx
│   │   ├── ReferenceGallery.tsx    # Reference image management
│   │   ├── ImageUploader.tsx       # File upload component
│   │   ├── PromptPanel.tsx         # Prompt input + controls
│   │   ├── GenerationPanel.tsx     # Generated images display
│   │   ├── ImageCard.tsx           # Reusable image card
│   │   ├── ImagePreview.tsx        # Modal image viewer
│   │   └── DownloadButton.tsx      # Download handler
│   ├── services/
│   │   ├── openai.service.ts       # OpenAI API integration
│   │   ├── storage.service.ts      # IndexedDB operations
│   │   └── image.service.ts        # Image processing utilities
│   ├── hooks/
│   │   ├── useImageGeneration.ts   # Generation logic hook
│   │   ├── useReferenceImages.ts   # Reference image management
│   │   └── useImageStorage.ts      # IndexedDB persistence
│   ├── types/
│   │   ├── openai.types.ts         # OpenAI API types
│   │   ├── storage.types.ts        # Storage interfaces
│   │   └── app.types.ts            # App-wide types
│   ├── lib/
│   │   └── utils.ts                # shadcn utils (cn helper)
│   ├── context/
│   │   └── AppContext.tsx          # Global state management
│   ├── App.tsx                      # Main component
│   ├── main.tsx                     # Entry point
│   └── index.css                    # Tailwind imports
├── .env                             # VITE_OPENAI_API_KEY
├── .env.example                     # Template for API key
├── .gitignore                       # Exclude .env
├── components.json                  # shadcn config
├── tailwind.config.js               # Tailwind config
├── postcss.config.js                # PostCSS config
├── tsconfig.json                    # TypeScript config
├── vite.config.ts                   # Vite config
└── package.json
```

## UI Layout
```
┌─────────────────────────────────────────────────────────┐
│  AI Illustration Sandbox                                │
├─────────────────────────────────────────────────────────┤
│  Left Panel                │  Right Panel               │
│  ┌──────────────────────┐  │  ┌──────────────────────┐ │
│  │ Generation Settings  │  │  │ Generated Images     │ │
│  │ - Prompt Input       │  │  │                      │ │
│  │ - Size Selector      │  │  │ [Latest Generation]  │ │
│  │ - Count Input        │  │  │ [Download] Button    │ │
│  │ [Generate Button]    │  │  │                      │ │
│  └──────────────────────┘  │  │ History Grid:        │ │
│                             │  │ [img] [img] [img]    │ │
│  ┌──────────────────────┐  │  │ [img] [img] [img]    │ │
│  │ Reference Images     │  │  └──────────────────────┘ │
│  │ [Upload Button]      │  │                           │
│  │                      │  │                           │
│  │ Grid of references:  │  │                           │
│  │ [img] [img] [img]    │  │                           │
│  │ [img] [img] [img]    │  │                           │
│  │ (click to select)    │  │                           │
│  └──────────────────────┘  │                           │
└─────────────────────────────────────────────────────────┘
```

## Core Services

### openai.service.ts
OpenAI API integration using the Image Edit endpoint:
- `editImage(params)` - Generate images based on reference image + prompt
  - Accepts: base image (File), prompt (string), optional mask, size, count
  - Uses `gpt-image-1.5` model
  - Returns base64-encoded images (`response_format: 'b64_json'`)
- `validateApiKey()` - Validate API key format
- Error handling: rate limits, invalid images, content policy, network errors
- Uses `dangerouslyAllowBrowser: true` for frontend usage

**Key Requirements:**
- Input images must be PNG format
- Must be square (1:1 aspect ratio)
- Max 4MB file size
- Uses Image Edit endpoint (not Generations endpoint)

### image.service.ts
Browser-compatible image processing:
- `toBase64(file)` - Convert File/Blob to base64 data URL
- `base64ToFile(base64, filename)` - Convert base64 to File object
- `validateImage(file)` - Validate image constraints (PNG, square, <4MB)
- `ensureSquare(file, size)` - Resize/crop to square aspect ratio using canvas
- `createThumbnail(file, maxSize)` - Generate thumbnail for display
- `downloadBlob(blob, filename)` - Trigger browser download

### storage.service.ts
IndexedDB operations via Dexie:
```typescript
interface StoredImage {
  id: string;                    // UUID
  type: 'reference' | 'generated' | 'preset';
  name: string;                  // Display name
  base64: string;                // Image data (without data URL prefix)
  thumbnail?: string;            // Smaller version for gallery
  prompt?: string;               // Generation prompt (if generated)
  settings?: GenerationSettings; // Model settings used
  timestamp: number;             // Creation timestamp
  fileSize: number;              // Bytes
  dimensions: { width: number; height: number };
}

interface GenerationSettings {
  baseImageId: string;           // Reference to base image used
  size: '256x256' | '512x512' | '1024x1024';
  n: number;                     // Number of images generated
}
```

Functions:
- `saveImage(image)` - Save to IndexedDB
- `getImages(type?)` - Get images by type, sorted by timestamp
- `deleteImage(id)` - Delete single image
- `getImageById(id)` - Get specific image
- `clearAll(type?)` - Clear all or by type

## Type Definitions

### openai.types.ts
```typescript
export type ImageSize = '256x256' | '512x512' | '1024x1024';

export interface EditImageParams {
  image: File;              // Base reference image
  prompt: string;           // Edit instruction
  mask?: File;              // Optional mask
  n?: number;               // Number of variations (1-10)
  size?: ImageSize;
}

export interface GeneratedImage {
  id: string;
  base64: string;
  prompt: string;
  timestamp: number;
  index: number;
}
```

### storage.types.ts
```typescript
export type ImageType = 'reference' | 'generated' | 'preset';

export interface StoredImage {
  id: string;
  type: ImageType;
  name: string;
  base64: string;
  thumbnail?: string;
  prompt?: string;
  settings?: GenerationSettings;
  timestamp: number;
  fileSize: number;
  dimensions: { width: number; height: number };
}

export interface GenerationSettings {
  baseImageId: string;
  size: ImageSize;
  n: number;
}
```

### app.types.ts
```typescript
export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export interface PresetManifest {
  images: Array<{
    filename: string;
    name: string;
    description: string;
  }>;
}
```

## Model Configuration

### GPT Image 1.5
- **Endpoint**: `openai.images.edit()`
- **Sizes**: 256x256, 512x512, 1024x1024 (all square)
- **Count**: Can generate 1-10 images per request (via `n` parameter)
- **Response format**: `b64_json` (base64-encoded)
- **Input requirements**: PNG, square, <4MB
- **Cost**: Based on image output tokens (varies by size)

## Reference Image Strategy

### Preset Images
- Located in `public/presets/` folder
- 3-5 demo PNG images (1024x1024, square)
- `manifest.json` describes each preset
- Loaded on app startup and stored in IndexedDB as type 'preset'

### User Uploads
- File picker for manual upload
- Auto-validation and conversion to PNG
- Auto-crop/resize to square if needed
- Stored in IndexedDB as type 'reference'

### Selection Flow
- User selects ONE reference image from gallery (preset or uploaded)
- Selected image is highlighted with border/checkmark
- Selected image is passed to OpenAI edit endpoint as base
- Prompt describes the desired edits/modifications

## File Handling Strategy

### Reference Images
- User uploads via browser file input (`<input type="file">`)
- Validate: PNG, square, <4MB
- Auto-convert: JPEG → PNG, non-square → square
- Store in IndexedDB as base64 (without data URL prefix)
- Display from IndexedDB in gallery

### Generated Outputs
- Receive as base64 from OpenAI API
- Save in IndexedDB for history/display
- Manual download via button click → browser's download folder
- Filename format: `ai-illustration_YYYY-MM-DD_prompt-slug.png`

### Preset Images
- Bundled in `public/presets/` folder
- Fetched on app mount via `fetch('/presets/manifest.json')`
- Stored in IndexedDB same as user references (type 'preset')
- Can be deleted by user (optional feature)

## State Management

### AppContext (Context API)
Global state managed via React Context:
```typescript
interface AppState {
  referenceImages: StoredImage[];      // All references (preset + uploaded)
  generatedImages: StoredImage[];      // All generated images
  selectedReference: StoredImage | null; // Currently selected for generation
  isGenerating: boolean;               // Loading state
  apiKey: string | null;               // OpenAI API key
}

interface AppActions {
  addReference: (file: File) => Promise<void>;
  removeReference: (id: string) => Promise<void>;
  selectReference: (id: string) => void;
  generateImage: (prompt: string, settings: GenerationSettings) => Promise<void>;
  downloadImage: (id: string) => void;
  loadPresets: () => Promise<void>;
}
```

## Error Handling

### API Errors
- **No API key** → Show setup instructions
- **Invalid API key (401)** → Clear error message with link to OpenAI
- **Rate limit exceeded (429)** → Show retry message
- **Invalid image format (400)** → Validation error details
- **Content policy violation** → Display OpenAI's error message
- **Network errors** → Retry option
- **Server errors (500)** → Generic error with retry

### Toast Notifications (Sonner)
```typescript
// Success
toast.success('Image generated!', {
  description: 'Added to gallery',
  action: { label: 'View', onClick: () => scrollToGenerated() }
});

// Error with retry
toast.error('Generation failed', {
  description: error.message,
  action: error.retryable ? { label: 'Retry', onClick: handleRetry } : undefined
});

// Loading toast
const loadingToast = toast.loading('Generating images...', {
  description: 'This may take 10-30 seconds'
});

// Update loading toast
toast.success('Complete!', { id: loadingToast });
```

## Security Notes

- **API key stored in .env** (`VITE_OPENAI_API_KEY`)
- **WARNING**: Frontend API keys are exposed in browser
- Only suitable for personal use, NOT production
- Recommend setting spending limits on OpenAI API key
- Never commit .env to git
- Show security warning in UI about API key exposure
- Use `dangerouslyAllowBrowser: true` in OpenAI client config

## Dependencies

```json
{
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "openai": "^4.67.3",
    "dexie": "^4.0.10",
    "lucide-react": "latest",
    "sonner": "latest"
  },
  "devDependencies": {
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.3",
    "typescript": "^5.6.2",
    "vite": "^5.4.11",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0"
  }
}
```

Note: shadcn/ui components are installed via CLI (`npx shadcn-ui@latest add <component>`) and become local files in `src/components/ui/`.

## Implementation Order

### Phase 1: Core Functionality (MVP) ✅ 20% Complete
1. **Project Setup** ✅ DONE
   - ✅ Vite project initialization
   - ✅ Install dependencies
   - ✅ Configure Tailwind CSS
   - ✅ Setup shadcn/ui
   - ⏳ Create folder structure (partial)
   - ✅ Environment variables

2. **Services Layer** ⏳ NEXT
   - ⬜ Implement type definitions
   - ⬜ Build image.service.ts (validation, conversion, square enforcement)
   - ⬜ Build openai.service.ts (API integration, error handling)
   - ⬜ Build storage.service.ts (IndexedDB schema, CRUD operations)

3. **State Management** ⏳ NEXT
   - ⬜ Create AppContext with state and actions
   - ⬜ Implement custom hooks (useImageGeneration, useReferenceImages, useImageStorage)

### Phase 2: UI Development ⬜ Not Started
4. **UI Components**
   - ✅ Install shadcn/ui components (button, card, input, textarea, select, dialog)
   - ⬜ Build ImageCard component
   - ⬜ Build ImageUploader component
   - ⬜ Build ReferenceGallery component
   - ⬜ Build PromptPanel component
   - ⬜ Build GenerationPanel component
   - ⬜ Build ImagePreview modal
   - ⬜ Build DownloadButton component

5. **Integration**
   - ⬜ Wire up AppContext provider
   - ⬜ Connect components to state
   - ⬜ Implement preset image loading
   - ⬜ Test end-to-end flow
   - ⬜ Add toast notifications

### Phase 3: Polish & Testing ⬜ Not Started
6. **Polish & Testing**
   - ⬜ Loading states and spinners
   - ⬜ Empty states (no references, no generations)
   - ⬜ Responsive design (mobile/tablet)
   - ⬜ Error handling refinement
   - ⬜ Download functionality
   - ⬜ Browser storage monitoring

## Key Technical Challenges & Solutions

### Challenge 1: Edit Endpoint Requires Square PNG
**Solution**: Auto-convert and crop all uploads using canvas API
```typescript
async function ensureSquare(file: File, targetSize: number): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = targetSize;
  const ctx = canvas.getContext('2d')!;
  const img = await loadImage(file);
  const size = Math.min(img.width, img.height);
  const x = (img.width - size) / 2;
  const y = (img.height - size) / 2;
  ctx.drawImage(img, x, y, size, size, 0, 0, targetSize, targetSize);
  return canvasToFile(canvas, 'image/png');
}
```

### Challenge 2: Single Base Image Per Request
**Solution**: User selects ONE reference as base; others shown as inspiration only
- Gallery shows all references
- User clicks to select (visual indicator)
- Only selected image passed to API

### Challenge 3: Base64 Storage Optimization
**Solution**: Strip data URL prefix before storing, restore on retrieval
```typescript
// Store without prefix to save space
function stripDataPrefix(base64: string): string {
  return base64.replace(/^data:image\/\w+;base64,/, '');
}

// Restore when displaying
function restoreDataPrefix(base64: string): string {
  if (base64.startsWith('data:')) return base64;
  return `data:image/png;base64,${base64}`;
}
```

### Challenge 4: Browser Storage Limits
**Solution**: Monitor IndexedDB usage and warn user
```typescript
async function getStorageEstimate() {
  const { usage, quota } = await navigator.storage.estimate();
  const percentage = ((usage || 0) / (quota || 1)) * 100;
  if (percentage > 80) {
    toast.warning('Storage almost full. Delete old images.');
  }
}
```

## Future Enhancements
- Mask editor (canvas-based drawing for targeted edits)
- Batch generation queue
- Prompt templates/favorites
- Cost tracking and usage monitoring
- Dark mode
- Export all as ZIP
- Image editing tools (crop, rotate, filters)
- Multi-reference compositing (merge multiple references into one base image)
- Backend proxy (hide API key)
- Cloud storage integration (S3, Cloudflare R2)

## Critical Files to Implement First

1. **src/services/image.service.ts** - Core image processing (validation, conversion, square enforcement)
2. **src/services/openai.service.ts** - OpenAI API integration with edit endpoint
3. **src/services/storage.service.ts** - IndexedDB schema and operations
4. **src/context/AppContext.tsx** - Global state management
5. **src/components/ReferenceGallery.tsx** - Primary user interaction point

## Success Criteria

- ✓ User can upload reference images (auto-validated and converted)
- ✓ User can select preset reference images
- ✓ User can select one reference as base for generation
- ✓ User can enter prompt and generate edited images
- ✓ Generated images display in gallery
- ✓ User can download generated images
- ✓ All images persist across page refreshes (IndexedDB)
- ✓ Error handling with user-friendly messages
- ✓ Responsive UI works on desktop and mobile
- ✓ Toast notifications for all user actions
