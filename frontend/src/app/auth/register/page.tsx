"use client"

import { useState } from "react";
import { apiFetch } from "@/lib/api";

export default function Page() {
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    mobile_number: "",
    profile_picture_url: "",
  });
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setMsg(null);
    setLoading(true);
    try {
      await apiFetch("/auth/register", { method: "POST", body: form });
      setMsg("OTP sent to your email. Go to Verify page.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[var(--background)] text-[var(--foreground)]">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="rounded-xl border border-zinc-800/40 bg-zinc-900/40 backdrop-blur p-6 shadow-lg">
          <h1 className="text-2xl font-semibold mb-1">Create your account</h1>
          <p className="text-sm text-zinc-400 mb-6">We’ll email you an OTP to verify.</p>
          {msg && <p className="text-green-500 mb-3 text-sm">{msg}</p>}
          {error && <p className="text-red-500 mb-3 text-sm">{error}</p>}
          <form onSubmit={onSubmit} className="grid grid-cols-2 gap-3">
            <input className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-400" placeholder="First name" value={form.first_name} onChange={(e)=>setForm({...form, first_name:e.target.value})} />
            <input className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-400" placeholder="Last name" value={form.last_name} onChange={(e)=>setForm({...form, last_name:e.target.value})} />
            <input className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 col-span-2 outline-none focus:ring-2 focus:ring-zinc-400" placeholder="Email" type="email" value={form.email} onChange={(e)=>setForm({...form, email:e.target.value})} />
            <input className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 col-span-2 outline-none focus:ring-2 focus:ring-zinc-400" placeholder="Password" type="password" value={form.password} onChange={(e)=>setForm({...form, password:e.target.value})} />
            <input className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-400" placeholder="Mobile" value={form.mobile_number} onChange={(e)=>setForm({...form, mobile_number:e.target.value})} />
            <input className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-400" placeholder="Profile picture URL (optional)" value={form.profile_picture_url} onChange={(e)=>setForm({...form, profile_picture_url:e.target.value})} />
            <button className="inline-flex items-center justify-center rounded-md bg-white text-black px-4 py-2 font-medium hover:bg-zinc-200 disabled:opacity-60 col-span-2" disabled={loading}>{loading ? "Sending..." : "Register"}</button>
          </form>
        </div>
      </div>
    </main>
  );
}


