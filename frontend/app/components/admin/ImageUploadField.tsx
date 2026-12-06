import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle } from "lucide-react";
import { getApiBaseUrl } from "../../api/client.ts";
import { uploadAdminMedia } from "../../api/owner.ts";
import { Button } from "../ui/button.tsx";
import { Input } from "../ui/input.tsx";
import { Label } from "../ui/label.tsx";

interface ImageUploadFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
}

export function ImageUploadField({
  id,
  label,
  value,
  onChange,
  disabled = false,
  error,
}: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFile = async (file?: File) => {
    if (!file) return;
    setUploadError(null);
    if (!(["image/png", "image/jpeg"].includes(file.type))) {
      setUploadError("Choose a PNG or JPEG image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image must be 5 MB or smaller.");
      return;
    }
    setUploading(true);
    try {
      const result = await uploadAdminMedia(file);
      onChange(new URL(result.url, getApiBaseUrl()).toString());
    } catch (cause) {
      setUploadError(
        cause instanceof Error ? cause.message : "Image upload failed.",
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex flex-wrap gap-2">
        <Input
          id={id}
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="https://... or /api/v1/public/media/..."
          disabled={disabled || uploading}
          aria-invalid={Boolean(error || uploadError)}
          aria-describedby={error
            ? `${id}-error`
            : uploadError
            ? `${id}-upload-error`
            : undefined}
        />
        <Button
          type="button"
          variant="outline"
          disabled={disabled || uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploading
            ? <LoaderCircle className="animate-spin" />
            : <ImagePlus />}
          {uploading ? "Uploading…" : "Upload Image"}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg"
          className="hidden"
          tabIndex={-1}
          aria-hidden="true"
          disabled={disabled || uploading}
          onChange={(event) => {
            void handleFile(event.currentTarget.files?.[0]);
            event.currentTarget.value = "";
          }}
        />
      </div>
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      {uploadError && (
        <p
          id={`${id}-upload-error`}
          className="text-sm text-destructive"
          role="alert"
        >
          {uploadError}
        </p>
      )}
      {value && (
        <img
          src={value}
          alt={`${label} preview`}
          className="mt-2 max-h-40 max-w-full rounded-md border object-contain"
        />
      )}
    </div>
  );
}
