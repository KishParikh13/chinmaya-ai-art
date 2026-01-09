# AI Illustration Sandbox - Project Instructions

## Project Overview
This is a React + TypeScript + Vite application for generating AI illustrations using OpenAI's GPT Image 1.5 model with the Image Edit endpoint. Users can upload reference images, generate AI variations, and store results in IndexedDB.

## Key Project Files
- `plan.md` - Complete implementation plan with architecture and technical details
- `todo.md` - Detailed implementation checklist with progress tracking
- `CHANGELOG.md` - All changes with verification status
- `PROJECT_RULES.md` - Detailed workflow rules (see below)

## Mandatory Workflow Rules

### 🎯 After Every Meaningful Change

You MUST update these three files in order:

1. **CHANGELOG.md** (First - capture all details)
   - Add entry with date/time and description
   - List all files created/modified/deleted
   - Include verification status:
     - `✅ Verified by User` - User confirmed it works
     - `✅ Tested` - Tests passed
     - `⏳ Pending Verification` - Not yet verified
     - `⚠️ Unverified` - Skipped verification
   - Add notes about decisions or context

2. **todo.md** (Second - mark completed items)
   - Mark completed items with `[x]`
   - Update section status (⬜ → ⏳ → ✅)
   - Update "Current Status" section at top
   - Update "Last Updated" timestamp

3. **plan.md** (Third - update overall status)
   - Update "Current Implementation Status" section
   - Move items from "Next Steps" to "Completed"
   - Update progress percentages
   - Update "Last Updated" timestamp

### ✅ What Counts as "Meaningful Change"
- Creating new files or directories
- Completing features or components
- Fixing bugs or issues
- Installing dependencies
- Configuration changes
- Completing todo sections

### ❌ Skip Updates For
- Reading files
- Searching/exploring
- Minor typo fixes
- Formatting-only changes

## Project Structure
```
src/
  ├── components/
  │   ├── ui/              # shadcn/ui components (✅ complete)
  │   ├── ReferenceGallery.tsx
  │   ├── ImageUploader.tsx
  │   ├── PromptPanel.tsx
  │   └── GenerationPanel.tsx
  ├── services/
  │   ├── image.service.ts      # Image validation, conversion
  │   ├── openai.service.ts     # OpenAI API integration
  │   └── storage.service.ts    # IndexedDB operations
  ├── hooks/
  │   ├── useImageStorage.ts
  │   ├── useReferenceImages.ts
  │   └── useImageGeneration.ts
  ├── types/
  │   ├── openai.types.ts
  │   ├── storage.types.ts
  │   └── app.types.ts
  ├── context/
  │   └── AppContext.tsx
  └── lib/
      └── utils.ts           # ✅ complete

public/presets/              # ✅ 5 PNG images + manifest.json
```

## Current Phase
**Phase 1: Core Functionality (MVP)** - ~25% complete

**Next Priority:**
1. Create remaining folders (services, hooks, types, context)
2. Implement type definitions
3. Build services layer (image, OpenAI, storage)

## Tech Stack
- **Frontend:** React 18 + TypeScript + Vite
- **Styling:** Tailwind CSS + shadcn/ui
- **AI:** OpenAI GPT Image 1.5 (Image Edit endpoint)
- **Storage:** IndexedDB via Dexie
- **Icons:** Lucide React
- **Toasts:** Sonner

## Important Constraints
- Images MUST be PNG, square (1:1), and <4MB for OpenAI
- API key is in .env (frontend only, for personal use)
- Use `dangerouslyAllowBrowser: true` for OpenAI client

## Code Style
- Use TypeScript with strict types
- Follow existing patterns in shadcn/ui components
- Keep components focused and single-purpose
- Prefer composition over inheritance
- Use custom hooks for reusable logic

## Remember
Always check `PROJECT_RULES.md` for detailed workflow instructions when in doubt!
