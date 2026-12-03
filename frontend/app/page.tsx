"use client";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api, getSession, Session, setSession } from "../lib/api";

interface LeakUser {
  id?: number;
  name: string;
  username?: string;
  email?: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [activeSession, setActiveSession] = useState<Session | null>(null);
  const [error, setError] = useState("");
  const [leak, setLeak] = useState<LeakUser[] | null>(null);

  useEffect(() => {
    const s = getSession();
    if (s) {
      setActiveSession(s);
      setUsername(s.credentials?.username ?? s.user?.username ?? "");
      setPassword(s.credentials?.password ?? "");
    }
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLeak(null);
    const { ok, data } = await api("/users/login", {
      method: "POST",
      body: { username, password },
    });
    if (ok && data.token) {
      setSession({
        token: data.token,
        user: data.user,
        credentials: { username, password },
      });
      router.push("/dashboard");
    } else if (ok && data.data) {
      // multiple identities returned: show them (no session created)
      setError(data.message);
      setLeak(data.data);
    } else {
      setError(data.error ? `${data.message}: ${data.error}` : data.message || "Login failed");
    }
  }

  return (
    <div className="card narrow">
      <h1>Login</h1>
      <form onSubmit={submit}>
        <label>Username</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit">Login</button>
          {activeSession && (
            <button
              type="button"
              className="secondary"
              onClick={() => router.push("/dashboard")}
            >
              Back to dashboard
            </button>
          )}
        </div>
      </form>
      {error && <div className="err">{error}</div>}
      {leak && (
        <table>
          <thead><tr><th>Name</th></tr></thead>
          <tbody>
            {leak.map((u, i) => (<tr key={i}><td>{u.name}</td></tr>))}
          </tbody>
        </table>
      )}
      <p className="muted">
        Belum punya akun? <Link href="/signup">Sign up</Link>
      </p>
    </div>
  );
}
