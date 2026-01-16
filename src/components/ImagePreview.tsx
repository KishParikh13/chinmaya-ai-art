/**
 * ImagePreview Component
 *
 * Modal dialog for viewing full-size images with metadata
 */

import { useState } from "react";
import { Download, X, FileImage, Loader2, Edit3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { StoredImage } from "@/types/storage.types";
import * as imageService from "@/services/image.service";
import { format } from "date-fns";
import { toast } from "sonner";
import { SVGEditor } from "./SVGEditor";

interface ImagePreviewProps {
  image: StoredImage | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ImagePreview({ image, open, onOpenChange }: ImagePreviewProps) {
  const [isConvertingSVG, setIsConvertingSVG] = useState(false);
  const [svgEditorOpen, setSvgEditorOpen] = useState(false);
  const [svgString, setSvgString] = useState<string | null>(null);
  const [isLoadingSvgEditor, setIsLoadingSvgEditor] = useState(false);

  if (!image) return null;

  const imageUrl = imageService.restoreDataPrefix(image.data, image.mimeType);

  const handleDownload = () => {
    const filename = image.filename || "image.png";
    imageService.downloadBase64Image(image.data, filename);
  };

  const handleExportSVG = async (preset: typeof imageService.SVG_PRESETS[number]) => {
    setIsConvertingSVG(true);
    try {
      const filename = image.filename || "image.png";
      await imageService.downloadImageAsSVG(image.data, filename, preset.name);
      toast.success(`Exported as SVG (${preset.label})`);
    } catch (error) {
      console.error("SVG conversion failed:", error);
      toast.error("Failed to convert image to SVG");
    } finally {
      setIsConvertingSVG(false);
    }
  };

  const handleOpenSvgEditor = async () => {
    setIsLoadingSvgEditor(true);
    try {
      // Convert to SVG first
      const svg = await imageService.convertToSVG(image.data, "default");
      setSvgString(svg);
      setSvgEditorOpen(true);
    } catch (error) {
      console.error("Failed to convert to SVG:", error);
      toast.error("Failed to prepare SVG editor");
    } finally {
      setIsLoadingSvgEditor(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>{image.filename}</DialogTitle>
        </DialogHeader>

        {/* Image */}
        <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-muted">
          <img
            src={imageUrl}
            alt={image.filename}
            className="h-full w-full object-contain"
          />
        </div>

        {/* Metadata */}
        <div className="grid gap-4 text-sm">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="font-medium text-muted-foreground">Dimensions</div>
              <div>
                {image.dimensions.width} × {image.dimensions.height}
              </div>
            </div>
            <div>
              <div className="font-medium text-muted-foreground">File Size</div>
              <div>{(image.size / 1024).toFixed(1)} KB</div>
            </div>
            <div>
              <div className="font-medium text-muted-foreground">Type</div>
              <div className="capitalize">{image.type}</div>
            </div>
            <div>
              <div className="font-medium text-muted-foreground">Created</div>
              <div>{format(new Date(image.timestamp), "PPp")}</div>
            </div>
          </div>

          {/* Generation settings */}
          {image.generationSettings && (
            <div>
              <div className="font-medium text-muted-foreground mb-2">
                Generation Settings
              </div>
              <div className="rounded-lg bg-muted p-3 space-y-2">
                <div>
                  <span className="font-medium">Prompt: </span>
                  {image.generationSettings.prompt}
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="font-medium">Size: </span>
                    {image.generationSettings.size}
                  </div>
                  <div>
                    <span className="font-medium">Model: </span>
                    {image.generationSettings.model}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          {image.notes && (
            <div>
              <div className="font-medium text-muted-foreground mb-2">Notes</div>
              <div className="rounded-lg bg-muted p-3">{image.notes}</div>
            </div>
          )}

          {/* Tags */}
          {image.tags && image.tags.length > 0 && (
            <div>
              <div className="font-medium text-muted-foreground mb-2">Tags</div>
              <div className="flex flex-wrap gap-2">
                {image.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="rounded-full bg-primary/10 px-3 py-1 text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            <X className="mr-2 h-4 w-4" />
            Close
          </Button>
          <Button
            variant="outline"
            onClick={handleOpenSvgEditor}
            disabled={isLoadingSvgEditor}
          >
            {isLoadingSvgEditor ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Edit3 className="mr-2 h-4 w-4" />
            )}
            Edit as SVG
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" disabled={isConvertingSVG}>
                {isConvertingSVG ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <FileImage className="mr-2 h-4 w-4" />
                )}
                Export SVG
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {imageService.SVG_PRESETS.map((preset) => (
                <DropdownMenuItem
                  key={preset.name}
                  onClick={() => handleExportSVG(preset)}
                >
                  <div className="flex flex-col">
                    <span className="font-medium">{preset.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {preset.description}
                    </span>
                  </div>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button onClick={handleDownload}>
            <Download className="mr-2 h-4 w-4" />
            Download
          </Button>
        </div>
      </DialogContent>

      {/* SVG Editor Modal */}
      <SVGEditor
        svgString={svgString}
        originalImageData={image.data}
        filename={image.filename || "image.png"}
        open={svgEditorOpen}
        onOpenChange={setSvgEditorOpen}
      />
    </Dialog>
  );
}
