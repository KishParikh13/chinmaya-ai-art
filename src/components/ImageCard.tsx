/**
 * ImageCard Component
 *
 * Displays an image thumbnail with metadata and actions
 */

import { useState } from "react";
import { Trash2, Download, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { StoredImage } from "@/types/storage.types";
import * as imageService from "@/services/image.service";
import { cn } from "@/lib/utils";

interface ImageCardProps {
  image: StoredImage;
  selected?: boolean;
  onClick?: () => void;
  onDelete?: () => void;
  showMetadata?: boolean;
}

export function ImageCard({
  image,
  selected = false,
  onClick,
  onDelete,
  showMetadata = false,
}: ImageCardProps) {
  const [showInfo, setShowInfo] = useState(false);

  // Get image data URL
  const imageUrl = imageService.restoreDataPrefix(
    image.thumbnail || image.data,
    image.mimeType
  );

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    const filename = image.filename || "image.png";
    imageService.downloadBase64Image(image.data, filename);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete();
    }
  };

  const toggleInfo = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowInfo(!showInfo);
  };

  return (
    <Card
      className={cn(
        "group relative cursor-pointer overflow-hidden transition-all hover:shadow-lg",
        selected && "ring-2 ring-primary ring-offset-2"
      )}
      onClick={onClick}
    >
      {/* Image */}
      <div className="aspect-square w-full overflow-hidden bg-muted">
        <img
          src={imageUrl}
          alt={image.filename}
          className="h-full w-full object-cover transition-transform group-hover:scale-105"
        />
      </div>

      {/* Actions overlay */}
      <div className="absolute inset-0 flex items-end justify-end gap-1 bg-gradient-to-t from-black/60 to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100">
        {/* Info button */}
        {showMetadata && (
          <Button
            size="icon"
            variant="secondary"
            className="h-8 w-8"
            onClick={toggleInfo}
          >
            <Info className="h-4 w-4" />
          </Button>
        )}

        {/* Download button */}
        <Button
          size="icon"
          variant="secondary"
          className="h-8 w-8"
          onClick={handleDownload}
        >
          <Download className="h-4 w-4" />
        </Button>

        {/* Delete button */}
        {onDelete && (
          <Button
            size="icon"
            variant="destructive"
            className="h-8 w-8"
            onClick={handleDelete}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Selected indicator */}
      {selected && (
        <div className="absolute right-2 top-2 h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
          <svg
            className="h-4 w-4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )}

      {/* Metadata overlay */}
      {showInfo && showMetadata && (
        <div className="absolute inset-0 flex flex-col gap-1 bg-black/90 p-3 text-xs text-white">
          <div className="font-semibold">Metadata</div>
          <div>Size: {image.dimensions.width}×{image.dimensions.height}</div>
          <div>
            File: {(image.size / 1024).toFixed(1)} KB
          </div>
          <div>Type: {image.type}</div>
          {image.generationSettings && (
            <>
              <div className="mt-2 font-semibold">Generation</div>
              <div className="line-clamp-2">
                Prompt: {image.generationSettings.prompt}
              </div>
              <div>Size: {image.generationSettings.size}</div>
              <div>Model: {image.generationSettings.model}</div>
            </>
          )}
          {image.notes && (
            <>
              <div className="mt-2 font-semibold">Notes</div>
              <div className="line-clamp-2">{image.notes}</div>
            </>
          )}
        </div>
      )}
    </Card>
  );
}
