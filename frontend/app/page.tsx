"use client";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api, getSession, Session, setSession } from "../lib/api";
import { USERNAME_REGEX } from "../lib/validation";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [activeSession, setActiveSession] = useState<Session | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const s = getSession();
    if (s) {
      setActiveSession(s);
      setUsername(s.user?.username ?? "");
    }
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const cleanUsername = username.trim();
    if (!cleanUsername || !password) {
      setError("Username dan password wajib diisi.");
      return;
    }

    if (!USERNAME_REGEX.test(cleanUsername)) {
      setError("Format username tidak valid.");
      return;
    }

    if (password.length > 128) {
      setError("Password terlalu panjang.");
      return;
    }

    const { ok, data } = await api("/users/login", {
      method: "POST",
      body: { username: cleanUsername, password },
    });

    if (ok && data.token && data.user) {
      setSession({
        token: data.token,
        user: data.user,
      });
      router.push("/dashboard");
    } else {
      setError(data.message || "Login gagal");
    }
  }

  return (
    <div className="card narrow">
      <h1>Login</h1>
      <form onSubmit={submit}>
        <label>Username</label>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          maxLength={50}
          autoComplete="username"
          required
        />
        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          maxLength={128}
          autoComplete="current-password"
          required
        />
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
      <p className="muted">
        Belum punya akun? <Link href="/signup">Sign up</Link>
      </p>
    </div>
  );
}
