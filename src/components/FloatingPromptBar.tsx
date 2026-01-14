/**
 * FloatingPromptBar Component
 *
 * Floating input bar at the bottom of the screen for prompt entry
 */

import { useState } from "react";
import { Upload, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";

interface FloatingPromptBarProps {
  onOpenReferences: () => void;
}

export function FloatingPromptBar({ onOpenReferences }: FloatingPromptBarProps) {
  const {
    compositeImage,
    compositeLoading,
    referenceImages,
    generating,
    generateImages,
    validateApiKey,
  } = useApp();

  const [prompt, setPrompt] = useState("");

  // Count preset images
  const presetCount = referenceImages.filter((img) =>
    img.filename.startsWith("preset-")
  ).length;

  const canGenerate =
    compositeImage && prompt.trim().length > 0 && !generating && !compositeLoading;

  const handleGenerate = async () => {
    if (!compositeImage) {
      toast.error("Style reference not ready. Please wait for presets to load.");
      return;
    }

    if (!prompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }

    const apiKeyCheck = validateApiKey();
    if (!apiKeyCheck.valid) {
      toast.error("Invalid API Key", {
        description: apiKeyCheck.error || "Please check your .env file",
      });
      return;
    }

    try {
      await generateImages({
        referenceImage: compositeImage,
        prompt: prompt.trim(),
        size: "1024x1024",
        count: 1,
      });
      setPrompt(""); // Clear prompt after successful generation
    } catch (error) {
      console.error("Generation failed:", error);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && canGenerate) {
      e.preventDefault();
      handleGenerate();
    }
  };

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-3">
        {/* Text input */}
        <Textarea
          placeholder="Enter prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={generating}
          className="border-0 shadow-none resize-none focus-visible:ring-0 min-h-[40px] max-h-[120px] text-base"
          rows={1}
        />

        {/* Bottom row with icons and badge */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-2">
            {/* Upload icon - disabled */}
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-gray-400"
              disabled
            >
              <Upload className="h-5 w-5" />
            </Button>

            {/* References badge */}
            <button
              onClick={onOpenReferences}
              className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 hover:bg-gray-200 transition-colors"
            >
              {compositeLoading ? "Loading..." : `${presetCount} references`}
            </button>
          </div>

          {/* Send button */}
          <Button
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={handleGenerate}
            disabled={!canGenerate}
          >
            {generating ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
