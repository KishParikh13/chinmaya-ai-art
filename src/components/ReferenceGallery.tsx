/**
 * ReferenceGallery Component
 *
 * Displays and manages reference images
 */

import { ImageIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageCard } from "./ImageCard";
import { ImageUploader } from "./ImageUploader";
import { useApp } from "@/context/AppContext";

export function ReferenceGallery() {
  const {
    referenceImages,
    selectedReference,
    referencesUploading,
    uploadReferences,
    selectReference,
    deleteReference,
  } = useApp();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5" />
          Reference Images
          <span className="ml-auto text-sm font-normal text-muted-foreground">
            {referenceImages.length} images
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Uploader */}
        <ImageUploader
          onUpload={uploadReferences}
          uploading={referencesUploading}
        />

        {/* Gallery */}
        {referenceImages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
              <ImageIcon className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">
              No reference images yet
            </p>
            <p className="text-xs text-muted-foreground">
              Upload images or wait for presets to load
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
            {referenceImages.map((image) => (
              <ImageCard
                key={image.id}
                image={image}
                selected={selectedReference?.id === image.id}
                onClick={() => selectReference(image)}
                onDelete={() => deleteReference(image.id!)}
              />
            ))}
          </div>
        )}

        {/* Selection info */}
        {selectedReference && (
          <div className="rounded-lg bg-primary/10 p-3 text-sm">
            <div className="font-medium">Selected Reference</div>
            <div className="text-muted-foreground">
              {selectedReference.filename}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
