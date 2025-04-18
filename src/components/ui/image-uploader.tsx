"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, X, Image as ImageIcon } from "lucide-react";
import { Button } from "./button";
import Image from "next/image";

interface ImageUploaderProps {
  value?: string;
  onChange: (value: string) => void;
  multiple?: boolean;
}

export function ImageUploader({
  value,
  onChange,
  multiple = false,
}: ImageUploaderProps) {
  const [preview, setPreview] = useState<string | null>(value || null);
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      try {
        setIsUploading(true);
        // Create preview
        const previewUrl = URL.createObjectURL(file);
        setPreview(previewUrl);

        await new Promise((resolve) => setTimeout(resolve, 1000));
        onChange(previewUrl);
      } catch (error) {
        console.error("Upload failed:", error);
      } finally {
        setIsUploading(false);
      }
    },
    [onChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".webp"],
    },
    multiple,
    maxFiles: multiple ? 10 : 1,
  });

  const handleRemove = () => {
    setPreview(null);
    onChange("");
  };

  const handleGoogleDriveSelect = () => {
    // Implement Google Drive picker integration
    console.log("Google Drive selection would open here");
    // This would open the Google Picker API in a real implementation
  };

  return (
    <div className="space-y-4">
      {preview ? (
        <div className="relative group">
          <div className="relative w-full h-64 rounded-md overflow-hidden">
            <Image
              src={preview}
              alt="Preview"
              className="w-full h-full object-cover"
              width={400}
              height={300}
            />
            <button
              type="button"
              onClick={handleRemove}
              className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-md p-6 text-center cursor-pointer transition-colors ${
            isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300"
          }`}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center justify-center space-y-2">
            <UploadCloud className="h-10 w-10 text-gray-400" />
            {isDragActive ? (
              <p className="text-sm text-gray-600">Drop the image here</p>
            ) : (
              <>
                <p className="text-sm text-gray-600">
                  Drag & drop an image here, or click to select
                </p>
                <p className="text-xs text-gray-500">
                  Supports: JPEG, PNG, WEBP
                </p>
              </>
            )}
          </div>
        </div>
      )}

      <div className="flex space-x-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => document.getElementById("file-upload")?.click()}
          className="flex-1"
        >
          <ImageIcon className="mr-2 h-4 w-4" />
          Upload from Device
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={handleGoogleDriveSelect}
          className="flex-1"
        >
          <ImageIcon className="mr-2 h-4 w-4" />
          Choose from Drive
        </Button>
      </div>

      {isUploading && (
        <div className="text-sm text-gray-500 text-center">
          Uploading image...
        </div>
      )}
    </div>
  );
}
