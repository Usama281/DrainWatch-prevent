"use client";

import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { ArrowRight, LoaderCircle } from "lucide-react";

export function AdminLoginForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const values = new FormData(event.currentTarget);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: String(values.get("email") || ""), password: String(values.get("password") || ""),
      });
      if (authError) throw authError;
      router.replace("/admin"); router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign in.");
    } finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="login-form">
    <div className="field"><label htmlFor="email">Work email</label><input className="form-control" id="email" name="email" type="email" autoComplete="username" required /></div>
    <div className="field"><label htmlFor="password">Password</label><input className="form-control" id="password" name="password" type="password" autoComplete="current-password" required /></div>
    {error && <p className="login-error" role="alert">{error}</p>}
    <button className="btn" disabled={busy} type="submit">{busy ? <><LoaderCircle className="spin" size={17}/> Signing in…</> : <>Sign in securely <ArrowRight size={17}/></>}</button>
    <style>{`.login-form{display:grid;gap:18px}.login-form .btn{width:100%;margin-top:7px}.login-error{margin:0;padding:11px 13px;background:#fff1ef;color:#a33229;font-size:.84rem}.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
  </form>;
}
