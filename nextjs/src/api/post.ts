import type {
  AuthResponse,
  PaginatedPosts,
  PostResponse,
  ValidationErrors,
} from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

/**
 * Error cutom
 */
export class ApiError extends Error {
  status: number;
  errors?: ValidationErrors;

  constructor(message: string, status: number, errors?: ValidationErrors) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

/**
 * Function ini adalah wrapper reusable, untuk meng-otomatiskan
 * penyisipan Bearer Token, header JSON, dan handle error
 * @param endpoint
 * @param options
 * @returns
 */
export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (
    !headers.has("Content-Type") &&
    options.body &&
    !(options.body instanceof FormData)
  ) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth:unauthorized"));
    }

    throw new ApiError(
      data?.message || `Request gagal (${response.status})`,
      response.status,
      data?.errors,
    );
  }

  return data as T;
}

export const authApi = {
  register(payload: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
  }) {
    return apiFetch<AuthResponse>("/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  login(payload: { email: string; password: string }) {
    return apiFetch<AuthResponse>("/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  logout() {
    return apiFetch<{ message: string }>("/logout", {
      method: "POST",
    });
  },
};

export const postsApi = {
  list(page = 1) {
    return apiFetch<PaginatedPosts>(`/posts?page=${page}`);
  },

  get(id: number | string) {
    return apiFetch<PostResponse>(`/posts/${id}`);
  },

  create(payload: { title: string; content: string; image?: File | null }) {
    const formData = new FormData();
    formData.append("title", payload.title);
    formData.append("content", payload.content);
    if (payload.image) {
      formData.append("image", payload.image);
    }

    return apiFetch<PostResponse>("/posts", {
      method: "POST",
      body: formData,
    });
  },

  update(
    id: number | string,
    payload: { title: string; content: string; image?: File | null },
  ) {
    const formData = new FormData();
    formData.append("_method", "PUT");
    formData.append("title", payload.title);
    formData.append("content", payload.content);
    if (payload.image) {
      formData.append("image", payload.image);
    }

    return apiFetch<PostResponse>(`/posts/${id}`, {
      method: "POST",
      body: formData,
    });
  },

  remove(id: number | string) {
    return apiFetch<{ message: string }>(`/posts/${id}`, {
      method: "DELETE",
    });
  },
};
