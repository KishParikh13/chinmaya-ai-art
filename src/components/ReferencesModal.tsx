/**
 * ReferencesModal Component
 *
 * Modal showing all reference images used for style generation
 */

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useApp } from "@/context/AppContext";
import * as imageService from "@/services/image.service";

interface ReferencesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReferencesModal({ open, onOpenChange }: ReferencesModalProps) {
  const { referenceImages, compositeImage } = useApp();

  // Filter to show only preset images
  const presetImages = referenceImages.filter((img) =>
    img.filename.startsWith("preset-")
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Style References</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Combined composite preview */}
          {compositeImage && (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Combined reference (used for generation)
              </p>
              <div className="aspect-square max-w-xs mx-auto rounded-lg overflow-hidden border bg-muted">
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

          {/* Individual preset images */}
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Individual reference images ({presetImages.length})
            </p>
            <div className="grid grid-cols-5 gap-2">
              {presetImages.map((image) => (
                <div
                  key={image.id}
                  className="aspect-square rounded-lg overflow-hidden border bg-muted"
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
          </div>

          <p className="text-xs text-muted-foreground text-center">
            All reference images are automatically combined to create a consistent style for your generations.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
