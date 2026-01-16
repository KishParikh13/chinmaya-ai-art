/**
 * SVGEditor Component
 *
 * Modal for viewing SVG conversions and editing with a pixel art editor
 */

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Download,
  X,
  Pencil,
  Eraser,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Grid3X3,
  Palette,
  Eye,
  Edit3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import * as imageService from "@/services/image.service";

interface SVGEditorProps {
  svgString: string | null;
  originalImageData: string;
  filename: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type Tool = "brush" | "eraser";

const PRESET_COLORS = [
  "#000000", "#FFFFFF", "#FF0000", "#00FF00", "#0000FF",
  "#FFFF00", "#FF00FF", "#00FFFF", "#FF8000", "#8000FF",
  "#008000", "#800000", "#000080", "#808080", "#C0C0C0",
  "#FFC0CB",
];

export function SVGEditor({
  svgString,
  originalImageData,
  filename,
  open,
  onOpenChange,
}: SVGEditorProps) {
  const [mode, setMode] = useState<"view" | "edit">("view");
  const [tool, setTool] = useState<Tool>("brush");
  const [color, setColor] = useState("#000000");
  const [brushSize, setBrushSize] = useState(4);
  const [zoom, setZoom] = useState(1);
  const [showGrid, setShowGrid] = useState(true);
  const [isDrawing, setIsDrawing] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  // Canvas dimensions
  const CANVAS_SIZE = 512;
  const PIXEL_SIZE = 8; // Size of each "pixel" in the pixel art grid
  const GRID_SIZE = CANVAS_SIZE / PIXEL_SIZE;

  // Initialize canvas with SVG or original image
  useEffect(() => {
    if (!open || mode !== "edit") return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Load image onto canvas
    const img = new Image();
    img.onload = () => {
      // Draw image scaled to fit canvas
      ctx.drawImage(img, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
    };

    // Use SVG if available, otherwise use original image
    if (svgString) {
      const blob = new Blob([svgString], { type: "image/svg+xml" });
      img.src = URL.createObjectURL(blob);
    } else {
      img.src = imageService.restoreDataPrefix(originalImageData);
    }
  }, [open, mode, svgString, originalImageData]);

  // Get canvas coordinates from mouse event
  const getCanvasCoords = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;

      return {
        x: Math.floor(((e.clientX - rect.left) * scaleX) / PIXEL_SIZE) * PIXEL_SIZE,
        y: Math.floor(((e.clientY - rect.top) * scaleY) / PIXEL_SIZE) * PIXEL_SIZE,
      };
    },
    []
  );

  // Draw a pixel
  const drawPixel = useCallback(
    (x: number, y: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      if (tool === "eraser") {
        ctx.fillStyle = "#FFFFFF";
      } else {
        ctx.fillStyle = color;
      }

      // Draw a square pixel
      const size = brushSize * PIXEL_SIZE;
      ctx.fillRect(x - size / 2 + PIXEL_SIZE / 2, y - size / 2 + PIXEL_SIZE / 2, size, size);
    },
    [tool, color, brushSize]
  );

  // Draw line between two points (for smooth drawing)
  const drawLine = useCallback(
    (x0: number, y0: number, x1: number, y1: number) => {
      const dx = Math.abs(x1 - x0);
      const dy = Math.abs(y1 - y0);
      const sx = x0 < x1 ? PIXEL_SIZE : -PIXEL_SIZE;
      const sy = y0 < y1 ? PIXEL_SIZE : -PIXEL_SIZE;
      let err = dx - dy;

      while (true) {
        drawPixel(x0, y0);

        if (x0 === x1 && y0 === y1) break;

        const e2 = 2 * err;
        if (e2 > -dy) {
          err -= dy;
          x0 += sx;
        }
        if (e2 < dx) {
          err += dx;
          y0 += sy;
        }
      }
    },
    [drawPixel]
  );

  // Mouse event handlers
  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (mode !== "edit") return;

      const coords = getCanvasCoords(e);
      if (!coords) return;

