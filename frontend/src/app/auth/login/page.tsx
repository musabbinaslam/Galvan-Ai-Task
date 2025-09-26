"use client"

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { saveTokens } from "@/lib/auth";

type LoginResponse = {
  access_token: string;
  refresh_token: string;
  user: { role?: string } | null;
};

export default function Page() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<LoginResponse>(
        "/auth/login",
        { method: "POST", body: { email, password } }
      );
      saveTokens({ access_token: res.access_token, refresh_token: res.refresh_token });
      if (typeof window !== "undefined") {
        try { localStorage.setItem("ga_user", JSON.stringify(res.user ?? {})); } catch {}
      }
      const role = (res.user && typeof res.user === "object" && "role" in res.user) ? (res.user as { role?: string }).role : undefined;
      if (role === "superadmin") router.push("/admin"); else router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[var(--background)] text-[var(--foreground)]">
      <div className="max-w-md mx-auto px-4 py-10">
        <div className="rounded-xl border border-zinc-800/40 bg-zinc-900/40 backdrop-blur p-6 shadow-lg">
          <h1 className="text-2xl font-semibold mb-1">Welcome back</h1>
          <p className="text-sm text-zinc-400 mb-6">Sign in to access your account.</p>
          {error && <p className="text-red-500 mb-3 text-sm">{error}</p>}
          <form onSubmit={onSubmit} className="space-y-3">
            <input className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-400" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-400" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button className="inline-flex items-center justify-center rounded-md bg-white text-black px-4 py-2 font-medium hover:bg-zinc-200 disabled:opacity-60" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
          </form>
          <div className="mt-4 flex gap-3 text-sm text-zinc-400">
            <a className="underline hover:text-zinc-300" href="/auth/register">Create account</a>
            <a className="underline hover:text-zinc-300" href="/auth/verify">Verify OTP</a>
          </div>
        </div>
      </div>
    </main>
  );
}


