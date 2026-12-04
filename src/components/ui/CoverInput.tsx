'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Link2, Loader2, Trash2, Upload } from 'lucide-react';
import { ApiClientError, uploadCoverFile } from '@/lib/api-client';
import { CoverImage } from './CoverImage';

interface CoverInputProps {
  value: string;
  onChange: (nextValue: string) => void;
  error?: string;
}

type CoverMode = 'upload' | 'url';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
const MAX_BYTES = 5 * 1024 * 1024;

export function CoverInput({ value, onChange, error }: CoverInputProps) {
  const [mode, setMode] = useState<CoverMode>(() =>
    value && !value.startsWith('/uploads/') ? 'url' : 'upload'
  );
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (value?.startsWith('/uploads/')) {
      setMode('upload');
    } else if (value && (value.startsWith('http://') || value.startsWith('https://'))) {
      setMode('url');
    }
  }, [value]);

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError('Only JPEG, PNG, WebP, or GIF images are allowed.');
      return;
    }

    if (file.size > MAX_BYTES) {
      setUploadError('Image file size must be 5MB or less.');
      return;
    }

    setIsUploading(true);
    try {
      const uploaded = await uploadCoverFile(file);
      onChange(uploaded.url);
    } catch (err) {
      const message =
        err instanceof ApiClientError ? err.message : 'Failed to upload cover image.';
      setUploadError(message);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="block text-sm font-medium text-slate-700">Book Cover (Optional)</span>
        <div
          role="tablist"
          aria-label="Cover input mode"
          className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-medium"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'upload'}
            onClick={() => {
              setUploadError(null);
              setMode('upload');
            }}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 transition-colors ${
              mode === 'upload'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Upload className="h-3.5 w-3.5" />
            Upload File
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'url'}
            onClick={() => {
              setUploadError(null);
              setMode('url');
            }}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 transition-colors ${
              mode === 'url'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Link2 className="h-3.5 w-3.5" />
            Image URL
          </button>
        </div>
      </div>

      <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
        <CoverImage src={value} alt="Book cover preview" className="h-24 w-16 shrink-0" />

        <div className="min-w-0 flex-1 space-y-2">
          {mode === 'upload' ? (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) => void handleFileSelected(e.target.files?.[0])}
                className="hidden"
                id="book-cover-file-input"
              />
              <label
                htmlFor="book-cover-file-input"
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-3 text-center transition-colors ${
                  isUploading
                    ? 'border-indigo-300 bg-indigo-50/50'
                    : 'border-slate-300 bg-white hover:border-indigo-400 hover:bg-indigo-50/30'
                }`}
              >
                {isUploading ? (
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-indigo-700">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Uploading cover...
                  </span>
                ) : (
                  <>
                    <span className="text-xs font-medium text-slate-700">
                      Click to choose a cover image
                    </span>
                    <span className="mt-0.5 text-[11px] text-slate-500">
                      JPEG, PNG, WebP or GIF up to 5MB
                    </span>
                  </>
                )}
              </label>
              {value && value.startsWith('/uploads/') && (
                <p className="mt-1.5 truncate text-xs text-emerald-700">
                  Uploaded: <span className="font-mono">{value}</span>
                </p>
              )}
            </div>
          ) : (
            <div>
              <label htmlFor="book-cover-url-input" className="sr-only">
                Cover Image URL
              </label>
              <input
                id="book-cover-url-input"
                type="url"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="https://example.com/book-cover.jpg"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Paste a direct image link starting with http:// or https://
              </p>
            </div>
          )}

          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove cover
            </button>
          )}
        </div>
      </div>

      {(uploadError || error) && (
        <p className="text-xs text-rose-600">{uploadError || error}</p>
      )}
    </div>
  );
}
