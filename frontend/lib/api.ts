const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export interface User {
  id: number;
  name: string;
  username: string;
  email?: string;
  password?: string;
  role: "user" | "admin" | string;
}

export interface Session {
  token: string;
  user: User;
  credentials?: {
    username: string;
    password: string;
  };
}

export interface ApiOptions {
  method?: string;
  body?: unknown;
  token?: string;
}

export async function api<T = Record<string, any>>(
  path: string,
  { method = "GET", body, token }: ApiOptions = {}
): Promise<{ ok: boolean; status: number; data: T }> {
  const res = await fetch(API + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = {} as T;
  try {
    data = (await res.json()) as T;
  } catch (e) {}
  return { ok: res.ok, status: res.status, data };
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("session");
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch (e) {
    return null;
  }
}

export function setSession(s: Session): void {
  localStorage.setItem("session", JSON.stringify(s));
}

export function clearSession(): void {
  localStorage.removeItem("session");
}
