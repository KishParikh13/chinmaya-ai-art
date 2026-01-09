/**
 * ImageUploader Component
 *
 * Drag-and-drop file uploader for reference images
 */

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ImageUploaderProps {
  onUpload: (files: File[]) => void;
  uploading?: boolean;
  accept?: Record<string, string[]>;
  maxFiles?: number;
}

export function ImageUploader({
  onUpload,
  uploading = false,
  accept = {
    "image/*": [".png", ".jpg", ".jpeg", ".webp"],
  },
  maxFiles = 10,
}: ImageUploaderProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onUpload(acceptedFiles);
      }
    },
    [onUpload]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxFiles,
    disabled: uploading,
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-6 transition-colors",
        isDragActive
          ? "border-primary bg-primary/5"
          : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50",
        uploading && "cursor-not-allowed opacity-50"
      )}
    >
      <input {...getInputProps()} />

      {uploading ? (
        <>
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium">Uploading images...</p>
            <p className="text-xs text-muted-foreground">Please wait</p>
          </div>
        </>
      ) : isDragActive ? (
        <>
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Upload className="h-6 w-6 text-primary" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium">Drop images here</p>
          </div>
        </>
      ) : (
        <>
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <ImageIcon className="h-6 w-6 text-muted-foreground" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium">
              Drag & drop images here, or click to browse
            </p>
            <p className="text-xs text-muted-foreground">
              PNG, JPG, JPEG, or WEBP (max {maxFiles} files)
            </p>
          </div>
          <Button type="button" variant="secondary" size="sm">
            <Upload className="mr-2 h-4 w-4" />
            Choose Files
          </Button>
        </>
      )}
    </div>
  );
}
