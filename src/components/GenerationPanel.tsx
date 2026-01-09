/**
 * GenerationPanel Component
 *
 * Displays generated images with preview and download
 */

import { useState } from "react";
import { Sparkles, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ImageCard } from "./ImageCard";
import { ImagePreview } from "./ImagePreview";
import { useApp } from "@/context/AppContext";
import type { StoredImage } from "@/types/storage.types";

export function GenerationPanel() {
  const { generatedImages, deleteImage, clearAllImages } = useApp();
  const [previewImage, setPreviewImage] = useState<StoredImage | null>(null);

  const handleClearAll = async () => {
    if (generatedImages.length === 0) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete all ${generatedImages.length} generated images? This cannot be undone.`
    );

    if (confirmed) {
      await clearAllImages("generated");
    }
  };

  return (
    <>
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            Generated Images
            <span className="ml-auto text-sm font-normal text-muted-foreground">
              {generatedImages.length} images
            </span>
          </CardTitle>
          {generatedImages.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearAll}
              className="w-fit"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Clear All
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {generatedImages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted mb-4">
                <Sparkles className="h-10 w-10 text-muted-foreground" />
              </div>
              <p className="text-lg font-medium text-muted-foreground mb-2">
                No generated images yet
              </p>
              <p className="text-sm text-muted-foreground max-w-sm">
                Select a reference image, enter a prompt, and click "Generate Images" to get started
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {generatedImages.map((image) => (
                <ImageCard
                  key={image.id}
                  image={image}
                  onClick={() => setPreviewImage(image)}
                  onDelete={() => deleteImage(image.id!)}
                  showMetadata
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Image Preview Modal */}
      <ImagePreview
        image={previewImage}
        open={previewImage !== null}
        onOpenChange={(open) => !open && setPreviewImage(null)}
      />
    </>
  );
}
