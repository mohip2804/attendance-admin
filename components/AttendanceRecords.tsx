"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { fmtTime, fmtDateTime, durationLabel, mapsLink, clientLabel, avatarGlyph } from "@/lib/format";

type AttendanceRow = {
  id: string;
  clock_in_time: string;
  clock_out_time: string | null;
  clock_in_lat: number;
  clock_in_lng: number;
  client_name_manual: string | null;
  profiles?: { full_name: string; avatar_character: string | null } | null;
  clients?: { name: string } | null;
};

// YYYY-MM-DD for today, in local time.
function todayStr() {
  const d = new Date();
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}

export default function AttendanceRecords() {
  const [date, setDate] = useState<string>(todayStr());
  const [staffQuery, setStaffQuery] = useState("");
  const [clientQuery, setClientQuery] = useState("");
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from("attendance_sessions")
      .select(
        "id, clock_in_time, clock_out_time, clock_in_lat, clock_in_lng, client_name_manual, " +
          "profiles:staff_id ( full_name, avatar_character ), clients:client_id ( name )"
      )
      .order("clock_in_time", { ascending: false });

    if (date) {
      // Whole selected day in local time.
      const start = new Date(`${date}T00:00:00`);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      query = query.gte("clock_in_time", start.toISOString()).lt("clock_in_time", end.toISOString());
    } else {
      query = query.limit(300);
    }

    const { data } = await query;
    setRows((data as unknown as AttendanceRow[]) ?? []);
    setLoading(false);
  }, [date]);

  useEffect(() => {
    load();
  }, [load]);

  // Staff/client text filters are applied client-side over the loaded day.
  const filtered = useMemo(() => {
    const s = staffQuery.trim().toLowerCase();
    const c = clientQuery.trim().toLowerCase();
    return rows.filter((r) => {
      const staffOk = !s || (r.profiles?.full_name ?? "").toLowerCase().includes(s);
      const clientOk = !c || clientLabel(r).toLowerCase().includes(c);
      return staffOk && clientOk;
    });
  }, [rows, staffQuery, clientQuery]);

  return (
    <div>
      <h2 className="mb-1 text-xl font-bold text-slate-900">Attendance records</h2>
      <p className="mb-4 text-sm text-slate-500">{filtered.length} sessions</p>

      {/* Filters */}
      <div className="mb-5 flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Date</label>
          <input
            type="date"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <button
          onClick={() => setDate("")}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-600"
        >
          All dates
        </button>
        <div className="flex-1 min-w-[140px]">
          <label className="mb-1 block text-xs font-medium text-slate-600">Staff name</label>
          <input
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            placeholder="Filter by staff…"
            value={staffQuery}
            onChange={(e) => setStaffQuery(e.target.value)}
          />
        </div>
        <div className="flex-1 min-w-[140px]">
          <label className="mb-1 block text-xs font-medium text-slate-600">Client name</label>
          <input
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            placeholder="Filter by client…"
            value={clientQuery}
            onChange={(e) => setClientQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Staff</th>
              <th className="px-4 py-3 font-semibold">Client</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">In</th>
              <th className="px-4 py-3 font-semibold">Out</th>
              <th className="px-4 py-3 font-semibold">Duration</th>
              <th className="px-4 py-3 font-semibold">Location</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">Loading…</td>
              </tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  No records match these filters.
                </td>
              </tr>
            )}
            {filtered.map((r) => (
              <tr key={r.id} className="border-t border-slate-100">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{avatarGlyph(r.profiles)}</span>
                    <span className="font-medium text-slate-800">{r.profiles?.full_name ?? "—"}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-700">{clientLabel(r)}</td>
                <td className="px-4 py-3 text-slate-600">{fmtDateTime(r.clock_in_time).split(",")[0]}</td>
                <td className="px-4 py-3 text-slate-600">{fmtTime(r.clock_in_time)}</td>
                <td className="px-4 py-3 text-slate-600">
                  {r.clock_out_time ? (
                    fmtTime(r.clock_out_time)
                  ) : (
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                      In progress
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 font-medium text-slate-800">
                  {durationLabel(r.clock_in_time, r.clock_out_time)}
                </td>
                <td className="px-4 py-3">
                  <a
                    className="text-blue-600 hover:underline"
                    href={mapsLink(r.clock_in_lat, r.clock_in_lng)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Map
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
