"use client";

import { useState } from "react";

interface ImageUploadFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (url: string) => void;
}

export function ImageUploadField({
  id,
  label,
  value,
  onChange,
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setUploadError(data.error || "Upload failed.");
        return;
      }
      onChange(data.url);
    } catch {
      setUploadError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-xs font-label uppercase tracking-widest text-on-surface-variant font-semibold"
      >
        {label}
      </label>
      <div className="flex items-center gap-3">
        {value && (
          <img
            src={value}
            alt=""
            className="w-12 h-12 rounded-lg object-cover bg-surface-container border border-outline-variant/30 shrink-0"
          />
        )}
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/..."
          className="flex-1 min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm text-on-surface"
        />
        <label className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-xs font-semibold text-primary cursor-pointer transition-colors">
          <span className="material-symbols-outlined text-base">upload</span>
          {uploading ? "Uploading…" : "Upload"}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/avif"
            onChange={handleFileChange}
            disabled={uploading}
            className="visually-hidden"
          />
        </label>
      </div>
      {uploadError && <p className="text-xs text-error">{uploadError}</p>}
    </div>
  );
}
