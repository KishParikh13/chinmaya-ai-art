/**
 * ImageCanvas Component
 *
 * Interactive canvas with draggable images, pan, and zoom
 */

import { useState, useRef, useEffect, useCallback } from "react";
import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { ImagePreview } from "./ImagePreview";
import { Button } from "@/components/ui/button";
import * as imageService from "@/services/image.service";
import type { StoredImage } from "@/types/storage.types";

interface ImagePosition {
  x: number;
  y: number;
}

export function ImageCanvas() {
  const { generatedImages, generating, currentPrompt } = useApp();
  const [selectedImage, setSelectedImage] = useState<StoredImage | null>(null);

  // Canvas transform state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  // Image positions (stored by image id)
  const [imagePositions, setImagePositions] = useState<Record<string, ImagePosition>>({});

  // Drag state
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
  const [isDraggingImage, setIsDraggingImage] = useState<string | null>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const canvasRef = useRef<HTMLDivElement>(null);

  // Generate initial position for new images
  const getInitialPosition = useCallback((index: number, total: number): ImagePosition => {
    const seed = index * 137.5;
    const cols = Math.ceil(Math.sqrt(total));
    const row = Math.floor(index / cols);
    const col = index % cols;

    const canvasWidth = window.innerWidth;
    const canvasHeight = window.innerHeight;

    const baseX = canvasWidth * 0.2 + (col / Math.max(cols - 1, 1)) * canvasWidth * 0.6;
    const baseY = canvasHeight * 0.15 + (row / Math.max(Math.ceil(total / cols) - 1, 1)) * canvasHeight * 0.5;

    const offsetX = Math.sin(seed) * 50;
    const offsetY = Math.cos(seed) * 50;

    return {
      x: baseX + offsetX,
      y: baseY + offsetY,
    };
  }, []);

  // Initialize positions for new images
  useEffect(() => {
    const newPositions = { ...imagePositions };
    let hasNewImages = false;

    generatedImages.forEach((image, index) => {
      if (image.id && !newPositions[image.id]) {
        newPositions[image.id] = getInitialPosition(index, generatedImages.length);
        hasNewImages = true;
      }
    });

    if (hasNewImages) {
      setImagePositions(newPositions);
    }
  }, [generatedImages, imagePositions, getInitialPosition]);

  // Handle mouse wheel for zoom
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setZoom((z) => Math.min(Math.max(z * delta, 0.25), 4));
  }, []);

  // Handle mouse down
  const handleMouseDown = useCallback((e: React.MouseEvent, imageId?: string) => {
    if (imageId) {
      // Start dragging an image
      e.stopPropagation();
      setIsDraggingImage(imageId);
      setDragStart({ x: e.clientX, y: e.clientY });
    } else {
      // Start panning the canvas
      setIsDraggingCanvas(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  }, [pan]);

  // Handle mouse move
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDraggingCanvas) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    } else if (isDraggingImage) {
      const dx = (e.clientX - dragStart.x) / zoom;
      const dy = (e.clientY - dragStart.y) / zoom;

      setImagePositions((prev) => ({
        ...prev,
        [isDraggingImage]: {
          x: (prev[isDraggingImage]?.x || 0) + dx,
          y: (prev[isDraggingImage]?.y || 0) + dy,
        },
      }));
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  }, [isDraggingCanvas, isDraggingImage, dragStart, zoom]);

  // Handle mouse up
  const handleMouseUp = useCallback(() => {
    setIsDraggingCanvas(false);
    setIsDraggingImage(null);
  }, []);

  // Zoom controls
  const handleZoomIn = useCallback(() => setZoom((z) => Math.min(z * 1.2, 4)), []);
  const handleZoomOut = useCallback(() => setZoom((z) => Math.max(z * 0.8, 0.25)), []);
  const handleResetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  // Keyboard shortcuts for zoom (Cmd+/Cmd-/Cmd+0)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check for Cmd (Mac) or Ctrl (Windows/Linux) modifier
      if (e.metaKey || e.ctrlKey) {
        if (e.key === '=' || e.key === '+') {
          e.preventDefault();
          handleZoomIn();
        } else if (e.key === '-') {
          e.preventDefault();
          handleZoomOut();
        } else if (e.key === '0') {
          e.preventDefault();
          handleResetView();
        }
      }
    };

    // Also prevent default on wheel events with ctrl (pinch-to-zoom)
    const handleWheelGlobal = (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('wheel', handleWheelGlobal, { passive: false });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wheel', handleWheelGlobal);
    };
  }, [handleZoomIn, handleZoomOut, handleResetView]);

  // Calculate image size based on count
  const getImageSize = (total: number) => {
    if (total <= 2) return 256;
    if (total <= 4) return 224;
    if (total <= 6) return 192;
    return 160;
  };

  const imageSize = getImageSize(generating ? generatedImages.length + 1 : generatedImages.length);

  return (
    <>
      {/* Main canvas area */}
      <div
        ref={canvasRef}
        className="absolute inset-0 overflow-hidden cursor-grab active:cursor-grabbing"
        onWheel={handleWheel}
        onMouseDown={(e) => handleMouseDown(e)}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Transformed container for pan and zoom */}
        <div
          className="absolute inset-0"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: "center center",
          }}
        >
          {generatedImages.length === 0 && !generating ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-500 text-lg">
                Enter a prompt below to generate images
              </p>
            </div>
          ) : (
            <>
              {generatedImages.map((image) => {
                const position = imagePositions[image.id!] || { x: 400, y: 300 };
                const isDragging = isDraggingImage === image.id;

                return (
                  <div
                    key={image.id}
                    className={`absolute cursor-move transition-shadow duration-200 ${
                      isDragging ? "z-50 shadow-2xl" : "hover:z-10 hover:shadow-2xl"
                    }`}
                    style={{
                      left: position.x,
                      top: position.y,
                      width: imageSize,
                      height: imageSize,
                      transform: "translate(-50%, -50%)",
                    }}
                    onMouseDown={(e) => handleMouseDown(e, image.id!)}
                    onDoubleClick={() => setSelectedImage(image)}
                  >
                    <div className="w-full h-full rounded-lg overflow-hidden shadow-xl bg-gray-200 border-4 border-white">
                      <img
                        src={imageService.restoreDataPrefix(
                          image.thumbnail || image.data,
                          image.mimeType
                        )}
                        alt={image.filename}
                        className="w-full h-full object-cover pointer-events-none"
                        draggable={false}
                      />
                    </div>
                  </div>
                );
              })}

              {/* Ghost loading card */}
              {generating && (
                <div
                  className="absolute"
                  style={{
                    left: window.innerWidth / 2 - pan.x / zoom,
                    top: window.innerHeight / 2 - pan.y / zoom,
                    width: imageSize,
                    height: imageSize,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <div className="w-full h-full rounded-lg overflow-hidden shadow-xl border-4 border-white border-dashed bg-gray-300/50 flex flex-col items-center justify-center p-4">
                    {/* Loading spinner */}
                    <div className="w-8 h-8 border-4 border-gray-400 border-t-white rounded-full animate-spin mb-3" />

                    {/* Prompt text */}
                    <p className="text-gray-600 text-xs text-center line-clamp-4 overflow-hidden">
                      {currentPrompt || "Generating..."}
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Zoom controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <Button
          variant="secondary"
          size="icon"
          onClick={handleZoomIn}
          className="bg-white/90 hover:bg-white shadow-lg"
        >
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button
          variant="secondary"
          size="icon"
          onClick={handleZoomOut}
          className="bg-white/90 hover:bg-white shadow-lg"
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
        <Button
          variant="secondary"
          size="icon"
          onClick={handleResetView}
          className="bg-white/90 hover:bg-white shadow-lg"
        >
          <Maximize2 className="h-4 w-4" />
        </Button>
        <div className="text-center text-xs text-white bg-black/50 rounded px-2 py-1">
          {Math.round(zoom * 100)}%
        </div>
      </div>

      {/* Image preview modal (double-click to open) */}
      <ImagePreview
        image={selectedImage}
        open={!!selectedImage}
        onOpenChange={(open) => !open && setSelectedImage(null)}
      />
    </>
  );
}
