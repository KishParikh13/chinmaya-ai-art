/**
 * useImageGeneration Hook
 *
 * Manages AI image generation workflow with OpenAI
 */

import { useState, useCallback } from "react";
import type { StoredImage } from "@/types/storage.types";
import type { ImageSize } from "@/types/openai.types";
import * as openaiService from "@/services/openai.service";
import * as imageService from "@/services/image.service";
import { toast } from "sonner";

interface GenerationParams {
  /** Reference image to use */
  referenceImage: StoredImage;

  /** Text prompt */
  prompt: string;

  /** Image size */
  size: ImageSize;

  /** Number of images to generate */
  count: number;

  /** Optional mask image */
  mask?: File;
}

interface UseImageGenerationReturn {
  /** Loading/generating state */
  generating: boolean;

  /** Error state */
  error: string | null;

  /** Last generation settings */
  lastSettings: GenerationParams | null;

  /** Generate images */
  generateImages: (params: GenerationParams) => Promise<void>;

  /** Validate API key */
  validateApiKey: () => { valid: boolean; error?: string };

  /** Estimate cost */
  estimateCost: (size: ImageSize, count: number) => number;
}

/**
 * Custom hook for managing image generation
 */
export function useImageGeneration(
  saveImage: (image: Omit<StoredImage, "id">) => Promise<string>
): UseImageGenerationReturn {
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSettings, setLastSettings] = useState<GenerationParams | null>(null);

  /**
   * Validate API key
   */
  const validateApiKey = useCallback(() => {
    return openaiService.validateApiKey();
  }, []);

  /**
   * Estimate generation cost
   */
  const estimateCost = useCallback((size: ImageSize, count: number) => {
    return openaiService.estimateCost(size, count);
  }, []);

  /**
   * Generate images using OpenAI API
   */
  const generateImages = useCallback(
    async (params: GenerationParams) => {
      try {
        setGenerating(true);
        setError(null);
        setLastSettings(params);

        // Validate inputs
        if (!params.referenceImage) {
          throw new Error("No reference image selected");
        }

        if (!params.prompt || params.prompt.trim().length === 0) {
          throw new Error("Prompt cannot be empty");
        }

        // Validate API key
        const apiKeyValidation = validateApiKey();
        if (!apiKeyValidation.valid) {
          throw new Error(apiKeyValidation.error || "Invalid API key");
        }

        // Show loading toast
        const toastId = toast.loading(
          `Generating ${params.count} image(s)... This may take a moment.`
        );

        // Convert reference image to File for API
        const referenceBase64 = imageService.restoreDataPrefix(
          params.referenceImage.data,
          params.referenceImage.mimeType
        );
        const referenceFile = await imageService.base64ToFile(
          referenceBase64,
          params.referenceImage.filename,
          params.referenceImage.mimeType
        );

        // Call OpenAI API
        const generatedImages = await openaiService.editImage({
          image: referenceFile,
          prompt: params.prompt,
          mask: params.mask,
          n: params.count,
          size: params.size,
        });

        // Save generated images to storage
        let savedCount = 0;
        for (const generatedImage of generatedImages) {
          if (!generatedImage.b64_json) {
            console.error("Generated image missing b64_json data");
            continue;
          }

          try {
            // Generate filename
            const filename = imageService.generateFilename(
              params.prompt,
              generatedImage.created
            );

            // Create thumbnail
            const fullBase64 = imageService.restoreDataPrefix(
              generatedImage.b64_json
            );
            const file = await imageService.base64ToFile(
              fullBase64,
              filename,
              "image/png"
            );
            const thumbnail = await imageService.createThumbnail(file);
            const thumbnailWithoutPrefix = imageService.stripDataPrefix(thumbnail);

            // Get dimensions (should be equal to size parameter)
            const [width, height] = params.size.split("x").map(Number);

            // Save to storage
            await saveImage({
              type: "generated",
              data: generatedImage.b64_json, // Already without prefix from OpenAI
              thumbnail: thumbnailWithoutPrefix,
              filename,
              mimeType: "image/png",
              size: file.size,
              dimensions: { width, height },
              timestamp: Date.now(),
              generationSettings: {
                prompt: params.prompt,
                size: params.size,
                count: params.count,
                referenceImageId: params.referenceImage.id!,
                model: "gpt-image-1.5",
                timestamp: Date.now(),
              },
              notes: generatedImage.revised_prompt,
            });

            savedCount++;
          } catch (err) {
            console.error("Failed to save generated image:", err);
          }
        }

        // Dismiss loading toast and show success
        toast.dismiss(toastId);
        toast.success(
          `Successfully generated ${savedCount} image(s)!`,
          {
            description: `Cost: ~$${estimateCost(params.size, params.count).toFixed(3)}`,
          }
        );
      } catch (err) {
        console.error("Failed to generate images:", err);
        const errorMessage =
          err instanceof Error ? err.message : "Failed to generate images";
        setError(errorMessage);
        toast.error("Generation failed", {
          description: errorMessage,
        });
        throw err;
      } finally {
        setGenerating(false);
      }
    },
    [saveImage, validateApiKey, estimateCost]
  );

  return {
    generating,
    error,
    lastSettings,
    generateImages,
    validateApiKey,
    estimateCost,
  };
}
