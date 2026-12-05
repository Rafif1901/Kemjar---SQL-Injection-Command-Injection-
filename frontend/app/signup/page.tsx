"use client";
import { ChangeEvent, FormEvent, useState } from "react";
import Link from "next/link";
import { api } from "../../lib/api";
import { EMAIL_REGEX, NAME_REGEX, USERNAME_REGEX } from "../../lib/validation";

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
    setMsg({ type: "", text: "" });

    const cleanName = form.name.trim();
    const cleanUsername = form.username.trim();
    const cleanEmail = form.email.trim().toLowerCase();

    if (!NAME_REGEX.test(cleanName) || cleanName.includes("--")) {
      setMsg({ type: "err", text: "Nama hanya boleh mengandung huruf, angka, spasi, '.', dan '-'." });
      return;
    }

    if (!USERNAME_REGEX.test(cleanUsername)) {
      setMsg({ type: "err", text: "Username harus 3-50 karakter (huruf, angka, '.', '_', '-')." });
      return;
    }

    if (cleanEmail.length > 120 || !EMAIL_REGEX.test(cleanEmail)) {
      setMsg({ type: "err", text: "Format email tidak valid." });
      return;
    }

    if (form.password.length < 6 || form.password.length > 128) {
      setMsg({ type: "err", text: "Password harus terdiri dari 6-128 karakter." });
      return;
    }

    const { ok, data } = await api("/users/register", {
      method: "POST",
      body: {
        name: cleanName,
        username: cleanUsername,
        email: cleanEmail,
        password: form.password,
      },
    });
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
        <input value={form.name} onChange={set("name")} maxLength={100} required />
        <label>Username</label>
        <input value={form.username} onChange={set("username")} minLength={3} maxLength={50} autoComplete="username" required />
        <label>Email</label>
        <input type="email" value={form.email} onChange={set("email")} placeholder="nama@gmail.com" maxLength={120} autoComplete="email" required />
        <label>Password</label>
        <input type="password" value={form.password} onChange={set("password")} minLength={6} maxLength={128} autoComplete="new-password" required />
        <button type="submit">Create account</button>
      </form>
      {msg.text && <div className={msg.type}>{msg.text}</div>}
      <p className="muted">
        Sudah punya akun? <Link href="/">Login</Link>
      </p>
    </div>
  );
}
