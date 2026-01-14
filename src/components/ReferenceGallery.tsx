/**
 * ReferenceGallery Component
 *
 * Displays style reference images (display-only, no selection needed)
 * All presets are automatically combined into a composite for generation
 */

import { ImageIcon, Layers } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useApp } from "@/context/AppContext";
import * as imageService from "@/services/image.service";

export function ReferenceGallery() {
  const {
    referenceImages,
    compositeImage,
    compositeLoading,
  } = useApp();

  // Filter to show only preset images
  const presetImages = referenceImages.filter((img) =>
    img.filename.startsWith("preset-")
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5" />
          Style Reference
          <span className="ml-auto text-sm font-normal text-muted-foreground">
            {presetImages.length} preset images
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Composite Preview */}
        {compositeImage && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Layers className="h-4 w-4" />
              <span>Combined style reference (used for all generations)</span>
            </div>
            <div className="aspect-square rounded-lg overflow-hidden border bg-muted">
              <img
                src={imageService.restoreDataPrefix(
                  compositeImage.thumbnail || compositeImage.data,
                  compositeImage.mimeType
                )}
                alt="Combined style reference"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}

        {compositeLoading && (
          <div className="flex items-center justify-center py-4">
            <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <span className="text-sm text-muted-foreground">
              Creating style reference...
            </span>
          </div>
        )}

        {/* Individual Preset Gallery */}
        <div className="space-y-2">
          <div className="text-sm text-muted-foreground">
            Individual preset images
          </div>
          {presetImages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted mb-3">
                <ImageIcon className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">
                Loading preset images...
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-5 gap-2">
              {presetImages.map((image) => (
                <div
                  key={image.id}
                  className="aspect-square rounded-md overflow-hidden border"
                >
                  <img
                    src={imageService.restoreDataPrefix(
                      image.thumbnail || image.data,
                      image.mimeType
                    )}
                    alt={image.filename}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info text */}
        <p className="text-xs text-muted-foreground">
          All preset images are automatically combined into a single style
          reference for consistent art generation. Just enter a prompt and
          generate!
        </p>
      </CardContent>
    </Card>
  );
}
