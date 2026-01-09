/**
 * useReferenceImages Hook
 *
 * Manages reference images: presets, uploads, and selection
 */

import { useState, useCallback, useEffect } from "react";
import type { StoredImage } from "@/types/storage.types";
import type { PresetManifest } from "@/types/app.types";
import * as imageService from "@/services/image.service";
import { toast } from "sonner";

interface UseReferenceImagesReturn {
  /** All reference images (presets + uploaded) */
  referenceImages: StoredImage[];

  /** Currently selected reference image */
  selectedReference: StoredImage | null;

  /** Loading state */
  loading: boolean;

  /** Upload progress state */
  uploading: boolean;

  /** Load preset images from public folder */
  loadPresets: () => Promise<void>;

  /** Upload custom reference images */
  uploadReferences: (files: File[]) => Promise<void>;

  /** Select a reference image */
  selectReference: (image: StoredImage | null) => void;

  /** Delete a reference image */
  deleteReference: (id: string) => Promise<void>;
}

/**
 * Custom hook for managing reference images
 */
export function useReferenceImages(
  storageImages: StoredImage[],
  saveImage: (image: Omit<StoredImage, "id">) => Promise<string>,
  deleteImage: (id: string) => Promise<void>
): UseReferenceImagesReturn {
  const [selectedReference, setSelectedReference] = useState<StoredImage | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Filter reference images from storage
  const referenceImages = storageImages.filter((img) => img.type === "reference");

  /**
   * Load preset images from public/presets/ folder
   */
  const loadPresets = useCallback(async () => {
    try {
      setLoading(true);

      // Fetch manifest
      const response = await fetch("/presets/manifest.json");
      if (!response.ok) {
        throw new Error("Failed to load preset manifest");
      }

      const manifest: PresetManifest = await response.json();

      // Load each preset image
      for (const preset of manifest.images) {
        // Check if preset already exists in storage
        const existingPreset = referenceImages.find(
          (img) => img.filename === preset.filename
        );

        if (existingPreset) {
          continue; // Skip if already loaded
        }

        // Fetch the preset image
        const imageResponse = await fetch(`/presets/${preset.filename}`);
        if (!imageResponse.ok) {
          console.error(`Failed to load preset: ${preset.filename}`);
          continue;
        }

        const blob = await imageResponse.blob();
        const file = new File([blob], preset.filename, { type: "image/png" });

        // Convert to base64
        const base64 = await imageService.toBase64(file);
        const base64WithoutPrefix = imageService.stripDataPrefix(base64);

        // Create thumbnail
        const thumbnail = await imageService.createThumbnail(file);
        const thumbnailWithoutPrefix = imageService.stripDataPrefix(thumbnail);

        // Get dimensions
        const img = new Image();
        const url = URL.createObjectURL(file);
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = url;
        });
        URL.revokeObjectURL(url);

        // Save to storage
        await saveImage({
          type: "reference",
          data: base64WithoutPrefix,
          thumbnail: thumbnailWithoutPrefix,
          filename: preset.filename,
          mimeType: "image/png",
          size: file.size,
          dimensions: {
            width: img.width,
            height: img.height,
          },
          timestamp: Date.now(),
          notes: preset.description,
          tags: preset.tags,
        });
      }

      toast.success(`Loaded ${manifest.images.length} preset images`);
    } catch (err) {
      console.error("Failed to load presets:", err);
      toast.error("Failed to load preset images");
    } finally {
      setLoading(false);
    }
  }, [referenceImages, saveImage]);

  /**
   * Upload custom reference images
   */
  const uploadReferences = useCallback(
    async (files: File[]) => {
      try {
        setUploading(true);
        let successCount = 0;
        let errorCount = 0;

        for (const file of files) {
          try {
            // Validate image
            const validation = await imageService.validateImage(file);

            if (!validation.valid) {
              toast.error(`${file.name}: ${validation.error}`);
              errorCount++;
              continue;
            }

            // Show warnings if any
            if (validation.warnings && validation.warnings.length > 0) {
              validation.warnings.forEach((warning) => {
                toast.warning(`${file.name}: ${warning}`);
              });
            }

            // Ensure image is square and PNG
            const processedFile = await imageService.ensureSquare(file);

            // Convert to base64
            const base64 = await imageService.toBase64(processedFile);
            const base64WithoutPrefix = imageService.stripDataPrefix(base64);

            // Create thumbnail
            const thumbnail = await imageService.createThumbnail(processedFile);
            const thumbnailWithoutPrefix = imageService.stripDataPrefix(thumbnail);

            // Get dimensions
            const img = new Image();
            const url = URL.createObjectURL(processedFile);
            await new Promise((resolve, reject) => {
              img.onload = resolve;
              img.onerror = reject;
              img.src = url;
            });
            URL.revokeObjectURL(url);

            // Save to storage
            await saveImage({
              type: "reference",
              data: base64WithoutPrefix,
              thumbnail: thumbnailWithoutPrefix,
              filename: processedFile.name,
              mimeType: "image/png",
              size: processedFile.size,
              dimensions: {
                width: img.width,
                height: img.height,
              },
              timestamp: Date.now(),
            });

            successCount++;
          } catch (err) {
            console.error(`Failed to upload ${file.name}:`, err);
            toast.error(
              `Failed to upload ${file.name}: ${
                err instanceof Error ? err.message : "Unknown error"
              }`
            );
            errorCount++;
          }
        }

        // Show summary toast
        if (successCount > 0) {
          toast.success(`Successfully uploaded ${successCount} image(s)`);
        }
        if (errorCount > 0) {
          toast.error(`Failed to upload ${errorCount} image(s)`);
        }
      } catch (err) {
        console.error("Failed to upload references:", err);
        toast.error("Failed to upload reference images");
      } finally {
        setUploading(false);
      }
    },
    [saveImage]
  );

  /**
   * Select a reference image
   */
  const selectReference = useCallback((image: StoredImage | null) => {
    setSelectedReference(image);
  }, []);

  /**
   * Delete a reference image
   */
  const deleteReference = useCallback(
    async (id: string) => {
      try {
        await deleteImage(id);

        // Clear selection if deleted image was selected
        if (selectedReference?.id === id) {
          setSelectedReference(null);
        }

        toast.success("Reference image deleted");
      } catch (err) {
        console.error("Failed to delete reference:", err);
        toast.error("Failed to delete reference image");
        throw err;
      }
    },
    [deleteImage, selectedReference]
  );

  // Load presets on mount (only if no reference images exist)
  useEffect(() => {
    if (referenceImages.length === 0) {
      loadPresets();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    referenceImages,
    selectedReference,
    loading,
    uploading,
    loadPresets,
    uploadReferences,
    selectReference,
    deleteReference,
  };
}
