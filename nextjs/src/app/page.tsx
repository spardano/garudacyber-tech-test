"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function HomePage() {
  const { token, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      router.replace(token ? "/posts" : "/login");
    }
  }, [isLoading, token, router]);

  return (
    <div className="flex justify-center items-center py-20">
      <span className="loading loading-spinner loading-lg text-primary" />
    </div>
  );
}
