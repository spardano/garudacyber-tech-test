export interface User {
  id: number;
  name: string;
  email: string;
  created_at?: string;
  updated_at?: string;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  image?: string | null;
  image_url?: string | null;
  user_id: number;
  user?: {
    id: number;
    name: string;
  };
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}

export interface PaginatedPosts {
  data: Post[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface PostResponse {
  message?: string;
  data: Post;
}

export type ValidationErrors = Record<string, string[]>;
