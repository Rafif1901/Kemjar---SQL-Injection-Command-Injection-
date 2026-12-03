"use client";
import { ChangeEvent, FormEvent, useState } from "react";
import Link from "next/link";
import { api } from "../../lib/api";

interface SignupForm {
  name: string;
  username: string;
  email: string;
  password: string;
}

export default function SignupPage() {
  const [form, setForm] = useState<SignupForm>({
    name: "",
    username: "",
    email: "",
    password: "",
  });
  const [msg, setMsg] = useState<{ type: string; text: string }>({ type: "", text: "" });

  const set = (k: keyof SignupForm) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { ok, data } = await api("/users/register", { method: "POST", body: form });
    if (ok) {
      setMsg({ type: "ok", text: `Akun dibuat (email: ${data.user.email}). Silakan login.` });
      setForm({ name: "", username: "", email: "", password: "" });
    } else {
      setMsg({ type: "err", text: data.message || "Gagal membuat akun" });
    }
  }

  return (
    <div className="card narrow">
      <h1>Sign Up</h1>
      <form onSubmit={submit}>
        <label>Nama lengkap</label>
        <input value={form.name} onChange={set("name")} required />
        <label>Username</label>
        <input value={form.username} onChange={set("username")} required />
        <label>Email</label>
        <input type="email" value={form.email} onChange={set("email")} placeholder="nama@gmail.com" required />
        <label>Password</label>
        <input type="password" value={form.password} onChange={set("password")} required />
        <button type="submit">Create account</button>
      </form>
      {msg.text && <div className={msg.type}>{msg.text}</div>}
      <p className="muted">
        Sudah punya akun? <Link href="/">Login</Link>
      </p>
    </div>
  );
}
