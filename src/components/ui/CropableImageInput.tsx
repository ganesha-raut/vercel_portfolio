'use client';

import { useState, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import ImageCropDialog from '@/components/ui/ImageCropDialog';
import { CropIcon } from 'lucide-react';

interface CropableImageInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  aspectRatio?: number; // e.g., 1 for square, 16/9 for widescreen, undefined for free
  cropTitle?: string;
  className?: string;
  preview?: boolean; // whether to show a small preview below
  previewClassName?: string; // custom class for the preview container
  required?: boolean;
}

export default function CropableImageInput({
  value,
  onChange,
  placeholder = 'https://example.com/image.jpg',
  aspectRatio,
  cropTitle = 'Crop Image',
  className = 'bg-input border-border',
  preview = true,
  previewClassName = 'mt-2 rounded-lg overflow-hidden h-24',
  required = false,
}: CropableImageInputProps) {
  const [cropOpen, setCropOpen] = useState(false);

  const handleCropComplete = useCallback(
    (croppedBase64: string) => {
      onChange(croppedBase64);
    },
    [onChange]
  );

  const openCrop = useCallback(() => {
    if (!value) return; // Can't crop if no image
    setCropOpen(true);
  }, [value]);

  return (
    <div className="space-y-1">
      <div className="flex gap-2">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={className}
          required={required}
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="shrink-0 border-violet-500/30 text-violet-500 hover:bg-violet-500/10 hover:text-violet-400"
          onClick={openCrop}
          disabled={!value}
          title="Crop image"
        >
          <CropIcon className="w-4 h-4" />
        </Button>
      </div>

      {preview && value && (
        <div className={previewClassName}>
          <img
            src={value}
            alt="Preview"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
      )}

      <ImageCropDialog
        open={cropOpen}
        onOpenChange={setCropOpen}
        imageSrc={value}
        onCropComplete={handleCropComplete}
        aspectRatio={aspectRatio}
        title={cropTitle}
      />
    </div>
  );
}
