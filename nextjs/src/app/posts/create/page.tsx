"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import PostForm from "@/components/PostForm";
import { ApiError, postsApi } from "@/api/post";
import type { ValidationErrors } from "@/types";

export default function CreatePostPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>(
    {},
  );

  const handleCreate = async (values: {
    title: string;
    content: string;
    image: File | null;
  }) => {
    setError("");
    setValidationErrors({});
    try {
      await postsApi.create(values);
      router.push("/posts");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.errors) setValidationErrors(err.errors);
      } else {
        setError("Gagal membuat post baru.");
      }
    }
  };

  return (
    <ProtectedRoute>
      <div className="card bg-base-100 shadow-xl max-w-2xl mx-auto">
        <div className="card-body">
          <h1 className="card-title text-2xl font-bold mb-2">Buat Post Baru</h1>
          <PostForm
            submitLabel="Simpan Post"
            cancelHref="/posts"
            onSubmit={handleCreate}
            error={error}
            validationErrors={validationErrors}
          />
        </div>
      </div>
    </ProtectedRoute>
  );
}
