# AI Illustration Sandbox

A React + TypeScript application for generating AI illustrations using OpenAI's GPT Image 1.5 model with the Image Edit endpoint. Upload reference images, generate AI variations, and store results locally in IndexedDB.

## Features

- 🎨 Upload custom reference images or use bundled presets
- 🤖 Generate AI illustrations using OpenAI's GPT Image 1.5 (Image Edit endpoint)
- 💾 Persist all images and metadata in browser IndexedDB
- 📦 Download generated images individually
- 🎯 Support for multiple image sizes (256x256, 512x512, 1024x1024)
- ⚡ Built with React 18, TypeScript, and Vite for fast development

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + shadcn/ui components
- **AI**: OpenAI API (GPT Image 1.5)
- **Storage**: IndexedDB via Dexie
- **UI Components**: shadcn/ui, Lucide React icons
- **Notifications**: Sonner toast library

## Prerequisites

- Node.js 18+ and npm
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

## Setup

1. **Clone and install dependencies**:
   ```bash
   npm install
   ```

2. **Configure OpenAI API Key**:
   ```bash
   cp .env.example .env
   # Edit .env and add your OpenAI API key:
   # VITE_OPENAI_API_KEY=sk-your-key-here
   ```

3. **Run development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   npm run preview
   ```

## Project Structure

```
chinmaya-ai-art/
├── public/presets/          # Bundled reference images
├── src/
│   ├── components/
│   │   ├── ui/              # shadcn/ui components
│   │   ├── ReferenceGallery.tsx
│   │   ├── PromptPanel.tsx
│   │   └── GenerationPanel.tsx
│   ├── services/
│   │   ├── image.service.ts      # Image validation & conversion
│   │   ├── openai.service.ts     # OpenAI API integration
│   │   └── storage.service.ts    # IndexedDB operations
│   ├── hooks/                # Custom React hooks
│   ├── types/                # TypeScript type definitions
│   ├── context/              # React Context for state
│   └── lib/                  # Utility functions
├── plan.md                   # Implementation plan
├── todo.md                   # Implementation checklist
└── CHANGELOG.md              # Detailed change log
```

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm test` - Run Playwright tests

### Important Constraints

- **Image Requirements**: OpenAI Image Edit endpoint requires:
  - PNG format
  - Square aspect ratio (1:1)
  - Maximum 4MB file size
- **API Key Security**: Frontend API keys are visible in browser - only use for personal projects
- Set spending limits on your OpenAI API key

## Project Documentation

- **[plan.md](./plan.md)** - Complete implementation plan with architecture details
- **[todo.md](./todo.md)** - Detailed implementation checklist with progress tracking
- **[CHANGELOG.md](./CHANGELOG.md)** - All changes with verification status
- **[PROJECT_RULES.md](./PROJECT_RULES.md)** - Workflow guidelines for contributors

## Working with Claude Code

This project includes automated progress tracking for Claude Code sessions:

- **`.claude/instructions.md`** - Automatically loaded project context
- **Workflow**: All changes are tracked in CHANGELOG.md → todo.md → plan.md
- See `PROJECT_RULES.md` for detailed conventions

## Current Status

🎉 **Phase 1 MVP COMPLETE!** The application is fully functional and ready to use.

**Phase**: Phase 1 (Core Functionality) - ✅ COMPLETE
**Progress**: 100% of Phase 1 complete

**What's Working:**
- ✅ Upload or use preset reference images
- ✅ Generate AI illustrations with custom prompts
- ✅ Persistent storage in IndexedDB
- ✅ Download and manage generated images
- ✅ Responsive UI with modern design
- ✅ Cost estimation and API key validation

See [todo.md](./todo.md) for detailed progress and [CHANGELOG.md](./CHANGELOG.md) for all changes.

## Security Notes

⚠️ **Important**: This application uses OpenAI API keys in the frontend, which means they are exposed in the browser. This is **only suitable for personal use**. For production applications:

- Use a backend proxy to hide API keys
- Implement proper authentication
- Set spending limits on your OpenAI account

## License

Private project - All rights reserved

## Contributing

This is a personal learning project. See `PROJECT_RULES.md` for workflow conventions if contributing.
