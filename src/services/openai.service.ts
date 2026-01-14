/**
 * OpenAI Service
 *
 * Handles integration with OpenAI GPT Image 1.5 API using Image Edit endpoint
 */

import OpenAI from "openai";
import type {
  EditImageParams,
  GeneratedImage,
  OpenAIError,
} from "@/types/openai.types";

const MODEL = "gpt-image-1.5";

/**
 * Get OpenAI API key from environment
 */
function getApiKey(): string {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "OpenAI API key not found. Please set VITE_OPENAI_API_KEY in your .env file"
    );
  }
  return apiKey;
}

/**
 * Initialize OpenAI client
 * Note: Using dangerouslyAllowBrowser for frontend-only app (personal use only)
 */
function createClient(): OpenAI {
  return new OpenAI({
    apiKey: getApiKey(),
    dangerouslyAllowBrowser: true, // Required for browser usage
  });
}

/**
 * Validate that the API key is set and accessible
 */
export function validateApiKey(): { valid: boolean; error?: string } {
  try {
    const apiKey = getApiKey();
    if (apiKey.length < 20) {
      return {
        valid: false,
        error: "API key appears to be invalid (too short)",
      };
    }
    return { valid: true };
  } catch (error) {
    return {
      valid: false,
      error: error instanceof Error ? error.message : "API key validation failed",
    };
  }
}

/**
 * Generate AI images using OpenAI Image Edit endpoint
 *
 * @param params - Image edit parameters
 * @returns Array of generated images with base64 data
 */
export async function editImage(
  params: EditImageParams
): Promise<GeneratedImage[]> {
  const client = createClient();

  try {
    // Use response_format: "b64_json" to get base64 directly (avoids CORS issues with URL fetching)
    const response = await client.images.edit({
      model: MODEL,
      image: params.image,
      prompt: params.prompt,
      mask: params.mask,
      n: params.n ?? 1,
      size: params.size ?? "1024x1024",
    });

    // Map response data to GeneratedImage format
    const results: GeneratedImage[] = (response.data ?? []).map((item) => ({
      b64_json: item.b64_json,
      url: item.url,
      revised_prompt: item.revised_prompt,
      created: Math.floor(Date.now() / 1000),
    }));

    return results;
  } catch (error) {
    throw mapOpenAIError(error);
  }
}

/**
 * Map OpenAI API errors to user-friendly error objects
 */
function mapOpenAIError(error: unknown): Error {
  // Check if it's an OpenAI API error
  if (error && typeof error === "object" && "error" in error) {
    const apiError = (error as any).error;

    // Extract error details
    const errorData: OpenAIError = {
      type: apiError.type || "unknown_error",
      message: apiError.message || "An unknown error occurred",
      code: apiError.code,
      param: apiError.param,
    };

    // Map common error types to user-friendly messages
    switch (errorData.type) {
      case "invalid_request_error":
        if (errorData.message.includes("api_key")) {
          return new Error(
            "Invalid API key. Please check your VITE_OPENAI_API_KEY in .env file"
          );
        }
        if (errorData.message.includes("image")) {
          return new Error(
            "Invalid image format. Ensure image is PNG, square, and less than 4MB"
          );
        }
        return new Error(`Invalid request: ${errorData.message}`);

      case "authentication_error":
        return new Error(
          "Authentication failed. Please check your OpenAI API key"
        );

      case "rate_limit_error":
        return new Error(
          "Rate limit exceeded. Please wait a moment and try again"
        );

      case "insufficient_quota":
        return new Error(
          "Insufficient OpenAI API quota. Please check your account billing"
        );

      case "server_error":
        return new Error(
          "OpenAI server error. Please try again in a few moments"
        );

      case "content_policy_violation":
        return new Error(
          "Content policy violation. Your prompt or image may contain inappropriate content"
        );

      default:
        return new Error(errorData.message);
    }
  }

  // Handle network errors
  if (error instanceof TypeError && error.message.includes("fetch")) {
    return new Error(
      "Network error. Please check your internet connection and try again"
    );
  }

  // Handle unknown errors
  if (error instanceof Error) {
    return error;
  }

  return new Error("An unexpected error occurred while generating images");
}

/**
 * Estimate cost for image generation
 * Pricing as of GPT Image 1.5 (adjust as needed)
 *
 * @param size - Image size
 * @param count - Number of images
 * @returns Estimated cost in USD
 */
export function estimateCost(
  size: "1024x1024" | "1024x1536" | "1536x1024",
  count: number
): number {
  // Pricing per image (approximate - check OpenAI pricing page for current rates)
  const pricePerImage: Record<string, number> = {
    "1024x1024": 0.02,
    "1024x1536": 0.025,
    "1536x1024": 0.025,
  };

  return (pricePerImage[size] || 0.02) * count;
}
