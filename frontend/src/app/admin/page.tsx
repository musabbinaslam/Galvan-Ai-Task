"use client"

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { getAccessToken, clearTokens } from "@/lib/auth";
import { useRouter } from "next/navigation";

type User = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  is_active: boolean;
};

export default function Page() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState({ first_name: "", last_name: "", email: "", password: "", role: "user" });

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      router.push("/auth/login");
      return;
    }
    apiFetch<{ items: User[] }>("/admin/users", { token })
      .then((res) => setUsers(res.items))
      .catch((err) => setError(err.message));
  }, [router]);

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[var(--background)] text-[var(--foreground)]">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
          <button className="text-sm underline" onClick={() => { clearTokens(); router.push("/auth/login"); }}>Logout</button>
        </div>
        {error && <p className="text-red-500 mb-3 text-sm">{error}</p>}
        <section className="mb-6 rounded-xl border border-zinc-800/40 bg-zinc-900/40 backdrop-blur p-4">
          <h2 className="font-medium mb-3">Create User</h2>
          <div className="grid grid-cols-5 gap-2">
            <input className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2" placeholder="First" value={creating.first_name} onChange={(e)=>setCreating({...creating, first_name:e.target.value})} />
            <input className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2" placeholder="Last" value={creating.last_name} onChange={(e)=>setCreating({...creating, last_name:e.target.value})} />
            <input className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2" placeholder="Email" value={creating.email} onChange={(e)=>setCreating({...creating, email:e.target.value})} />
            <input className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2" placeholder="Password" type="password" value={creating.password} onChange={(e)=>setCreating({...creating, password:e.target.value})} />
            <select className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2" value={creating.role} onChange={(e)=>setCreating({...creating, role:e.target.value})}>
              <option value="user">user</option>
              <option value="superadmin">superadmin</option>
            </select>
            <button className="rounded-md bg-white text-black px-3 py-2 font-medium hover:bg-zinc-200 col-span-5" onClick={async ()=>{
            setError(null);
            try{
              const token = getAccessToken();
              if(!token){ router.push('/auth/login'); return; }
              const created = await apiFetch<User>("/admin/users", { method:"POST", body: creating, token });
              setUsers([created, ...users]);
              setCreating({ first_name:"", last_name:"", email:"", password:"", role:"user" });
            }catch(err){ setError(err instanceof Error ? err.message : 'Create failed'); }
          }}>Create</button>
          </div>
        </section>
        <div className="rounded-xl border border-zinc-800/40 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-900/60">
              <tr className="text-left">
                <th className="p-2 border border-zinc-800">Name</th>
                <th className="p-2 border border-zinc-800">Email</th>
                <th className="p-2 border border-zinc-800">Role</th>
                <th className="p-2 border border-zinc-800">Active</th>
                <th className="p-2 border border-zinc-800">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="odd:bg-zinc-950">
                  <td className="p-2 border border-zinc-800">{u.first_name} {u.last_name}</td>
                  <td className="p-2 border border-zinc-800">{u.email}</td>
                  <td className="p-2 border border-zinc-800">{u.role}</td>
                  <td className="p-2 border border-zinc-800">{u.is_active ? "Yes" : "No"}</td>
                  <td className="p-2 border border-zinc-800 space-x-3">
                    <button className="text-blue-400 hover:underline" onClick={async ()=>{
                  try{
                    const token = getAccessToken(); if(!token){ router.push('/auth/login'); return; }
                    const updated = await apiFetch<User>(`/admin/users/${u.id}`, { method:'PUT', body: { is_active: !u.is_active }, token });
                    setUsers(users.map(x => x.id===u.id ? updated : x));
                  }catch(err){ setError(err instanceof Error ? err.message : 'Update failed'); }
                }}>{u.is_active ? 'Disable' : 'Enable'}</button>
                    <button className="text-red-400 hover:underline" onClick={async ()=>{
                  try{
                    const token = getAccessToken(); if(!token){ router.push('/auth/login'); return; }
                    await apiFetch(`/admin/users/${u.id}`, { method:'DELETE', token });
                    setUsers(users.filter(x => x.id !== u.id));
                  }catch(err){ setError(err instanceof Error ? err.message : 'Delete failed'); }
                }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}


