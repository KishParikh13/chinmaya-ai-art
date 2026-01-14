/**
 * AppContext
 *
 * Global state management combining all custom hooks
 */

import { createContext, useContext, ReactNode, useEffect, useRef } from "react";
import { useImageStorage } from "@/hooks/useImageStorage";
import { useReferenceImages } from "@/hooks/useReferenceImages";
import { useImageGeneration } from "@/hooks/useImageGeneration";
import type { StoredImage } from "@/types/storage.types";
import type { ImageSize } from "@/types/openai.types";
import { toast } from "sonner";

interface AppContextValue {
  // Storage
  images: StoredImage[];
  referenceImages: StoredImage[];
  generatedImages: StoredImage[];
  storageLoading: boolean;
  storageError: string | null;
  saveImage: (image: Omit<StoredImage, "id">) => Promise<string>;
  deleteImage: (id: string) => Promise<void>;
  clearAllImages: (type?: "reference" | "generated") => Promise<void>;
  removeDuplicates: (type?: "reference" | "generated") => Promise<number>;
  storageInfo: {
    usage: number;
    quota: number;
    percentUsed: number;
    warning: boolean;
  };

  // Reference images
  selectedReference: StoredImage | null;
  compositeImage: StoredImage | null;
  referencesLoading: boolean;
  referencesUploading: boolean;
  compositeLoading: boolean;
  loadPresets: () => Promise<void>;
  uploadReferences: (files: File[]) => Promise<void>;
  selectReference: (image: StoredImage | null) => void;
  deleteReference: (id: string) => Promise<void>;

  // Image generation
  generating: boolean;
  generationError: string | null;
  currentPrompt: string | null;
  generateImages: (params: {
    referenceImage: StoredImage;
    prompt: string;
    size: ImageSize;
    count: number;
    mask?: File;
  }) => Promise<void>;
  validateApiKey: () => { valid: boolean; error?: string };
  estimateCost: (size: ImageSize, count: number) => number;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

/**
 * AppProvider component that wraps the entire application
 */
export function AppProvider({ children }: AppProviderProps) {
  // Initialize storage hook
  const storage = useImageStorage();

  // Initialize reference images hook
  const references = useReferenceImages(
    storage.images,
    storage.saveImage,
    storage.deleteImage
  );

  // Initialize image generation hook
  const generation = useImageGeneration(storage.saveImage);

  // Auto-deduplicate on first load (one-time operation)
  const hasDeduplicatedRef = useRef(false);
  useEffect(() => {
    if (
      !storage.loading &&
      !hasDeduplicatedRef.current &&
      (storage.referenceImages.length > 0 || storage.generatedImages.length > 0)
    ) {
      // Check for duplicates by comparing filenames
      const checkAndDeduplicate = async () => {
        const referenceFilenames = new Set(
          storage.referenceImages.map((img) => img.filename)
        );
        const generatedFilenames = new Set(
          storage.generatedImages.map((img) => img.filename)
        );

        const hasReferenceDuplicates =
          referenceFilenames.size < storage.referenceImages.length;
        const hasGeneratedDuplicates =
          generatedFilenames.size < storage.generatedImages.length;

        if (hasReferenceDuplicates || hasGeneratedDuplicates) {
          hasDeduplicatedRef.current = true;
          try {
            const removedCount = await storage.removeDuplicates();
            if (removedCount > 0) {
              toast.success(`Removed ${removedCount} duplicate image(s)`);
            }
          } catch (err) {
            console.error("Failed to remove duplicates:", err);
          }
        } else {
          hasDeduplicatedRef.current = true;
        }
      };

      checkAndDeduplicate();
    }
  }, [
    storage.loading,
    storage.referenceImages,
    storage.generatedImages,
    storage.removeDuplicates,
  ]);

  // Combine all state and actions
  const value: AppContextValue = {
    // Storage
    images: storage.images,
    referenceImages: storage.referenceImages,
    generatedImages: storage.generatedImages,
    storageLoading: storage.loading,
    storageError: storage.error,
    saveImage: storage.saveImage,
    deleteImage: storage.deleteImage,
    clearAllImages: storage.clearAll,
    removeDuplicates: storage.removeDuplicates,
    storageInfo: storage.storageInfo,

    // Reference images
    selectedReference: references.selectedReference,
    compositeImage: references.compositeImage,
    referencesLoading: references.loading,
    referencesUploading: references.uploading,
    compositeLoading: references.compositeLoading,
    loadPresets: references.loadPresets,
    uploadReferences: references.uploadReferences,
    selectReference: references.selectReference,
    deleteReference: references.deleteReference,

    // Image generation
    generating: generation.generating,
    generationError: generation.error,
    currentPrompt: generation.lastSettings?.prompt || null,
    generateImages: generation.generateImages,
    validateApiKey: generation.validateApiKey,
    estimateCost: generation.estimateCost,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/**
 * Custom hook to consume AppContext
 */
export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
