"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { normalizePhone } from "@/lib/auth";
import { avatarGlyph } from "@/lib/format";

type Profile = {
  id: string;
  full_name: string;
  phone: string | null;
  designation: string | null;
  role: string;
  is_active: boolean;
  avatar_character: string | null;
  created_at: string;
};

export default function StaffManager() {
  const [staff, setStaff] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  // Add-staff form state.
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ phone: string; password: string } | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, phone, designation, role, is_active, avatar_character, created_at")
      .order("created_at", { ascending: false });
    setStaff((data as unknown as Profile[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreated(null);

    if (!fullName.trim()) return setError("Enter the staff member's full name.");
    if (normalizePhone(phone).length !== 10) return setError("Enter a valid 10-digit phone number.");

    setBusy(true);
    const {
      data: { session },
    } = await supabase.auth.getSession();

    const res = await fetch("/api/staff", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session?.access_token ?? ""}`,
      },
      body: JSON.stringify({ fullName, phone, designation }),
    });
    const json = await res.json();
    setBusy(false);

    if (!res.ok) {
      setError(json.error ?? "Could not create staff member.");
      return;
    }
    setCreated({ phone: json.phone, password: json.password });
    setFullName("");
    setPhone("");
    setDesignation("");
    load();
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Add staff */}
      <div className="lg:col-span-1">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Add staff</h2>
          <p className="mb-4 text-sm text-slate-500">Creates a login they use on the mobile app.</p>

          <form onSubmit={handleAdd} className="space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Full name</label>
              <input
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                placeholder="e.g. Rahul Sharma"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Phone number</label>
              <input
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                placeholder="10-digit mobile number"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(normalizePhone(e.target.value))}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Designation</label>
              <input
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                placeholder="e.g. Article, Senior Staff"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-blue-600 py-2.5 font-semibold text-white disabled:opacity-60"
            >
              {busy ? "Creating…" : "Create staff login"}
            </button>
          </form>

          {created && (
            <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4 text-sm">
              <p className="font-semibold text-green-800">Staff created ✓</p>
              <p className="mt-1 text-green-700">Share these login details with them:</p>
              <p className="mt-2 text-slate-700">
                Phone: <span className="font-mono font-semibold">{created.phone}</span>
              </p>
              <p className="text-slate-700">
                Temporary password:{" "}
                <span className="font-mono font-semibold">{created.password}</span>
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Staff list */}
      <div className="lg:col-span-2">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-lg font-bold text-slate-900">All staff</h2>
            <span className="text-sm text-slate-500">{staff.length} people</span>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-5 py-3 font-semibold">Name</th>
                <th className="px-5 py-3 font-semibold">Phone</th>
                <th className="px-5 py-3 font-semibold">Designation</th>
                <th className="px-5 py-3 font-semibold">Role</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-slate-400">Loading…</td>
                </tr>
              )}
              {!loading && staff.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-slate-400">No staff yet.</td>
                </tr>
              )}
              {staff.map((p) => (
                <tr key={p.id} className="border-t border-slate-100">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-lg">
                        {avatarGlyph(p)}
                      </div>
                      <span className="font-medium text-slate-800">{p.full_name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-600">{p.phone ?? "—"}</td>
                  <td className="px-5 py-3 text-slate-600">{p.designation ?? "—"}</td>
                  <td className="px-5 py-3">
                    <span
                      className={
                        p.role === "admin"
                          ? "rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700"
                          : "rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
                      }
                    >
                      {p.role}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