      setIsDrawing(true);
      lastPosRef.current = coords;
      drawPixel(coords.x, coords.y);
    },
    [mode, getCanvasCoords, drawPixel]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isDrawing || mode !== "edit") return;

      const coords = getCanvasCoords(e);
      if (!coords || !lastPosRef.current) return;

      drawLine(lastPosRef.current.x, lastPosRef.current.y, coords.x, coords.y);
      lastPosRef.current = coords;
    },
    [isDrawing, mode, getCanvasCoords, drawLine]
  );

  const handleMouseUp = useCallback(() => {
    setIsDrawing(false);
    lastPosRef.current = null;
  }, []);

  // Clear canvas
  const handleClear = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  }, []);

  // Export canvas as SVG
  const handleExportSVG = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      // Get canvas as base64 PNG
      const dataUrl = canvas.toDataURL("image/png");
      const base64 = dataUrl.split(",")[1];

      // Convert to SVG using imagetracerjs
      const svg = await imageService.convertToSVG(base64, "default");

      // Download the SVG
      imageService.downloadSVG(svg, filename.replace(/\.\w+$/, "-edited.svg"));
      toast.success("Edited SVG exported successfully");
    } catch (error) {
      console.error("Export failed:", error);
      toast.error("Failed to export SVG");
    }
  }, [filename]);

  // Download original SVG
  const handleDownloadOriginalSVG = useCallback(() => {
    if (!svgString) return;
    imageService.downloadSVG(svgString, filename.replace(/\.\w+$/, ".svg"));
    toast.success("SVG downloaded");
  }, [svgString, filename]);

  // Zoom controls
  const handleZoomIn = useCallback(() => setZoom((z) => Math.min(z * 1.25, 4)), []);
  const handleZoomOut = useCallback(() => setZoom((z) => Math.max(z * 0.8, 0.5)), []);

  if (!svgString && !originalImageData) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {mode === "view" ? (
              <>
                <Eye className="h-5 w-5" />
                SVG Preview
              </>
            ) : (
              <>
                <Edit3 className="h-5 w-5" />
                Pixel Art Editor
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        {/* Mode toggle */}
        <div className="flex items-center gap-2 border-b pb-3">
          <Button
            variant={mode === "view" ? "default" : "outline"}
            size="sm"
            onClick={() => setMode("view")}
          >
            <Eye className="h-4 w-4 mr-2" />
            View SVG
          </Button>
          <Button
            variant={mode === "edit" ? "default" : "outline"}
            size="sm"
            onClick={() => setMode("edit")}
          >
            <Edit3 className="h-4 w-4 mr-2" />
            Edit
          </Button>
        </div>

        <div className="flex-1 overflow-hidden flex gap-4">
          {mode === "view" ? (
            /* SVG Preview Mode */
            <div className="flex-1 flex flex-col">
              <div
                ref={containerRef}
                className="flex-1 overflow-auto bg-gray-100 rounded-lg p-4 flex items-center justify-center"
                style={{ minHeight: "400px" }}
              >
                <div
                  className="bg-white shadow-lg rounded-lg overflow-hidden"
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: "center center",
                    transition: "transform 0.2s ease",
                  }}
                  dangerouslySetInnerHTML={{ __html: svgString || "" }}
                />
              </div>

              {/* View controls */}
              <div className="flex items-center justify-between mt-4">
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="icon" onClick={handleZoomOut}>
                    <ZoomOut className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground w-16 text-center">
                    {Math.round(zoom * 100)}%
                  </span>
                  <Button variant="outline" size="icon" onClick={handleZoomIn}>
                    <ZoomIn className="h-4 w-4" />
                  </Button>
                </div>

                <Button onClick={handleDownloadOriginalSVG}>
                  <Download className="h-4 w-4 mr-2" />
                  Download SVG
                </Button>
              </div>
            </div>
          ) : (
            /* Edit Mode */
            <>
              {/* Tools sidebar */}
              <div className="w-48 flex flex-col gap-4 border-r pr-4">
                {/* Tool selection */}
                <div>
                  <h3 className="text-sm font-medium mb-2">Tools</h3>
                  <div className="flex gap-2">
                    <Button
                      variant={tool === "brush" ? "default" : "outline"}
                      size="icon"
                      onClick={() => setTool("brush")}
                      title="Brush"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={tool === "eraser" ? "default" : "outline"}
                      size="icon"
                      onClick={() => setTool("eraser")}
                      title="Eraser"
                    >
                      <Eraser className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleClear}
                      title="Clear canvas"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Brush size */}
                <div>
                  <h3 className="text-sm font-medium mb-2">Brush Size: {brushSize}</h3>
                  <input
                    type="range"
                    min="1"
                    max="8"
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className="w-full"
                  />
                </div>

                {/* Color picker */}
                <div>
                  <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                    <Palette className="h-4 w-4" />
                    Color
                  </h3>
                  <div className="grid grid-cols-4 gap-1 mb-2">
                    {PRESET_COLORS.map((c) => (
                      <button
                        key={c}
                        className={`w-8 h-8 rounded border-2 ${
                          color === c ? "border-blue-500" : "border-gray-300"
                        }`}
                        style={{ backgroundColor: c }}
                        onClick={() => setColor(c)}
                        title={c}
                      />
                    ))}
                  </div>
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-full h-8 cursor-pointer"
                  />
                </div>

                {/* Grid toggle */}
                <div>
                  <Button
                    variant={showGrid ? "default" : "outline"}
                    size="sm"
                    onClick={() => setShowGrid(!showGrid)}
                    className="w-full"
                  >
                    <Grid3X3 className="h-4 w-4 mr-2" />
                    {showGrid ? "Hide Grid" : "Show Grid"}
                  </Button>
                </div>

                {/* Zoom controls */}
                <div>
                  <h3 className="text-sm font-medium mb-2">Zoom</h3>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" onClick={handleZoomOut}>
                      <ZoomOut className="h-4 w-4" />
                    </Button>
                    <span className="text-sm text-muted-foreground flex-1 text-center">
                      {Math.round(zoom * 100)}%
                    </span>
                    <Button variant="outline" size="icon" onClick={handleZoomIn}>
                      <ZoomIn className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Canvas area */}
              <div className="flex-1 flex flex-col">
                <div
                  className="flex-1 overflow-auto bg-gray-100 rounded-lg p-4 flex items-center justify-center"
                  style={{ minHeight: "400px" }}
                >
                  <div
                    className="relative"
                    style={{
                      transform: `scale(${zoom})`,
                      transformOrigin: "center center",
                    }}
                  >
                    <canvas
                      ref={canvasRef}
                      width={CANVAS_SIZE}
                      height={CANVAS_SIZE}
                      className="bg-white shadow-lg cursor-crosshair"
                      style={{
                        imageRendering: "pixelated",
                      }}
                      onMouseDown={handleMouseDown}
                      onMouseMove={handleMouseMove}
                      onMouseUp={handleMouseUp}
                      onMouseLeave={handleMouseUp}
                    />

                    {/* Grid overlay */}
                    {showGrid && (
                      <svg
                        className="absolute inset-0 pointer-events-none"
                        width={CANVAS_SIZE}
                        height={CANVAS_SIZE}
                      >
                        {Array.from({ length: GRID_SIZE + 1 }).map((_, i) => (
                          <g key={i}>
                            <line
                              x1={i * PIXEL_SIZE}
                              y1={0}
                              x2={i * PIXEL_SIZE}
                              y2={CANVAS_SIZE}
                              stroke="#ccc"
                              strokeWidth="0.5"
                            />
                            <line
                              x1={0}
                              y1={i * PIXEL_SIZE}
                              x2={CANVAS_SIZE}
                              y2={i * PIXEL_SIZE}
                              stroke="#ccc"
                              strokeWidth="0.5"
                            />
                          </g>
                        ))}
                      </svg>
                    )}
                  </div>
                </div>

                {/* Export button */}
                <div className="flex justify-end mt-4">
                  <Button onClick={handleExportSVG}>
                    <Download className="h-4 w-4 mr-2" />
                    Export as SVG
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Close button */}
        <div className="flex justify-end pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            <X className="h-4 w-4 mr-2" />
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
