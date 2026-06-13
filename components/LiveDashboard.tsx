"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { fmtTime, durationLabel, mapsLink, clientLabel, avatarGlyph } from "@/lib/format";

type LiveSession = {
  id: string;
  staff_id: string;
  client_name_manual: string | null;
  clock_in_time: string;
  clock_in_lat: number;
  clock_in_lng: number;
  clock_in_address: string | null;
  profiles?: { full_name: string; designation: string | null; avatar_character: string | null; avatar_url: string | null } | null;
  clients?: { name: string } | null;
};

export default function LiveDashboard() {
  const [rows, setRows] = useState<LiveSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [, setTick] = useState(0); // forces live-duration re-render

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("attendance_sessions")
      .select(
        "id, staff_id, client_name_manual, clock_in_time, clock_in_lat, clock_in_lng, clock_in_address, " +
          "profiles:staff_id ( full_name, designation, avatar_character, avatar_url ), clients:client_id ( name )"
      )
      .is("clock_out_time", null)
      .order("clock_in_time", { ascending: false });
    setRows((data as unknown as LiveSession[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();

    // Real-time: any change to attendance_sessions refreshes the list.
    const channel = supabase
      .channel("live-dashboard")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "attendance_sessions" },
        () => load()
      )
      .subscribe();

    // Re-render every 30s so "time so far" stays current.
    const timer = setInterval(() => setTick((t) => t + 1), 30000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(timer);
    };
  }, [load]);

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Currently clocked in</h2>
          <p className="text-sm text-slate-500">
            {loading ? "Loading…" : `${rows.length} staff in the field right now`}
            <span className="ml-2 inline-flex items-center gap-1 text-green-600">
              <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" /> live
            </span>
          </p>
        </div>
      </div>

      {!loading && rows.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-400">
          No one is clocked in at the moment.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((r) => (
          <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-2xl">
                {avatarGlyph(r.profiles)}
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">
                  {r.profiles?.full_name ?? "Unknown"}
                </p>
                <p className="truncate text-xs text-slate-500">{r.profiles?.designation ?? ""}</p>
              </div>
              <span className="ml-auto rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700">
                {durationLabel(r.clock_in_time)}
              </span>
            </div>

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Client</dt>
                <dd className="text-right font-medium text-slate-800">{clientLabel(r)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Clocked in</dt>
                <dd className="font-medium text-slate-800">{fmtTime(r.clock_in_time)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Location</dt>
                <dd className="text-right">
                  <a
                    className="text-blue-600 hover:underline"
                    href={mapsLink(r.clock_in_lat, r.clock_in_lng)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {r.clock_in_address ?? "View on map"}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
