"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { assetUrl, IS_STATIC_DEMO } from "@/lib/default-data";
import { loginAdminApi } from "@/lib/cms-client";

interface AdminLoginProps {
  brandName: string;
  logoUrl: string;
  onDemoLogin?: (user: { name: string; email: string }) => void;
}

export function AdminLogin({
  brandName,
  logoUrl,
  onDemoLogin,
}: AdminLoginProps) {
  const router = useRouter();
  const [email, setEmail] = useState("admin@laspalmas.la");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const result = await loginAdminApi(email, password);
      if (!result.ok || !result.user) {
        setError(result.error || "Sign-in failed.");
        return;
      }
      if (IS_STATIC_DEMO && onDemoLogin) {
        onDemoLogin(result.user);
      } else {
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3 mb-4">
            <img
              src={assetUrl(logoUrl)}
              alt={`${brandName} Logo`}
              className="h-10 w-auto object-contain"
            />
            <span className="font-headline text-2xl font-bold tracking-tighter text-[#004B5F]">
              {brandName}
            </span>
          </Link>
          <p className="font-label text-xs uppercase tracking-[0.25em] text-secondary font-bold">
            Studio Management &amp; CMS
          </p>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl shadow-lg border border-outline-variant/20 overflow-hidden">
          <div className="h-1.5 w-full barber-stripe" aria-hidden="true" />
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            <div>
              <h1 className="font-headline text-3xl font-bold text-primary">
                Admin Sign In
              </h1>
              <p className="text-sm text-on-surface-variant mt-1">
                Manage website copy, service architecture, staff bios, and bookings.
              </p>
            </div>

            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-label uppercase tracking-widest text-on-surface-variant font-semibold mb-2"
              >
                Email
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                required
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[48px] px-4 py-3 rounded-lg bg-surface-container-low border border-outline-variant/60 text-on-surface text-base"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-label uppercase tracking-widest text-on-surface-variant font-semibold"
                >
                  Password
                </label>
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-label font-semibold text-primary-container hover:text-primary cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <input
                id="admin-password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter studio password"
                className="w-full min-h-[48px] px-4 py-3 rounded-lg bg-surface-container-low border border-outline-variant/60 text-on-surface text-base"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-error-container text-on-error-container text-sm font-medium"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-6 bg-gradient-to-br from-primary to-primary-container text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all disabled:opacity-60 cursor-pointer"
            >
              {submitting ? "Signing In…" : "Enter Studio CMS"}
            </button>

            <div className="pt-4 border-t border-outline-variant/20 text-xs text-on-surface-variant space-y-1">
              <p className="font-semibold text-primary">Local Demo Credentials</p>
              <p>
                Email: <code className="bg-surface-container-low px-1.5 py-0.5 rounded">admin@laspalmas.la</code>
              </p>
              <p>
                Password: <code className="bg-surface-container-low px-1.5 py-0.5 rounded">laspalmas-admin</code>
              </p>
            </div>
          </form>
        </div>

        <div className="text-center mt-6">
          <Link
            href="/"
            className="text-xs font-label uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors"
          >
            ← Return to Las Palmas Website
          </Link>
        </div>
      </div>
    </div>
  );
}
