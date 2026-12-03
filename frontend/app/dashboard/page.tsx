"use client";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, clearSession, getSession, Session, User } from "../../lib/api";

interface PingResult {
  command?: string;
  output?: string;
  error?: string | null;
}

export default function Dashboard() {
  const router = useRouter();
  const [session, setSess] = useState<Session | null>(null);
  const [term, setTerm] = useState("");
  const [rows, setRows] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState("");
  const [host, setHost] = useState("");
  const [pingOut, setPingOut] = useState<PingResult | null>(null);
  const [adminUsers, setAdminUsers] = useState<User[] | null>(null);

  useEffect(() => {
    const s = getSession();
    if (!s) {
      router.replace("/");
      return;
    }
    setSess(s);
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
    const { ok, data } = await api(`/users/search?name=${encodeURIComponent(term)}`, { token });
    if (ok) setRows(data.data);
    else {
      setRows(null);
      setError(data.error ? `${data.message}: ${data.error}` : data.message);
    }
  }

  async function ping(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { data } = await api<PingResult>("/tools/ping", { method: "POST", body: { host }, token });
    setPingOut(data);
  }

  async function loadAdmin() {
    const { ok, data } = await api<{ data: User[] }>("/admin/users", { token });
    if (ok) setAdminUsers(data.data);
  }

  async function changeRole(id: number, role: "user" | "admin") {
    await api(`/admin/users/${id}/role`, { method: "PATCH", body: { role }, token });
    loadAdmin();
  }

  async function del(id: number) {
    if (!confirm("Hapus akun ini?")) return;
    await api(`/admin/users/${id}`, { method: "DELETE", token });
    loadAdmin();
  }

  const cols = rows && rows.length ? Object.keys(rows[0]) : [];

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
          <input placeholder="Ketik nama (pendek / panjang)" value={term} onChange={(e) => setTerm(e.target.value)} />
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
                  <tr key={i}>{cols.map((c) => <td key={c}>{String(r[c])}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>

      <div className="card">
        <h2>Network check (ping)</h2>
        <form onSubmit={ping} className="row">
          <input placeholder="contoh: 8.8.8.8" value={host} onChange={(e) => setHost(e.target.value)} />
          <button type="submit">Ping</button>
        </form>
        {pingOut && (
          <pre>{`$ ${pingOut.command}\n${pingOut.output || ""}${pingOut.error ? "\n[stderr] " + pingOut.error : ""}`}</pre>
        )}
      </div>

      {isAdmin && (
        <div className="card">
          <h2>Admin panel</h2>
          <button onClick={loadAdmin}>Load all users</button>
          {adminUsers && (
            <table>
              <thead>
                <tr><th>ID</th><th>Name</th><th>Username</th><th>Email</th><th>Password</th><th>Role</th><th>Action</th></tr>
              </thead>
              <tbody>
                {adminUsers.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td><td>{u.name}</td><td>{u.username}</td><td>{u.email}</td>
                    <td>{u.password}</td><td>{u.role}</td>
                    <td>
                      <button className="small secondary" onClick={() => changeRole(u.id, u.role === "admin" ? "user" : "admin")}>
                        {u.role === "admin" ? "→ user" : "→ admin"}
                      </button>
                      <button className="small danger" onClick={() => del(u.id)}>Delete</button>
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
