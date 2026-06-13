"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { isValidPhone, normalizePhone, phoneToEmail } from "@/lib/auth";

export default function LoginForm() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!isValidPhone(phone)) {
      setError("Please enter your 10-digit mobile number.");
      return;
    }
    setBusy(true);
    // Phone number is converted to the login id silently.
    const { error } = await supabase.auth.signInWithPassword({
      email: phoneToEmail(phone),
      password,
    });
    setBusy(false);
    if (error) setError(error.message);
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm"
      >
        <h1 className="text-2xl font-bold text-slate-900">Admin Portal</h1>
        <p className="mb-6 text-sm text-slate-500">Field Attendance Tracking</p>

        <label className="mb-1 block text-sm font-medium text-slate-700">
          Phone number
        </label>
        <input
          className="mb-4 w-full rounded-lg border border-slate-300 px-3 py-2"
          placeholder="10-digit mobile number"
          inputMode="numeric"
          maxLength={10}
          value={phone}
          onChange={(e) => setPhone(normalizePhone(e.target.value))}
        />

        <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
        <input
          type="password"
          className="mb-6 w-full rounded-lg border border-slate-300 px-3 py-2"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-blue-600 py-2.5 font-semibold text-white disabled:opacity-60"
        >
          {busy ? "Signing in…" : "Sign In"}
        </button>
      </form>
    </div>
  );
}
