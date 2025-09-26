"use client"

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { getAccessToken, clearTokens } from "@/lib/auth";
import { useRouter } from "next/navigation";

type Me = { id: number; first_name: string; last_name: string; email: string; role: string };

export default function Page() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = getAccessToken();
    if (!token) { router.push("/auth/login"); return; }
    // There is no /me endpoint; reuse token-only call with /admin/users if superadmin, otherwise just parse local storage user
    try {
      const stored = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("ga_user") || "{}") : {};
      setMe(stored?.email ? stored as Me : null);
    } catch { setMe(null); }
  }, [router]);

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[var(--background)] text-[var(--foreground)]">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">User Dashboard</h1>
          <button className="text-sm underline" onClick={() => { clearTokens(); router.push("/auth/login"); }}>Logout</button>
        </div>
        {error && <p className="text-red-500 mb-3 text-sm">{error}</p>}
        <div className="rounded-xl border border-zinc-800/40 bg-zinc-900/40 backdrop-blur p-4">
          {me ? (
            <div className="space-y-1">
              <p><b>Name:</b> {me.first_name} {me.last_name}</p>
              <p><b>Email:</b> {me.email}</p>
              <p><b>Role:</b> {me.role || "user"}</p>
            </div>
          ) : (
            <p>Welcome! You are logged in.</p>
          )}
        </div>
      </div>
    </main>
  );
}


