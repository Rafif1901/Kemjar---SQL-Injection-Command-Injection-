"use client";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, clearSession, getSession, Session, setSession, User } from "../../lib/api";
import { isValidHost, isValidSearchTerm } from "../../lib/validation";

interface PingResult {
  host?: string;
  output?: string;
  error?: string | null;
  message?: string;
}

const USER_SEARCH_COLUMNS = ["name", "username"] as const;
const ADMIN_SEARCH_COLUMNS = ["id", "name", "username", "email", "role"] as const;

export default function Dashboard() {
  const router = useRouter();
  const [session, setSess] = useState<Session | null>(null);
  const [term, setTerm] = useState("");
  const [rows, setRows] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState("");
  const [host, setHost] = useState("");
  const [pingOut, setPingOut] = useState<PingResult | null>(null);
  const [pingError, setPingError] = useState("");
  const [adminUsers, setAdminUsers] = useState<User[] | null>(null);
  const [adminError, setAdminError] = useState("");

  useEffect(() => {
    let active = true;
    const s = getSession();
    if (!s || !s.token) {
      router.replace("/");
      return;
    }

    // Verify JWT and refresh user role directly from backend (prevents client-side role tampering)
    api<{ user?: User }>("/users/me", { token: s.token }).then(({ ok, data }) => {
      if (!active) return;
      if (!ok || !data.user) {
        clearSession();
        router.replace("/");
        return;
      }
      const verifiedSession: Session = { token: s.token, user: data.user };
      setSession(verifiedSession);
      setSess(verifiedSession);
    });

    return () => {
      active = false;
    };
  }, [router]);

  if (!session) return null;
  const { token, user } = session;
  const isAdmin = user.role === "admin";

  function logout() {
    clearSession();
    router.push("/");
  }

  async function search(e?: FormEvent<HTMLFormElement>) {
    e?.preventDefault();
    setError("");

    const trimmed = term.trim();
    if (!trimmed) {
      setRows(null);
      setError("Masukkan kata kunci pencarian.");
      return;
    }

    if (!isValidSearchTerm(trimmed)) {
      setRows(null);
      setError("Kata kunci tidak valid (hanya huruf, angka, spasi, '.', dan '-').");
      return;
    }

    const { ok, data } = await api(`/users/search?name=${encodeURIComponent(trimmed)}`, { token });
    if (ok) {
      setRows(data.data);
    } else {
      setRows(null);
      setError(data.message || "Pencarian gagal.");
    }
  }

  async function ping(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPingError("");
    setPingOut(null);

    const trimmedHost = host.trim();
    if (!trimmedHost) {
      setPingError("Host wajib diisi.");
      return;
    }

    if (!isValidHost(trimmedHost)) {
      setPingError("Format host tidak valid. Masukkan IP address atau hostname yang sah.");
      return;
    }

    const { ok, data } = await api<PingResult>("/tools/ping", {
      method: "POST",
      body: { host: trimmedHost },
      token,
    });

    if (!ok) {
      setPingError(data.message || "Gagal menjalankan ping.");
      return;
    }
    setPingOut(data);
  }

  async function loadAdmin() {
    setAdminError("");
    const { ok, data } = await api<{ data?: User[]; message?: string }>("/admin/users", { token });
    if (ok && data.data) {
      setAdminUsers(data.data);
    } else {
      setAdminError(data.message || "Gagal memuat data pengguna.");
    }
  }

  async function changeRole(id: number, role: "user" | "admin") {
    setAdminError("");
    const { ok, data } = await api<{ message?: string }>(`/admin/users/${id}/role`, {
      method: "PATCH",
      body: { role },
      token,
    });
    if (!ok) {
      setAdminError(data.message || "Gagal mengubah role.");
      return;
    }
    loadAdmin();
  }

  async function del(id: number) {
    if (!confirm("Hapus akun ini?")) return;
    setAdminError("");
    const { ok, data } = await api<{ message?: string }>(`/admin/users/${id}`, {
      method: "DELETE",
      token,
    });
    if (!ok) {
      setAdminError(data.message || "Gagal menghapus akun.");
      return;
    }
    loadAdmin();
  }

  // Strict allowlist of rendered columns (never dynamically render arbitrary keys or password)
  const cols = isAdmin ? ADMIN_SEARCH_COLUMNS : USER_SEARCH_COLUMNS;

  return (
    <>
      <div className="card topbar">
        <div>
          <span className="muted">
            {user.name} (@{user.username}){" "}
            <span className={`badge ${isAdmin ? "admin" : ""}`}>{user.role}</span>
          </span>
        </div>
        <div>
          <button className="secondary" onClick={() => router.push("/")}>Back to login</button>{" "}
          <button className="danger" onClick={logout}>Logout</button>
        </div>
      </div>

      <div className="card">
        <h2>Cari mahasiswa</h2>
        <form onSubmit={search} className="row">
          <input
            placeholder="Ketik nama (pendek / panjang)"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            maxLength={100}
            required
          />
          <button type="submit">Search</button>
        </form>
        {error && <div className="err">{error}</div>}
        {rows && (
          <>
            <div className="muted" style={{ marginTop: 10 }}>{rows.length} hasil</div>
            <table>
              <thead><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>{cols.map((c) => <td key={c}>{String(r[c] ?? "")}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>

      <div className="card">
        <h2>Network check (ping)</h2>
        <form onSubmit={ping} className="row">
          <input
            placeholder="contoh: 8.8.8.8"
            value={host}
            onChange={(e) => setHost(e.target.value)}
            maxLength={253}
            required
          />
          <button type="submit">Ping</button>
        </form>
        {pingError && <div className="err">{pingError}</div>}
        {pingOut && (
          <pre>{`Target: ${pingOut.host || host}\n${pingOut.output || ""}${pingOut.error ? "\n[error] " + pingOut.error : ""}`}</pre>
        )}
      </div>

      {isAdmin && (
        <div className="card">
          <h2>Admin panel</h2>
          <button onClick={loadAdmin}>Load all users</button>
          {adminError && <div className="err">{adminError}</div>}
          {adminUsers && (
            <table>
              <thead>
                <tr><th>ID</th><th>Name</th><th>Username</th><th>Email</th><th>Role</th><th>Action</th></tr>
              </thead>
              <tbody>
                {adminUsers.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td><td>{u.name}</td><td>{u.username}</td><td>{u.email}</td>
                    <td>{u.role}</td>
                    <td>
                      <button
                        className="small secondary"
                        disabled={u.id === user.id}
                        onClick={() => changeRole(u.id, u.role === "admin" ? "user" : "admin")}
                      >
                        {u.role === "admin" ? "→ user" : "→ admin"}
                      </button>
                      <button
                        className="small danger"
                        disabled={u.id === user.id}
                        onClick={() => del(u.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </>
  );
}
