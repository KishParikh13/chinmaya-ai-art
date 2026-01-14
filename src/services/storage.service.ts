/**
 * Storage Service
 *
 * Handles IndexedDB operations for persisting images and metadata using Dexie
 */

import Dexie, { type Table } from "dexie";
import type { StoredImage, ImageType } from "@/types/storage.types";

/**
 * Dexie Database for Image Storage
 */
class ImageDatabase extends Dexie {
  images!: Table<StoredImage, string>;

  constructor() {
    super("AIIllustrationDB");

    // Define schema
    this.version(1).stores({
      // Primary key: id (auto-generated)
      // Indexes: type, timestamp for efficient querying
      images: "++id, type, timestamp",
    });
  }
}

// Create singleton database instance
const db = new ImageDatabase();

/**
 * Save an image to IndexedDB
 *
 * @param image - Image data to store
 * @returns ID of the saved image
 */
export async function saveImage(image: Omit<StoredImage, "id">): Promise<string> {
  try {
    const id = await db.images.add(image as StoredImage);
    return String(id);
  } catch (error) {
    console.error("Failed to save image:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to save image to storage"
    );
  }
}

/**
 * Get all images, optionally filtered by type
 *
 * @param type - Optional filter by image type (reference or generated)
 * @param limit - Optional limit on number of results
 * @param offset - Optional offset for pagination
 * @returns Array of stored images, sorted by timestamp (newest first)
 */
export async function getImages(
  type?: ImageType,
  limit?: number,
  offset?: number
): Promise<StoredImage[]> {
  try {
    let query = db.images.orderBy("timestamp").reverse();

    // Apply type filter if specified
    if (type) {
      query = query.filter((img) => img.type === type);
    }

    // Apply offset if specified
    if (offset !== undefined) {
      query = query.offset(offset);
    }

    // Apply limit if specified
    if (limit !== undefined) {
      query = query.limit(limit);
    }

    return await query.toArray();
  } catch (error) {
    console.error("Failed to get images:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to retrieve images from storage"
    );
  }
}

/**
 * Get a single image by ID
 *
 * @param id - Image ID
 * @returns Stored image or undefined if not found
 */
export async function getImageById(id: string): Promise<StoredImage | undefined> {
  try {
    return await db.images.get(id);
  } catch (error) {
    console.error("Failed to get image by ID:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to retrieve image from storage"
    );
  }
}

/**
 * Delete an image by ID
 *
 * @param id - Image ID to delete
 */
export async function deleteImage(id: string): Promise<void> {
  try {
    await db.images.delete(id);
  } catch (error) {
    console.error("Failed to delete image:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to delete image from storage"
    );
  }
}

/**
 * Delete multiple images by IDs
 *
 * @param ids - Array of image IDs to delete
 */
export async function deleteImages(ids: string[]): Promise<void> {
  try {
    await db.images.bulkDelete(ids);
  } catch (error) {
    console.error("Failed to delete images:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to delete images from storage"
    );
  }
}

/**
 * Clear all images, optionally filtered by type
 *
 * @param type - Optional filter by image type (if not provided, clears all)
 */
export async function clearAll(type?: ImageType): Promise<void> {
  try {
    if (type) {
      // Delete only images of specified type
      await db.images.where("type").equals(type).delete();
    } else {
      // Clear entire table
      await db.images.clear();
    }
  } catch (error) {
    console.error("Failed to clear images:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to clear storage"
    );
  }
}

/**
 * Get count of images, optionally filtered by type
 *
 * @param type - Optional filter by image type
 * @returns Number of images
 */
export async function getImageCount(type?: ImageType): Promise<number> {
  try {
    if (type) {
      return await db.images.where("type").equals(type).count();
    }
    return await db.images.count();
  } catch (error) {
    console.error("Failed to get image count:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to count images in storage"
    );
  }
}

/**
 * Get storage usage estimate in bytes
 * Note: This is an approximation based on stored data
 *
 * @returns Estimated storage size in bytes
 */
export async function getStorageUsage(): Promise<number> {
  try {
    const images = await db.images.toArray();

    // Calculate approximate size (base64 string length is roughly the byte size)
    const totalSize = images.reduce((sum, img) => {
      const dataSize = img.data.length;
      const thumbnailSize = img.thumbnail?.length || 0;
      return sum + dataSize + thumbnailSize;
    }, 0);

    return totalSize;
  } catch (error) {
    console.error("Failed to calculate storage usage:", error);
    return 0;
  }
}

/**
 * Check if storage quota is approaching limit
 * Returns warning if over 80% capacity
 *
 * @returns Object with usage info and warning flag
 */
export async function checkStorageQuota(): Promise<{
  usage: number;
  quota: number;
  percentUsed: number;
  warning: boolean;
}> {
  try {
    const usage = await getStorageUsage();

    // Try to get storage quota if available
    if (navigator.storage && navigator.storage.estimate) {
      const estimate = await navigator.storage.estimate();
      const quota = estimate.quota || 0;
      const percentUsed = quota > 0 ? (usage / quota) * 100 : 0;

      return {
        usage,
        quota,
        percentUsed,
        warning: percentUsed > 80,
      };
    }

    // Fallback if storage API not available
    return {
      usage,
      quota: 0,
      percentUsed: 0,
      warning: false,
    };
  } catch (error) {
    console.error("Failed to check storage quota:", error);
    return {
      usage: 0,
      quota: 0,
      percentUsed: 0,
      warning: false,
    };
  }
}

/**
 * Remove duplicate images based on filename and type
 * Keeps the oldest version of each duplicate
 *
 * @param type - Optional filter by image type (if not provided, deduplicates all)
 * @returns Number of duplicates removed
 */
export async function removeDuplicates(type?: ImageType): Promise<number> {
  try {
    let images: StoredImage[];
    
    if (type) {
      images = await db.images.where("type").equals(type).toArray();
    } else {
      images = await db.images.toArray();
    }

    // Group images by filename and type
    const imageMap = new Map<string, StoredImage[]>();
    
    for (const image of images) {
      const key = `${image.type}:${image.filename}`;
      if (!imageMap.has(key)) {
        imageMap.set(key, []);
      }
      imageMap.get(key)!.push(image);
    }

    // Find duplicates and keep the oldest (lowest timestamp)
    const duplicatesToDelete: string[] = [];
    
    for (const [_key, group] of imageMap.entries()) {
      if (group.length > 1) {
        // Sort by timestamp (oldest first)
        group.sort((a, b) => a.timestamp - b.timestamp);
        
        // Keep the first (oldest), delete the rest
        const toDelete = group.slice(1);
        duplicatesToDelete.push(...toDelete.map(img => img.id!));
      }
    }

    if (duplicatesToDelete.length > 0) {
      await db.images.bulkDelete(duplicatesToDelete);
    }

    return duplicatesToDelete.length;
  } catch (error) {
    console.error("Failed to remove duplicates:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to remove duplicates from storage"
    );
  }
}

/**
 * Export database instance for advanced usage
 */
export { db };
