"use client";

import { CldUploadWidget } from "next-cloudinary";
import { UploadCloud, X } from "lucide-react";
import { Button } from "./button";
import Image from "next/image";

interface ImageUploaderProps {
  avatarUrl?: string;
  setAvatarUrl?: (url: string) => void;
  onUpload?: (url: string) => void;
  onChange: (value: string) => void;
  multiple?: boolean;
  isLoading?: boolean;
}

interface CloudinaryResult {
  public_id: string;
  secure_url: string;
}

export function ImageUploader({
  avatarUrl,
  setAvatarUrl,
  onUpload,
  onChange,
  isLoading,
}: ImageUploaderProps) {
  const handleRemove = () => {
    if (setAvatarUrl) {
      setAvatarUrl("");
    }
    onChange("");
  };

  return (
    <div className="space-y-4">
      {avatarUrl ? (
        <div className="relative group">
          <div className="relative w-full h-64 rounded-md overflow-hidden">
            <Image
              src={avatarUrl}
              alt="Uploaded image"
              className="object-cover"
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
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
        <CldUploadWidget
          uploadPreset="i1cgdpx9"
          options={{
            sources: ["local"],
            multiple: false,
            maxFiles: 5,
          }}
          onSuccess={(result) => {
            if (result.event !== "success") return;
            const info = result.info as CloudinaryResult;
            const url = info.secure_url;
            if (setAvatarUrl) setAvatarUrl(url);
            onChange(url);
            onUpload?.(url);
          }}
        >
          {({ open }) => (
            <div className="flex space-x-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1 flex flex-row font-semibold items-center justify-center gap-2 p-12 rounded-lg border border-dashed border-gray-700"
                onClick={() => open()}
                disabled={isLoading}
              >
                <UploadCloud className="h-20 w-20 text-gray-400" />
                <p className="text-lg text-gray-600">Upload an Image</p>
              </Button>
            </div>
          )}
        </CldUploadWidget>
      )}
    </div>
  );
}
