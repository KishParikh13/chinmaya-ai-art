/**
 * Main App Component
 *
 * AI Illustration Sandbox using OpenAI GPT Image 1.5
 */

import { Palette, AlertCircle } from "lucide-react";
import { AppProvider } from "@/context/AppContext";
import { ReferenceGallery } from "@/components/ReferenceGallery";
import { PromptPanel } from "@/components/PromptPanel";
import { GenerationPanel } from "@/components/GenerationPanel";

function AppContent() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center gap-3 px-4">
          <Palette className="h-6 w-6 text-primary" />
          <div>
            <h1 className="text-xl font-bold">AI Illustration Sandbox</h1>
            <p className="text-xs text-muted-foreground">
              OpenAI GPT Image 1.5
            </p>
          </div>
        </div>
      </header>

      {/* Security Warning Banner */}
      <div className="border-b bg-yellow-50 dark:bg-yellow-950/20">
        <div className="container mx-auto px-4 py-2">
          <div className="flex items-center gap-2 text-sm text-yellow-800 dark:text-yellow-200">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <p>
              <strong>Security Notice:</strong> API keys are stored in the browser. For personal use only. Set spending limits on your OpenAI account.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto p-4 pb-8">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left Column */}
          <div className="space-y-6">
            <PromptPanel />
            <ReferenceGallery />
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <GenerationPanel />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        <div className="container mx-auto px-4">
          <p>
            Built with React + TypeScript + Vite + Tailwind CSS
          </p>
          <p className="mt-1">
            Powered by OpenAI GPT Image 1.5 API
          </p>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
