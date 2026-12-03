"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import PostForm from "@/components/PostForm";
import { useAuth } from "@/context/AuthContext";
import { ApiError, postsApi } from "@/api/post";
import { resolvePostImageUrl } from "@/lib/postHelpers";
import type { Post, ValidationErrors } from "@/types";

function EditPostContent() {
  const { id } = useParams<{ id: string }>();
  const { user, token } = useAuth();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>(
    {},
  );

  useEffect(() => {
    if (!token) return;

    let active = true;

    postsApi
      .get(id)
      .then((res) => {
        if (!active) return;
        if (user && res.data.user_id !== user.id) {
          setLoadError("Anda tidak memiliki akses untuk mengedit post ini.");
          return;
        }
        setPost(res.data);
      })
      .catch((err) => {
        if (active) {
          setLoadError(
            err instanceof ApiError ? err.message : "Gagal memuat data post.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, token, user]);

  const handleUpdate = async (values: {
    title: string;
    content: string;
    image: File | null;
  }) => {
    setSubmitError("");
    setValidationErrors({});
    try {
      await postsApi.update(id, values);
      router.push(`/posts/${id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setSubmitError(err.message);
        if (err.errors) setValidationErrors(err.errors);
      } else {
        setSubmitError("Gagal memperbarui post.");
      }
    }
  };

  return (
    <ProtectedRoute>
      {loading ? (
        <div className="flex justify-center py-20">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      ) : loadError || !post ? (
        <div className="space-y-4 max-w-2xl mx-auto">
          <div role="alert" className="alert alert-error">
            <span>{loadError || "Post tidak ditemukan."}</span>
          </div>
          <Link href="/posts" className="btn btn-ghost btn-sm">
            « Kembali ke Daftar Post
          </Link>
        </div>
      ) : (
        <div className="card bg-base-100 shadow-xl max-w-2xl mx-auto">
          <div className="card-body">
            <h1 className="card-title text-2xl font-bold mb-2">Edit Post</h1>
            <PostForm
              initialTitle={post.title}
              initialContent={post.content}
              initialImageUrl={resolvePostImageUrl(post)}
              submitLabel="Simpan Perubahan"
              cancelHref={`/posts/${id}`}
              onSubmit={handleUpdate}
              error={submitError}
              validationErrors={validationErrors}
            />
          </div>
        </div>
      )}
    </ProtectedRoute>
  );
}

export default function EditPostPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      }
    >
      <EditPostContent />
    </Suspense>
  );
}
