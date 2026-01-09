/**
 * Application-wide Type Definitions
 *
 * General types used across the application
 */

/**
 * Result of image validation
 */
export interface ValidationResult {
  /** Whether validation passed */
  valid: boolean;

  /** Error message if validation failed */
  error?: string;

  /** Validation warnings (non-blocking) */
  warnings?: string[];

  /** Details about the validation */
  details?: {
    /** File format detected */
    format?: string;

    /** File size in bytes */
    size?: number;

    /** Image dimensions */
    dimensions?: {
      width: number;
      height: number;
    };

    /** Whether image is square */
    isSquare?: boolean;

    /** Whether auto-conversion was needed */
    converted?: boolean;
  };
}

/**
 * Metadata for a single preset image
 */
export interface PresetImage {
  /** Filename of the preset image */
  filename: string;

  /** Display name for the preset */
  name: string;

  /** Description of the preset style */
  description: string;

  /** Optional tags for categorization */
  tags?: string[];
}

/**
 * Manifest file for bundled preset images
 */
export interface PresetManifest {
  /** List of preset images */
  images: PresetImage[];

  /** Version of the preset collection (for cache busting) */
  version?: string;

  /** When the preset collection was last updated */
  lastUpdated?: string;
}

/**
 * Application-wide toast notification types
 */
export type ToastType = "success" | "error" | "info" | "warning" | "loading";

/**
 * Toast notification
 */
export interface Toast {
  /** Toast type */
  type: ToastType;

  /** Toast message */
  message: string;

  /** Optional toast description */
  description?: string;

  /** Duration in milliseconds (0 for persistent) */
  duration?: number;
}
