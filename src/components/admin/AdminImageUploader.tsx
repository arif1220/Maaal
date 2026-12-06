import { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { api } from '../../api/client';

interface AdminImageUploaderProps {
  label?: string;
  values: string[];
  onChange: (next: string[]) => void;
  multiple?: boolean;
  helpText?: string;
}

export function AdminImageUploader({
  label = 'Upload Image',
  values,
  onChange,
  multiple = false,
  helpText = 'PNG, JPG, WebP or GIF up to 6 MB',
}: AdminImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setError(null);
    setUploading(true);
    try {
      const files = multiple ? Array.from(fileList) : [fileList[0]];
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const res = await api.uploadAdminImage(file);
        if (res.url) {
          uploadedUrls.push(res.url);
        }
      }
      if (uploadedUrls.length > 0) {
        if (multiple) {
          onChange([...values.filter(Boolean), ...uploadedUrls]);
        } else {
          onChange([uploadedUrls[0]]);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload image.');
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const removeAt = (idx: number) => {
    onChange(values.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2.5 border border-[#E6DFD3] bg-[#FAF8F4] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[#1F1A17]">{label}</p>
          <p className="text-[11px] text-[#645A52]">{helpText}</p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-1.5 bg-[#7A1C33] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#92243F]">
          {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5 text-[#F5ECD7]" />}
          <span>{uploading ? 'Uploading...' : multiple ? 'Upload Images' : 'Upload Image'}</span>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            multiple={multiple}
            disabled={uploading}
            onChange={handleFiles}
            className="sr-only"
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      {values.filter(Boolean).length > 0 && (
        <div className="flex flex-wrap gap-2.5 pt-1">
          {values.filter(Boolean).map((url, idx) => (
            <div key={`${url}-${idx}`} className="group relative h-20 w-20 overflow-hidden border border-[#D8CEBE] bg-white">
              <img src={url} alt={`Uploaded preview ${idx + 1}`} className="h-full w-full object-contain p-0.5" />
              {idx === 0 && multiple && (
                <span className="absolute bottom-0 left-0 border-t border-r border-[#D8CEBE] bg-white/95 px-1.5 py-0.5 text-[9px] font-semibold text-[#7A1C33]">
                  Primary
                </span>
              )}
              <button
                type="button"
                onClick={() => removeAt(idx)}
                aria-label={`Remove image ${idx + 1}`}
                className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center border border-[#D8CEBE] bg-white/90 text-[#1F1A17] opacity-90 hover:border-red-700 hover:bg-red-700 hover:text-white"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
