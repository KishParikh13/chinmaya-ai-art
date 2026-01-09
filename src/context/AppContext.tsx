/**
 * AppContext
 *
 * Global state management combining all custom hooks
 */

import { createContext, useContext, ReactNode } from "react";
import { useImageStorage } from "@/hooks/useImageStorage";
import { useReferenceImages } from "@/hooks/useReferenceImages";
import { useImageGeneration } from "@/hooks/useImageGeneration";
import type { StoredImage } from "@/types/storage.types";
import type { ImageSize } from "@/types/openai.types";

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
  storageInfo: {
    usage: number;
    quota: number;
    percentUsed: number;
    warning: boolean;
  };

  // Reference images
  selectedReference: StoredImage | null;
  referencesLoading: boolean;
  referencesUploading: boolean;
  loadPresets: () => Promise<void>;
  uploadReferences: (files: File[]) => Promise<void>;
  selectReference: (image: StoredImage | null) => void;
  deleteReference: (id: string) => Promise<void>;

  // Image generation
  generating: boolean;
  generationError: string | null;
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
    storageInfo: storage.storageInfo,

    // Reference images
    selectedReference: references.selectedReference,
    referencesLoading: references.loading,
    referencesUploading: references.uploading,
    loadPresets: references.loadPresets,
    uploadReferences: references.uploadReferences,
    selectReference: references.selectReference,
    deleteReference: references.deleteReference,

    // Image generation
    generating: generation.generating,
    generationError: generation.error,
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
