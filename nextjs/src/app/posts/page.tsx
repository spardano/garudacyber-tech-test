"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import Pagination from "@/components/Pagination";
import { useAuth } from "@/context/AuthContext";
import { ApiError, postsApi } from "@/api/post";
import { resolvePostImageUrl, stripHtml } from "@/lib/postHelpers";
import type { Post } from "@/types";

export default function PostsPage() {
  const { user, token } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [postToDelete, setPostToDelete] = useState<Post | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadPosts = useCallback(async (page: number) => {
    setLoading(true);
    setError("");
    try {
      const res = await postsApi.list(page);
      setPosts(res.data);
      setCurrentPage(res.current_page);
      setLastPage(res.last_page);
      setTotal(res.total);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Gagal memuat daftar post.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    let active = true;

    postsApi
      .list(1)
      .then((res) => {
        if (!active) return;
        setPosts(res.data);
        setCurrentPage(res.current_page);
        setLastPage(res.last_page);
        setTotal(res.total);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiError ? err.message : "Gagal memuat daftar post.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const confirmDelete = async () => {
    if (!postToDelete) return;
    setDeleting(true);
    try {
      await postsApi.remove(postToDelete.id);
      setPostToDelete(null);
      const nextPage =
        posts.length === 1 && currentPage > 1 ? currentPage - 1 : currentPage;
      await loadPosts(nextPage);
    } catch (err) {
      setPostToDelete(null);
      setError(err instanceof ApiError ? err.message : "Gagal menghapus post.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Daftar Post</h1>
            <p className="text-sm text-base-content/60">
              Total {total} post tersedia
            </p>
          </div>
          <Link href="/posts/create" className="btn btn-primary btn-sm">
            + Tambah Post
          </Link>
        </div>

        {error && (
          <div role="alert" className="alert alert-error">
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        ) : posts.length === 0 ? (
          <div className="card bg-base-100 shadow-sm">
            <div className="card-body items-center text-center py-12">
              <p className="text-base-content/70">
                Belum ada post. Silakan buat post pertama Anda!
              </p>
              <Link
                href="/posts/create"
                className="btn btn-primary btn-sm mt-2"
              >
                Buat Post
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => {
              const imageUrl = resolvePostImageUrl(post);
              return (
                <article
                  key={post.id}
                  className="card sm:card-side bg-base-100 shadow-sm overflow-hidden"
                >
                  <figure className="relative h-44 sm:h-auto sm:min-h-48 sm:w-48 md:w-56 shrink-0 overflow-hidden bg-base-200">
                    {imageUrl ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imageUrl}
                          alt={post.title}
                          className="w-full h-full sm:absolute sm:inset-0 object-cover"
                        />
                      </>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-base-200 to-base-300 text-base-content/40 p-4">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.5}
                          className="w-9 h-9"
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
                          />
                        </svg>
                        <span className="text-xs font-medium">Tanpa Gambar</span>
                      </div>
                    )}
                  </figure>
                  <div className="card-body">
                    <h2 className="card-title">{post.title}</h2>
                    <p className="text-xs text-base-content/60">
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
                    <p className="line-clamp-3 text-base-content/80 mt-1">
                      {stripHtml(post.content)}
                    </p>

                    <div className="card-actions justify-end mt-4">
                      <Link
                        href={`/posts/${post.id}`}
                        className="btn btn-ghost btn-sm"
                      >
                        Lihat Detail
                      </Link>

                      {user && user.id === post.user_id && (
                        <>
                          <Link
                            href={`/posts/${post.id}/edit`}
                            className="btn btn-warning btn-sm"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => setPostToDelete(post)}
                            className="btn btn-error btn-sm"
                          >
                            Hapus
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <Pagination
          currentPage={currentPage}
          lastPage={lastPage}
          onPageChange={loadPosts}
        />

        {/* Delete Confirmation Modal */}
        <dialog className={`modal ${postToDelete ? "modal-open" : ""}`}>
          <div className="modal-box">
            <h3 className="font-bold text-lg">Konfirmasi Hapus</h3>
            <p className="py-4">
              Apakah Anda yakin ingin menghapus post{" "}
              <span className="font-semibold">
                &ldquo;{postToDelete?.title}&rdquo;
              </span>
              ? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="modal-action">
              <button
                type="button"
                className="btn btn-ghost"
                disabled={deleting}
                onClick={() => setPostToDelete(null)}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn btn-error"
                disabled={deleting}
                onClick={confirmDelete}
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
            <button type="button" onClick={() => setPostToDelete(null)}>
              close
            </button>
          </form>
        </dialog>
      </div>
    </ProtectedRoute>
  );
}
