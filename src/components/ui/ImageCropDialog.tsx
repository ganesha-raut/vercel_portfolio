'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import ReactCrop, { type Crop, type PixelCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Check, X, Loader2, CropIcon, AlertCircle } from 'lucide-react';
import { API } from '@/lib/api-config';

interface ImageCropDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  imageSrc: string;
  onCropComplete: (croppedBase64: string) => void;
  aspectRatio?: number; // e.g., 1 for square, 16/9 for widescreen, undefined for free
  title?: string;
}

export default function ImageCropDialog({
  open,
  onOpenChange,
  imageSrc,
  onCropComplete,
  aspectRatio,
  title = 'Crop Image',
}: ImageCropDialogProps) {
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const imgRef = useRef<HTMLImageElement>(null);
  const [processing, setProcessing] = useState(false);
  const [resolvedSrc, setResolvedSrc] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // When the dialog opens or imageSrc changes, resolve the image source.
  // For external URLs, fetch through proxy to avoid CORS canvas taint.
  useEffect(() => {
    if (!open || !imageSrc) {
      setResolvedSrc('');
      return;
    }

    // If already a data URL, use directly
    if (imageSrc.startsWith('data:')) {
      setResolvedSrc(imageSrc);
      setError(null);
      return;
    }

    // For external URLs, fetch through proxy to get base64
    let cancelled = false;
    setLoading(true);
    setError(null);

    const fetchImage = async () => {
      try {
        const res = await fetch(API.IMAGE_PROXY(imageSrc));
        const data = await res.json();
        if (cancelled) return;

        if (data.dataUrl) {
          setResolvedSrc(data.dataUrl);
        } else {
          // Proxy failed - try using the URL directly as fallback
          setResolvedSrc(imageSrc);
          setError('Could not fetch image for cropping. CORS may prevent saving the cropped result.');
        }
      } catch {
        if (cancelled) return;
        // Fallback to direct URL
        setResolvedSrc(imageSrc);
        setError('Could not fetch image for cropping. CORS may prevent saving the cropped result.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchImage();
    return () => { cancelled = true; };
  }, [open, imageSrc]);

  const onImageLoad = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      const { width, height } = e.currentTarget;
      // Initialize crop to cover 80% of the image, centered
      let cropWidth = width * 0.8;
      let cropHeight: number;

      if (aspectRatio) {
        cropHeight = cropWidth / aspectRatio;
        // If crop height exceeds image height, adjust
        if (cropHeight > height * 0.8) {
          cropHeight = height * 0.8;
          cropWidth = cropHeight * aspectRatio;
        }
      } else {
        cropHeight = height * 0.8;
      }

      const x = (width - cropWidth) / 2;
      const y = (height - cropHeight) / 2;

      setCrop({
        unit: '%',
        x: (x / width) * 100,
        y: (y / height) * 100,
        width: (cropWidth / width) * 100,
        height: (cropHeight / height) * 100,
      });
    },
    [aspectRatio]
  );

  const handleCrop = useCallback(async () => {
    if (!completedCrop || !imgRef.current) return;
    setProcessing(true);
    try {
      const image = imgRef.current;
      const canvas = document.createElement('canvas');
      const scaleX = image.naturalWidth / image.width;
      const scaleY = image.naturalHeight / image.height;

      canvas.width = completedCrop.width * scaleX;
      canvas.height = completedCrop.height * scaleY;

      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('No canvas context');

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      ctx.drawImage(
        image,
        completedCrop.x * scaleX,
        completedCrop.y * scaleY,
        completedCrop.width * scaleX,
        completedCrop.height * scaleY,
        0,
        0,
        canvas.width,
        canvas.height
      );

      const base64 = canvas.toDataURL('image/jpeg', 0.92);
      onCropComplete(base64);
      onOpenChange(false);
    } catch (err) {
      console.error('Crop failed:', err);
      // If canvas is tainted, try the proxy approach
      if (err instanceof DOMException && err.name === 'SecurityError') {
        setError('Cannot crop this image due to cross-origin restrictions. Try saving the image locally first, then upload as a data URL.');
      }
    } finally {
      setProcessing(false);
    }
  }, [completedCrop, onCropComplete, onOpenChange]);

  // Reset state when dialog closes
  const handleOpenChange = useCallback(
    (newOpen: boolean) => {
      if (!newOpen) {
        setCrop(undefined);
        setCompletedCrop(undefined);
        setError(null);
        setResolvedSrc('');
      }
      onOpenChange(newOpen);
    },
    [onOpenChange]
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Drag to reposition. Resize from any corner or edge to adjust the crop area precisely.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center justify-center bg-muted/30 rounded-lg p-2 min-h-[200px]">
          {loading ? (
            <div className="flex flex-col items-center gap-2 py-12">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Loading image...</p>
            </div>
          ) : resolvedSrc ? (
            <ReactCrop
              crop={crop}
              onChange={(c) => setCrop(c)}
              onComplete={(c) => setCompletedCrop(c)}
              aspect={aspectRatio}
            >
              <img
                ref={imgRef}
                src={resolvedSrc}
                alt="Crop preview"
                onLoad={onImageLoad}
                className="max-w-full max-h-[60vh] object-contain"
              />
            </ReactCrop>
          ) : (
            <p className="text-sm text-muted-foreground py-12">No image to display</p>
          )}
        </div>

        {aspectRatio && (
          <p className="text-xs text-muted-foreground text-center">
            <CropIcon className="w-3 h-3 inline mr-1" />
            Aspect ratio is locked ({aspectRatio === 1 ? '1:1 Square' : aspectRatio === 16/9 ? '16:9 Widescreen' : `${aspectRatio}`})
          </p>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="secondary"
            onClick={() => onOpenChange(false)}
            disabled={processing}
          >
            <X className="w-4 h-4 mr-1" /> Cancel
          </Button>
          <Button
            onClick={handleCrop}
            disabled={!completedCrop || processing || loading}
            className="bg-gradient-to-r from-violet-600 to-cyan-600 text-white"
          >
            {processing ? (
              <Loader2 className="w-4 h-4 mr-1 animate-spin" />
            ) : (
              <Check className="w-4 h-4 mr-1" />
            )}
            Crop &amp; Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
