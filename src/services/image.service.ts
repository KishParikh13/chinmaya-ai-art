/**
 * Image Service
 *
 * Handles image validation, conversion, and manipulation for OpenAI API compatibility
 * Requirements: PNG format, square aspect ratio, <4MB file size
 */

import ImageTracer from "imagetracerjs";
import type { ImageTracerOptions, PresetName } from "imagetracerjs";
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

/**
 * Create a composite grid image from multiple source images
 * Used to combine multiple reference images into one for the OpenAI API
 *
 * @param images - Array of base64 strings (with or without data prefix)
 * @returns Promise<File> - The composite image as a square 1024x1024 PNG File
 */
export async function createCompositeImage(images: string[]): Promise<File> {
  if (images.length === 0) {
    throw new Error("No images provided for composite");
  }

  // Grid layout: 3 columns x 2 rows for 5 images + 1 blank
  const cols = 3;
  const rows = 2;
  const cellSize = 341; // ~1024/3, will resize final to 1024x1024

  const canvasWidth = cols * cellSize;
  const canvasHeight = rows * cellSize;

  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Failed to get canvas context");
  }

  // Fill background with neutral color
  ctx.fillStyle = "#f5f5f5";
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Load and draw each image in grid
  for (let i = 0; i < images.length && i < cols * rows; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = col * cellSize;
    const y = row * cellSize;

    try {
      const img = await loadImageFromBase64(images[i]);
      drawImageCentered(ctx, img, x, y, cellSize, cellSize);
    } catch (err) {
      console.error(`Failed to load image ${i} for composite:`, err);
    }
  }

  // Resize to square 1024x1024 for OpenAI API
  const finalCanvas = document.createElement("canvas");
  finalCanvas.width = 1024;
  finalCanvas.height = 1024;

  const finalCtx = finalCanvas.getContext("2d");
  if (!finalCtx) {
    throw new Error("Failed to get final canvas context");
  }

  // Draw the 3x2 grid stretched to square
  finalCtx.drawImage(canvas, 0, 0, 1024, 1024);

  // Convert to PNG File
  const blob = await canvasToBlob(finalCanvas);
  return new File([blob], "composite-reference.png", { type: "image/png" });
}

/**
 * Load an HTMLImageElement from a base64 string
 */
function loadImageFromBase64(base64: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();

    // Ensure data prefix is present
    const src = base64.startsWith("data:") ? base64 : restoreDataPrefix(base64);

    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image from base64"));
    img.src = src;
  });
}

/**
 * Draw an image centered and cropped to fit a cell
 */
function drawImageCentered(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number
): void {
  const imgAspect = img.width / img.height;
  const cellAspect = width / height;

  let sx = 0,
    sy = 0,
    sw = img.width,
    sh = img.height;

  if (imgAspect > cellAspect) {
    // Image is wider - crop sides
    sw = img.height * cellAspect;
    sx = (img.width - sw) / 2;
  } else {
    // Image is taller - crop top/bottom
    sh = img.width / cellAspect;
    sy = (img.height - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, width, height);
}

/**
 * SVG Conversion Options
 * Available presets for different vectorization styles
 */
export const SVG_PRESETS: { name: PresetName; label: string; description: string }[] = [
  { name: "default", label: "Default", description: "Balanced tracing with good detail" },
  { name: "posterized2", label: "Posterized", description: "Simplified colors, poster-like effect" },
  { name: "curvy", label: "Curvy", description: "Smooth, flowing curves" },
  { name: "sharp", label: "Sharp", description: "Sharp edges, geometric look" },
  { name: "detailed", label: "Detailed", description: "Maximum detail preservation" },
  { name: "grayscale", label: "Grayscale", description: "Black and white conversion" },
  { name: "artistic1", label: "Artistic", description: "Artistic stylization" },
];

/**
 * Convert a base64 image to SVG string using imagetracerjs
 *
 * @param base64 - Base64 image string (with or without data prefix)
 * @param options - ImageTracer options or preset name
 * @returns Promise<string> - SVG string
 */
export async function convertToSVG(
  base64: string,
  options: ImageTracerOptions | PresetName = "default"
): Promise<string> {
  // Ensure data prefix is present
  const imageSrc = restoreDataPrefix(base64);

  // Load image into canvas to get ImageData
  const imageData = await getImageDataFromBase64(imageSrc);

  // Convert to SVG using imagetracerjs (synchronous)
  const svgString = ImageTracer.imagedataToSVG(imageData, options);

  return svgString;
}

/**
 * Get ImageData from a base64 image string
 */
async function getImageDataFromBase64(base64: string): Promise<ImageData> {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Failed to get canvas context"));
        return;
      }

      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      resolve(imageData);
    };

    img.onerror = () => reject(new Error("Failed to load image for SVG conversion"));
    img.src = base64;
  });
}

/**
 * Download an SVG string as a file
 */
export function downloadSVG(svgString: string, filename: string): void {
  const blob = new Blob([svgString], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = filename.replace(/\.\w+$/, ".svg");
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Convert and download a base64 image as SVG
 *
 * @param base64 - Base64 image string
 * @param filename - Original filename (extension will be changed to .svg)
 * @param options - ImageTracer options or preset name
 */
export async function downloadImageAsSVG(
  base64: string,
  filename: string,
  options: ImageTracerOptions | PresetName = "default"
): Promise<void> {
  const svgString = await convertToSVG(base64, options);
  downloadSVG(svgString, filename);
}
