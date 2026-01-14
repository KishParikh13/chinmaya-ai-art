/**
 * OpenAI API Type Definitions
 *
 * Types for interacting with OpenAI's GPT Image 1.5 model via Image Edit endpoint
 */

/**
 * Supported image sizes for OpenAI Image Edit endpoint
 * Note: images.edit only supports these specific sizes
 */
export type ImageSize = "1024x1024" | "1024x1536" | "1536x1024";

/**
 * Parameters for OpenAI Image Edit API call
 */
export interface EditImageParams {
  /** Reference image as File object (must be PNG, square, <4MB) */
  image: File;

  /** Text prompt describing desired changes/style */
  prompt: string;

  /** Optional mask image for targeted editing (must be PNG, square, <4MB) */
  mask?: File;

  /** Number of images to generate (1-10) */
  n?: number;

  /** Size of generated image */
  size?: ImageSize;
}

/**
 * Generated image response from OpenAI API
 */
export interface GeneratedImage {
  /** Base64-encoded image data (when response_format is b64_json) */
  b64_json?: string;

  /** URL to image (when response_format is url) */
  url?: string;

  /** Timestamp when image was generated */
  created?: number;

  /** Revised prompt used by the model (if applicable) */
  revised_prompt?: string;
}

/**
 * OpenAI API Error Response
 */
export interface OpenAIError {
  /** Error type (e.g., "invalid_request_error", "rate_limit_exceeded") */
  type: string;

  /** Human-readable error message */
  message: string;

  /** HTTP status code */
  code?: number;

  /** Additional error parameters */
  param?: string;
}
