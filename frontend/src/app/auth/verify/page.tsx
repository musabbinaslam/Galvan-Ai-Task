"use client"

import { useState } from "react";
import { apiFetch } from "@/lib/api";

export default function Page() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg(null);
    setError(null);
    setLoading(true);
    try {
      await apiFetch("/auth/verify", { method: "POST", body: { email, code } });
      setMsg("Registration complete. You can now login.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[var(--background)] text-[var(--foreground)]">
      <div className="max-w-md mx-auto px-4 py-10">
        <div className="rounded-xl border border-zinc-800/40 bg-zinc-900/40 backdrop-blur p-6 shadow-lg">
          <h1 className="text-2xl font-semibold mb-1">Verify your email</h1>
          <p className="text-sm text-zinc-400 mb-6">Enter the OTP we sent you.</p>
          {msg && <p className="text-green-500 mb-3 text-sm">{msg}</p>}
          {error && <p className="text-red-500 mb-3 text-sm">{error}</p>}
          <form onSubmit={onSubmit} className="space-y-3">
            <input className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-400" placeholder="Email" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} />
            <input className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-400" placeholder="OTP code" value={code} onChange={(e)=>setCode(e.target.value)} />
            <button className="inline-flex items-center justify-center rounded-md bg-white text-black px-4 py-2 font-medium hover:bg-zinc-200 disabled:opacity-60" disabled={loading}>{loading ? "Verifying..." : "Verify"}</button>
          </form>
        </div>
      </div>
    </main>
  );
}


