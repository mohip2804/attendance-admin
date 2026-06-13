"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import LiveDashboard from "./LiveDashboard";
import StaffManager from "./StaffManager";
import AttendanceRecords from "./AttendanceRecords";

type Tab = "dashboard" | "staff" | "records";

const TABS: { key: Tab; label: string }[] = [
  { key: "dashboard", label: "Live Dashboard" },
  { key: "staff", label: "Staff" },
  { key: "records", label: "Attendance Records" },
];

export default function AdminPortal({ adminName }: { adminName?: string }) {
  const [tab, setTab] = useState<Tab>("dashboard");

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">📍</span>
            <span className="font-bold text-slate-900">Field Attendance</span>
            <span className="ml-1 rounded bg-blue-50 px-1.5 py-0.5 text-xs font-semibold text-blue-700">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-4">
            {adminName && <span className="hidden text-sm text-slate-500 sm:inline">{adminName}</span>}
            <button
              onClick={() => supabase.auth.signOut()}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Sign out
            </button>
          </div>
        </div>

        <nav className="mx-auto flex max-w-6xl gap-1 px-4">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={
                "border-b-2 px-4 py-2.5 text-sm font-medium transition " +
                (tab === t.key
                  ? "border-blue-600 text-blue-700"
                  : "border-transparent text-slate-500 hover:text-slate-800")
              }
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl p-6">
        {tab === "dashboard" && <LiveDashboard />}
        {tab === "staff" && <StaffManager />}
        {tab === "records" && <AttendanceRecords />}
      </main>
    </div>
  );
}
