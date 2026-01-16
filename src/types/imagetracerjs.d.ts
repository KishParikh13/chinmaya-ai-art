/**
 * Type declarations for imagetracerjs
 * https://github.com/jankovicsandras/imagetracerjs
 */

declare module "imagetracerjs" {
  /**
   * Options for image tracing
   */
  export interface ImageTracerOptions {
    // Tracing
    /** Line threshold (default: 1) */
    ltres?: number;
    /** Quadratic spline threshold (default: 1) */
    qtres?: number;
    /** Path omit threshold (default: 8) */
    pathomit?: number;
    /** Right-angled corner threshold (default: 2) */
    rightangleenhance?: boolean;

    // Color quantization
    /** Color sampling: 1 = random, 2 = deterministic (default: 2) */
    colorsampling?: number;
    /** Number of colors to quantize (default: 16) */
    numberofcolors?: number;
    /** Minimal color ratio (default: 0) */
    mincolorratio?: number;
    /** Color quantization cycles (default: 3) */
    colorquantcycles?: number;

    // Layering method
    /** 0 = sequential, 1 = parallel (default: 1) */
    layering?: number;

    // SVG rendering
    /** 1-7, how to output color, see docs (default: 1) */
    strokewidth?: number;
    /** Enable line filter (default: false) */
    linefilter?: boolean;
    /** Scale (default: 1) */
    scale?: number;
    /** Rounding (default: 1) */
    roundcoords?: number;
    /** View box: 'width x height' or 'original' (default: 'width x height') */
    viewbox?: boolean;
    /** Description in SVG (default: true) */
    desc?: boolean;
    /** Background color for SVG */
    lcpr?: number;
    /** Background color for SVG */
    qcpr?: number;

    // Blur
    /** Blur radius (default: 0) */
    blurradius?: number;
    /** Blur delta (default: 20) */
    blurdelta?: number;
  }

  /**
   * Preset names for common tracing configurations
   */
  export type PresetName =
    | "default"
    | "posterized1"
    | "posterized2"
    | "posterized3"
    | "curvy"
    | "sharp"
    | "detailed"
    | "smoothed"
    | "grayscale"
    | "fixedpalette"
    | "randomsampling1"
    | "randomsampling2"
    | "artistic1"
    | "artistic2"
    | "artistic3"
    | "artistic4";

  /**
   * Trace data containing paths and palette
   */
  export interface TraceData {
    layers: Layer[];
    palette: Color[];
    width: number;
    height: number;
  }

  export interface Layer {
    paths: Path[];
  }

  export interface Path {
    points: Point[];
    isholepath: boolean;
  }

  export interface Point {
    x: number;
    y: number;
  }

  export interface Color {
    r: number;
    g: number;
    b: number;
    a: number;
  }

  /**
   * ImageTracer static methods
   */
  interface ImageTracerStatic {
    /**
     * Load an image and convert to SVG string (async, browser only)
     */
    imageToSVG(
      url: string,
      callback: (svgstring: string) => void,
      options?: ImageTracerOptions | PresetName
    ): void;

    /**
     * Convert ImageData to SVG string (sync)
     */
    imagedataToSVG(
      imageData: ImageData,
      options?: ImageTracerOptions | PresetName
    ): string;

    /**
     * Load an image and get trace data (async, browser only)
     */
    imageToTracedata(
      url: string,
      callback: (tracedata: TraceData) => void,
      options?: ImageTracerOptions | PresetName
    ): void;

    /**
     * Convert ImageData to trace data (sync)
     */
    imagedataToTracedata(
      imageData: ImageData,
      options?: ImageTracerOptions | PresetName
    ): TraceData;

    /**
     * Get built-in options presets
     */
    optionpresets: Record<PresetName, ImageTracerOptions>;

    /**
     * Helper: Load image (browser only)
     */
    loadImage(
      url: string,
      callback: (canvas: HTMLCanvasElement) => void
    ): void;

    /**
     * Helper: Get ImageData from canvas
     */
    getImgdata(canvas: HTMLCanvasElement): ImageData;

    /**
     * Helper: Append SVG string to container
     */
    appendSVGString(svgstring: string, parentid: string): void;
  }

  const ImageTracer: ImageTracerStatic;
  export default ImageTracer;
}
