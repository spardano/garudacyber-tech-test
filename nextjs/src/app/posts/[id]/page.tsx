"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { ApiError, postsApi } from "@/api/post";
import { resolvePostImageUrl, sanitizeHtml } from "@/lib/postHelpers";
import type { Post } from "@/types";

function PostDetailContent() {
  const { id } = useParams<{ id: string }>();
  const { user, token } = useAuth();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // ambil halaman pertama hanya jika setelah token tersedia
  useEffect(() => {
    if (!token) return;

    let active = true;

    postsApi
      .get(id)
      .then((res) => {
        if (active) setPost(res.data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof ApiError ? err.message : "Gagal memuat detail post.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, token]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await postsApi.remove(id);
      router.push("/posts");
    } catch (err) {
      setShowDeleteModal(false);
      setError(err instanceof ApiError ? err.message : "Gagal menghapus post.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <ProtectedRoute>
      {loading ? (
        <div className="flex justify-center py-20">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      ) : error || !post ? (
        <div className="space-y-4">
          <div role="alert" className="alert alert-error">
            <span>{error || "Post tidak ditemukan."}</span>
          </div>
          <Link href="/posts" className="btn btn-ghost btn-sm">
            « Kembali ke Daftar Post
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <Link href="/posts" className="btn btn-ghost btn-sm">
            « Kembali ke Daftar Post
          </Link>

          <article className="card bg-base-100 shadow-xl overflow-hidden">
            {resolvePostImageUrl(post) && (
              <figure className="max-h-96 overflow-hidden bg-base-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolvePostImageUrl(post) ?? undefined}
                  alt={post.title}
                  className="w-full max-h-96 object-cover"
                />
              </figure>
            )}
            <div className="card-body space-y-4">
              <div>
                <h1 className="text-3xl font-bold">{post.title}</h1>
                <p className="text-sm text-base-content/60 mt-2">
                  Oleh{" "}
                  <span className="font-semibold">
                    {post.user?.name || "Unknown"}
                  </span>{" "}
                  •{" "}
                  {new Date(post.created_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>

              <div className="divider my-0" />

              <div
                className="rich-content leading-relaxed text-base-content/90"
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(post.content),
                }}
              />

              {user && user.id === post.user_id && (
                <div className="card-actions justify-end pt-4">
                  <Link
                    href={`/posts/${post.id}/edit`}
                    className="btn btn-warning btn-sm"
                  >
                    Edit Post
                  </Link>
                  <button
                    type="button"
                    onClick={() => setShowDeleteModal(true)}
                    className="btn btn-error btn-sm"
                  >
                    Hapus Post
                  </button>
                </div>
              )}
            </div>
          </article>

          <dialog className={`modal ${showDeleteModal ? "modal-open" : ""}`}>
            <div className="modal-box">
              <h3 className="font-bold text-lg">Konfirmasi Hapus</h3>
              <p className="py-4">
                Apakah Anda yakin ingin menghapus post{" "}
                <span className="font-semibold">
                  &ldquo;{post.title}&rdquo;
                </span>
                ?
              </p>
              <div className="modal-action">
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={deleting}
                  onClick={() => setShowDeleteModal(false)}
                >
                  Batal
                </button>
                <button
                  type="button"
                  className="btn btn-error"
                  disabled={deleting}
                  onClick={handleDelete}
                >
                  {deleting ? (
                    <span className="loading loading-spinner loading-sm" />
                  ) : (
                    "Hapus"
                  )}
                </button>
              </div>
            </div>
            <form method="dialog" className="modal-backdrop">
              <button type="button" onClick={() => setShowDeleteModal(false)}>
                close
              </button>
            </form>
          </dialog>
        </div>
      )}
    </ProtectedRoute>
  );
}

export default function PostDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      }
    >
      <PostDetailContent />
    </Suspense>
  );
}
