/**
 * Main App Component
 *
 * AI Illustration Sandbox using OpenAI GPT Image 1.5
 * New canvas-based layout with floating prompt bar
 */

import { useState } from "react";
import { AppProvider } from "@/context/AppContext";
import { FloatingPromptBar } from "@/components/FloatingPromptBar";
import { ReferencesModal } from "@/components/ReferencesModal";
import { ImageCanvas } from "@/components/ImageCanvas";
import { Toaster } from "sonner";

function AppContent() {
  const [referencesOpen, setReferencesOpen] = useState(false);

  return (
    <div className="h-screen w-screen bg-[#5a5a5a] relative overflow-hidden">
      {/* Main Canvas Area */}
      <ImageCanvas />

      {/* Floating Prompt Bar */}
      <FloatingPromptBar onOpenReferences={() => setReferencesOpen(true)} />

      {/* References Modal */}
      <ReferencesModal
        open={referencesOpen}
        onOpenChange={setReferencesOpen}
      />

      {/* Toast notifications */}
      <Toaster position="top-center" />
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
