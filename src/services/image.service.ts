/**
 * Image Service
 *
 * Handles image validation, conversion, and manipulation for OpenAI API compatibility
 * Requirements: PNG format, square aspect ratio, <4MB file size
 */

import type { ValidationResult } from "@/types/app.types";

const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4MB in bytes
const THUMBNAIL_SIZE = 256; // Thumbnail dimensions

/**
 * Convert File or Blob to base64 string
 */
export async function toBase64(file: File | Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

/**
 * Convert base64 string to File object
 */
export async function base64ToFile(
  base64: string,
  filename: string,
  mimeType: string = "image/png"
): Promise<File> {
  const res = await fetch(base64);
  const blob = await res.blob();
  return new File([blob], filename, { type: mimeType });
}

/**
 * Strip the data URL prefix from a base64 string for efficient storage
 * Example: "data:image/png;base64,iVBORw0K..." -> "iVBORw0K..."
 */
export function stripDataPrefix(base64String: string): string {
  const prefixMatch = base64String.match(/^data:image\/\w+;base64,/);
  if (prefixMatch) {
    return base64String.substring(prefixMatch[0].length);
  }
  return base64String;
}

/**
 * Restore the data URL prefix to a base64 string for display
 * Example: "iVBORw0K..." -> "data:image/png;base64,iVBORw0K..."
 */
export function restoreDataPrefix(
  base64String: string,
  mimeType: string = "image/png"
): string {
  if (base64String.startsWith("data:")) {
    return base64String;
  }
  return `data:${mimeType};base64,${base64String}`;
}

/**
 * Validate an image file meets OpenAI requirements
 * - PNG format
 * - Square aspect ratio
 * - Less than 4MB
 */
export async function validateImage(file: File): Promise<ValidationResult> {
  const result: ValidationResult = {
    valid: true,
    warnings: [],
    details: {
      format: file.type,
      size: file.size,
    },
  };

  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File size (${(file.size / 1024 / 1024).toFixed(2)}MB) exceeds 4MB limit`,
      details: result.details,
    };
  }

  // Check if it's an image
  if (!file.type.startsWith("image/")) {
    return {
      valid: false,
      error: "File must be an image",
      details: result.details,
    };
  }

  // Load image to check dimensions
  try {
    const dimensions = await getImageDimensions(file);
    result.details.dimensions = dimensions;
    result.details.isSquare = dimensions.width === dimensions.height;

    if (!result.details.isSquare) {
      result.warnings?.push("Image is not square and will be cropped");
    }

    // Check if conversion to PNG is needed
    if (file.type !== "image/png") {
      result.warnings?.push(`Image will be converted from ${file.type} to PNG`);
      result.details.converted = true;
    }
  } catch (error) {
    return {
      valid: false,
      error: error instanceof Error ? error.message : "Failed to load image",
      details: result.details,
    };
  }

  return result;
}

/**
 * Get image dimensions from a File
 */
function getImageDimensions(
  file: File
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.width, height: img.height });
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };

    img.src = url;
  });
}

/**
 * Ensure image is square by cropping to center
 * If already square, returns the original file as PNG
 */
export async function ensureSquare(file: File): Promise<File> {
  const dimensions = await getImageDimensions(file);

  // If already square and PNG, return as-is
  if (dimensions.width === dimensions.height && file.type === "image/png") {
    return file;
  }

  // Create canvas and crop to square
  const size = Math.min(dimensions.width, dimensions.height);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Failed to get canvas context");
  }

  // Load image
  const img = await loadImage(file);

  // Calculate crop position (center crop)
  const sx = (dimensions.width - size) / 2;
  const sy = (dimensions.height - size) / 2;

  // Draw cropped image
  ctx.drawImage(img, sx, sy, size, size, 0, 0, size, size);

  // Convert to PNG blob
  const blob = await canvasToBlob(canvas);
  return new File([blob], file.name.replace(/\.\w+$/, ".png"), {
    type: "image/png",
  });
}

/**
 * Create a thumbnail from an image file
 */
export async function createThumbnail(
  file: File,
  size: number = THUMBNAIL_SIZE
): Promise<string> {
  const img = await loadImage(file);

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Failed to get canvas context");
  }

  // Draw scaled image
  ctx.drawImage(img, 0, 0, size, size);

  // Return as base64
  return canvas.toDataURL("image/png");
}

/**
 * Load image from File to HTMLImageElement
 */
function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };

    img.src = url;
  });
}

/**
 * Convert canvas to Blob
 */
function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Failed to convert canvas to blob"));
        }
      },
      "image/png",
      1.0
    );
  });
}

/**
 * Download a file to the user's device
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Download a base64 image string
 */
export async function downloadBase64Image(
  base64: string,
  filename: string
): Promise<void> {
  const withPrefix = restoreDataPrefix(base64);
  const file = await base64ToFile(withPrefix, filename);
  downloadBlob(file, filename);
}

/**
 * Generate a descriptive filename for a generated image
 */
export function generateFilename(prompt: string, timestamp?: number): string {
  const date = timestamp ? new Date(timestamp) : new Date();
  const dateStr = date.toISOString().split("T")[0]; // YYYY-MM-DD
  const timeStr = date.toTimeString().split(" ")[0].replace(/:/g, "-"); // HH-MM-SS

  // Create slug from prompt (first 30 chars, lowercase, alphanumeric + hyphens)
  const slug = prompt
    .toLowerCase()
    .substring(0, 30)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `${dateStr}_${timeStr}_${slug}.png`;
}
