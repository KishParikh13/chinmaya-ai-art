/**
 * useImageStorage Hook
 *
 * Manages IndexedDB storage operations with React state
 */

import { useState, useEffect, useCallback } from "react";
import type { StoredImage, ImageType } from "@/types/storage.types";
import * as storageService from "@/services/storage.service";

interface UseImageStorageReturn {
  /** All stored images */
  images: StoredImage[];

  /** Reference images only */
  referenceImages: StoredImage[];

  /** Generated images only */
  generatedImages: StoredImage[];

  /** Loading state */
  loading: boolean;

  /** Error state */
  error: string | null;

  /** Save a new image */
  saveImage: (image: Omit<StoredImage, "id">) => Promise<string>;

  /** Delete an image by ID */
  deleteImage: (id: string) => Promise<void>;

  /** Delete multiple images by IDs */
  deleteImages: (ids: string[]) => Promise<void>;

  /** Clear all images of a specific type */
  clearAll: (type?: ImageType) => Promise<void>;

  /** Get image count by type */
  getCount: (type?: ImageType) => number;

  /** Reload images from storage */
  reload: () => Promise<void>;

  /** Remove duplicate images */
  removeDuplicates: (type?: ImageType) => Promise<number>;

  /** Storage usage information */
  storageInfo: {
    usage: number;
    quota: number;
    percentUsed: number;
    warning: boolean;
  };
}

/**
 * Custom hook for managing image storage operations
 */
export function useImageStorage(): UseImageStorageReturn {
  const [images, setImages] = useState<StoredImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [storageInfo, setStorageInfo] = useState({
    usage: 0,
    quota: 0,
    percentUsed: 0,
    warning: false,
  });

  // Derived state for filtered images
  const referenceImages = images.filter((img) => img.type === "reference");
  const generatedImages = images.filter((img) => img.type === "generated");

  /**
   * Load all images from storage
   */
  const loadImages = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const allImages = await storageService.getImages();
      setImages(allImages);

      // Update storage info
      const quota = await storageService.checkStorageQuota();
      setStorageInfo(quota);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to load images";
      setError(errorMessage);
      console.error("Failed to load images:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Save a new image
   */
  const saveImage = useCallback(
    async (image: Omit<StoredImage, "id">): Promise<string> => {
      try {
        setError(null);
        const id = await storageService.saveImage(image);

        // Reload images to update state
        await loadImages();

        return id;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to save image";
        setError(errorMessage);
        throw err;
      }
    },
    [loadImages]
  );

  /**
   * Delete an image by ID
   */
  const deleteImage = useCallback(
    async (id: string): Promise<void> => {
      try {
        setError(null);
        await storageService.deleteImage(id);

        // Update state immediately (optimistic update)
        setImages((prev) => prev.filter((img) => img.id !== id));

        // Update storage info
        const quota = await storageService.checkStorageQuota();
        setStorageInfo(quota);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to delete image";
        setError(errorMessage);
        throw err;
      }
    },
    []
  );

  /**
   * Delete multiple images by IDs
   */
  const deleteImages = useCallback(
    async (ids: string[]): Promise<void> => {
      try {
        setError(null);
        await storageService.deleteImages(ids);

        // Update state immediately (optimistic update)
        setImages((prev) => prev.filter((img) => !ids.includes(img.id!)));

        // Update storage info
        const quota = await storageService.checkStorageQuota();
        setStorageInfo(quota);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to delete images";
        setError(errorMessage);
        throw err;
      }
    },
    []
  );

  /**
   * Clear all images of a specific type
   */
  const clearAll = useCallback(
    async (type?: ImageType): Promise<void> => {
      try {
        setError(null);
        await storageService.clearAll(type);

        // Update state immediately
        if (type) {
          setImages((prev) => prev.filter((img) => img.type !== type));
        } else {
          setImages([]);
        }

        // Update storage info
        const quota = await storageService.checkStorageQuota();
        setStorageInfo(quota);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to clear storage";
        setError(errorMessage);
        throw err;
      }
    },
    []
  );

  /**
   * Get count of images by type
   */
  const getCount = useCallback(
    (type?: ImageType): number => {
      if (!type) {
        return images.length;
      }
      return images.filter((img) => img.type === type).length;
    },
    [images]
  );

  /**
   * Reload images from storage
   */
  const reload = useCallback(async (): Promise<void> => {
    await loadImages();
  }, [loadImages]);

  /**
   * Remove duplicate images
   */
  const removeDuplicates = useCallback(
    async (type?: ImageType): Promise<number> => {
      try {
        setError(null);
        const removedCount = await storageService.removeDuplicates(type);
        
        // Reload images to update state
        await loadImages();
        
        return removedCount;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to remove duplicates";
        setError(errorMessage);
        throw err;
      }
    },
    [loadImages]
  );

  // Load images on mount
  useEffect(() => {
    loadImages();
  }, [loadImages]);

  return {
    images,
    referenceImages,
    generatedImages,
    loading,
    error,
    saveImage,
    deleteImage,
    deleteImages,
    clearAll,
    getCount,
    reload,
    removeDuplicates,
    storageInfo,
  };
}
