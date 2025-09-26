export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

export async function apiFetch<T = unknown>(
  path: string,
  options: {
    method?: HttpMethod;
    body?: unknown;
    token?: string | null;
    autoRefresh?: boolean;
  } = {}
): Promise<T> {
  const { method = "GET", body, token, autoRefresh = true } = options;
  const baseHeaders: Record<string, string> = { "Content-Type": "application/json" };
  if (token) baseHeaders["Authorization"] = `Bearer ${token}`;

  const doFetch = async (bearer?: string) => {
    const headers: Record<string, string> = { ...baseHeaders };
    if (bearer) headers["Authorization"] = `Bearer ${bearer}`;
    return await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  };

  let res = await doFetch(token ?? undefined);

  // Attempt refresh token on 401 for non-auth endpoints
  if (res.status === 401 && autoRefresh && !path.startsWith("/auth/")) {
    try {
      const { getRefreshToken, saveTokens } = await import("@/lib/auth");
      const refreshToken = getRefreshToken();
      if (refreshToken) {
        const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: refreshToken }),
          cache: "no-store",
        });
        if (refreshRes.ok) {
          const refreshed = (await refreshRes.json()) as { access_token: string; refresh_token?: string };
          saveTokens({ access_token: refreshed.access_token, refresh_token: refreshed.refresh_token ?? refreshToken });
          res = await doFetch(refreshed.access_token);
        }
      }
    } catch {
      // ignore and fall through
    }
  }

  if (!res.ok) {
    let err: unknown;
    try {
      err = await res.json();
    } catch {
      err = { message: res.statusText } as { message?: string };
    }
    if (typeof err === "object" && err && "message" in err) {
      throw new Error((err as { message?: string }).message || "Request failed");
    }
    throw new Error("Request failed");
  }
  try {
    return (await res.json()) as T;
  } catch {
    return undefined as unknown as T;
  }
}

export { API_BASE };


