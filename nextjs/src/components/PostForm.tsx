"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import RichTextEditor from "@/components/RichTextEditor";
import { stripHtml } from "@/lib/postHelpers";
import type { ValidationErrors } from "@/types";

interface PostFormProps {
  initialTitle?: string;
  initialContent?: string;
  initialImageUrl?: string | null;
  submitLabel: string;
  cancelHref: string;
  onSubmit: (values: {
    title: string;
    content: string;
    image: File | null;
  }) => Promise<void>;
  error?: string;
  validationErrors?: ValidationErrors;
}

export default function PostForm({
  initialTitle = "",
  initialContent = "",
  initialImageUrl = null,
  submitLabel,
  cancelHref,
  onSubmit,
  error,
  validationErrors,
}: PostFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [image, setImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialImageUrl);
  const [contentRequiredError, setContentRequiredError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!image) {
      setPreviewUrl(initialImageUrl);
      return;
    }

    const objectUrl = URL.createObjectURL(image);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [image, initialImageUrl]);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setImage(file);
  };

  const handleClearSelectedImage = () => {
    setImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!stripHtml(content)) {
      setContentRequiredError("Konten wajib diisi.");
      return;
    }

    setContentRequiredError("");
    setSubmitting(true);
    try {
      await onSubmit({ title, content, image });
    } finally {
      setSubmitting(false);
    }
  };

  const contentError = contentRequiredError || validationErrors?.content?.[0];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div role="alert" className="alert alert-error text-sm">
          <span>{error}</span>
        </div>
      )}

      <fieldset className="fieldset">
        <legend className="fieldset-legend">Judul</legend>
        <input
          type="text"
          placeholder="Masukkan judul post"
          className={`input input-bordered w-full ${
            validationErrors?.title ? "input-error" : ""
          }`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        {validationErrors?.title && (
          <p className="text-error text-xs mt-1">{validationErrors.title[0]}</p>
        )}
      </fieldset>

      <fieldset className="fieldset">
        <legend className="fieldset-legend">Gambar (Opsional)</legend>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className={`file-input file-input-bordered w-full ${
            validationErrors?.image ? "file-input-error" : ""
          }`}
        />
        {validationErrors?.image && (
          <p className="text-error text-xs mt-1">{validationErrors.image[0]}</p>
        )}

        {previewUrl && (
          <div className="mt-3 space-y-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Preview gambar post"
              className="max-h-64 w-full rounded-box object-cover border border-base-content/10"
            />
            {image && (
              <button
                type="button"
                onClick={handleClearSelectedImage}
                className="btn btn-ghost btn-xs text-error"
              >
                Batalkan gambar baru
              </button>
            )}
          </div>
        )}
      </fieldset>

      <fieldset className="fieldset">
        <legend className="fieldset-legend">Konten</legend>
        <RichTextEditor
          value={content}
          onChange={(html) => {
            setContent(html);
            if (contentRequiredError && stripHtml(html)) {
              setContentRequiredError("");
            }
          }}
          hasError={Boolean(contentError)}
        />
        {contentError && (
          <p className="text-error text-xs mt-1">{contentError}</p>
        )}
      </fieldset>

      <div className="flex justify-end gap-2 pt-2">
        <Link href={cancelHref} className="btn btn-ghost">
          Batal
        </Link>
        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary"
        >
          {submitting ? (
            <span className="loading loading-spinner loading-sm" />
          ) : (
            submitLabel
          )}
        </button>
      </div>
    </form>
  );
}
