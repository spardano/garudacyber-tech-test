"use client";
import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, token, isLoading, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await logout();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="navbar bg-base-100 shadow-sm px-4 sm:px-8">
      <div className="flex-1">
        <Link
          href={token ? "/posts" : "/login"}
          className="btn btn-ghost text-xl font-bold"
        >
          Tech Test - Sakti Pardano
        </Link>
      </div>

      {!isLoading && (
        <div className="flex items-center gap-2">
          {token && user ? (
            <>
              <span className="hidden sm:inline-flex badge badge-ghost badge-lg">
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={signingOut}
                className="btn btn-outline btn-error btn-sm"
              >
                {signingOut ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  "Sign Out"
                )}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm">
                Sign In
              </Link>
              <Link href="/register" className="btn btn-primary btn-sm">
                Sign Up
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
