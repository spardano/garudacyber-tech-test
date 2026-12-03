"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/api/post";
import type { ValidationErrors } from "@/types";

export default function RegisterPage() {
  const { token, isLoading, register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>(
    {},
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && token) {
      router.replace("/posts");
    }
  }, [isLoading, token, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setValidationErrors({});
    setSubmitting(true);

    try {
      await register(name, email, password, passwordConfirmation);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.errors) setValidationErrors(err.errors);
      } else {
        setError("Terjadi kesalahan saat registrasi.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex justify-center items-center py-8">
      <div className="card w-full max-w-md bg-base-100 shadow-xl">
        <div className="card-body">
          <h1 className="card-title text-2xl font-bold mb-2">Sign Up</h1>

          {error && (
            <div role="alert" className="alert alert-error text-sm">
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <fieldset className="fieldset">
              <legend className="fieldset-legend">Nama</legend>
              <input
                type="text"
                placeholder="Nama lengkap"
                className={`input input-bordered w-full ${
                  validationErrors.name ? "input-error" : ""
                }`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              {validationErrors.name && (
                <p className="text-error text-xs mt-1">
                  {validationErrors.name[0]}
                </p>
              )}
            </fieldset>

            <fieldset className="fieldset">
              <legend className="fieldset-legend">Email</legend>
              <input
                type="email"
                placeholder="email@example.com"
                className={`input input-bordered w-full ${
                  validationErrors.email ? "input-error" : ""
                }`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              {validationErrors.email && (
                <p className="text-error text-xs mt-1">
                  {validationErrors.email[0]}
                </p>
              )}
            </fieldset>

            <fieldset className="fieldset">
              <legend className="fieldset-legend">Password</legend>
              <input
                type="password"
                placeholder="Minimal 8 karakter"
                className={`input input-bordered w-full ${
                  validationErrors.password ? "input-error" : ""
                }`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
              />
              {validationErrors.password && (
                <p className="text-error text-xs mt-1">
                  {validationErrors.password[0]}
                </p>
              )}
            </fieldset>

            <fieldset className="fieldset">
              <legend className="fieldset-legend">Konfirmasi Password</legend>
              <input
                type="password"
                placeholder="Ulangi password"
                className="input input-bordered w-full"
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                required
                minLength={8}
              />
            </fieldset>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary w-full"
            >
              {submitting ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                "Sign Up"
              )}
            </button>
          </form>

          <p className="text-center text-sm mt-4">
            Sudah punya akun?{" "}
            <Link href="/login" className="link link-primary font-medium">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
