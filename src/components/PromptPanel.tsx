/**
 * PromptPanel Component
 *
 * Input panel for generation settings and prompt
 */

import { useState } from "react";
import { Wand2, DollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useApp } from "@/context/AppContext";
import type { ImageSize } from "@/types/openai.types";
import { toast } from "sonner";

export function PromptPanel() {
  const {
    selectedReference,
    generating,
    generateImages,
    estimateCost,
    validateApiKey,
  } = useApp();

  const [prompt, setPrompt] = useState("");
  const [size, setSize] = useState<ImageSize>("512x512");
  const [count, setCount] = useState(1);

  const cost = estimateCost(size, count);
  const canGenerate = selectedReference && prompt.trim().length > 0 && !generating;

  const handleGenerate = async () => {
    if (!selectedReference) {
      toast.error("Please select a reference image first");
      return;
    }

    if (!prompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }

    // Validate API key
    const apiKeyCheck = validateApiKey();
    if (!apiKeyCheck.valid) {
      toast.error("Invalid API Key", {
        description: apiKeyCheck.error || "Please check your .env file",
      });
      return;
    }

    try {
      await generateImages({
        referenceImage: selectedReference,
        prompt: prompt.trim(),
        size,
        count,
      });
    } catch (error) {
      // Error is already handled by the hook with toast
      console.error("Generation failed:", error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wand2 className="h-5 w-5" />
          Generation Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Prompt */}
        <div className="space-y-2">
          <Label htmlFor="prompt">
            Prompt
            <span className="ml-1 text-xs text-muted-foreground">
              ({prompt.length} characters)
            </span>
          </Label>
          <Textarea
            id="prompt"
            placeholder="Describe the style or changes you want to apply to the reference image..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
            disabled={generating}
            className="resize-none"
          />
        </div>

        {/* Size selector */}
        <div className="space-y-2">
          <Label htmlFor="size">Image Size</Label>
          <Select
            value={size}
            onValueChange={(value) => setSize(value as ImageSize)}
            disabled={generating}
          >
            <SelectTrigger id="size">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="256x256">256 × 256</SelectItem>
              <SelectItem value="512x512">512 × 512 (Recommended)</SelectItem>
              <SelectItem value="1024x1024">1024 × 1024</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Count input */}
        <div className="space-y-2">
          <Label htmlFor="count">Number of Images</Label>
          <Input
            id="count"
            type="number"
            min={1}
            max={10}
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(10, parseInt(e.target.value) || 1)))}
            disabled={generating}
          />
          <p className="text-xs text-muted-foreground">
            Generate 1-10 images per request
          </p>
        </div>

        {/* Cost estimate */}
        <div className="flex items-center gap-2 rounded-lg bg-muted p-3 text-sm">
          <DollarSign className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">Estimated cost:</span>
          <span className="font-medium">~${cost.toFixed(3)}</span>
        </div>

        {/* Generate button */}
        <Button
          className="w-full"
          size="lg"
          onClick={handleGenerate}
          disabled={!canGenerate}
        >
          {generating ? (
            <>
              <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Generating...
            </>
          ) : (
            <>
              <Wand2 className="mr-2 h-4 w-4" />
              Generate Images
            </>
          )}
        </Button>

        {/* Validation messages */}
        {!selectedReference && (
          <p className="text-xs text-destructive text-center">
            ⚠️ Please select a reference image
          </p>
        )}
        {selectedReference && !prompt.trim() && (
          <p className="text-xs text-destructive text-center">
            ⚠️ Please enter a prompt
          </p>
        )}
      </CardContent>
    </Card>
  );
}
