"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import LoginForm from "@/components/LoginForm";
import AdminPortal from "@/components/AdminPortal";
import type { Session } from "@supabase/supabase-js";

export default function Home() {
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [adminName, setAdminName] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  // Confirm the logged-in user is actually an admin.
  useEffect(() => {
    if (!session?.user) {
      setIsAdmin(null);
      setAdminName(undefined);
      return;
    }
    supabase
      .from("profiles")
      .select("role, full_name")
      .eq("id", session.user.id)
      .single()
      .then(({ data }) => {
        setIsAdmin(data?.role === "admin");
        setAdminName(data?.full_name ?? undefined);
      });
  }, [session]);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-slate-500">Loading…</div>;
  }

  if (!session) return <LoginForm />;

  if (isAdmin === false) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-lg font-semibold text-red-600">This account is not an admin.</p>
        <button
          onClick={() => supabase.auth.signOut()}
          className="rounded-lg bg-slate-800 px-4 py-2 text-white"
        >
          Sign out
        </button>
      </div>
    );
  }

  if (isAdmin === null) {
    return <div className="flex min-h-screen items-center justify-center text-slate-500">Checking access…</div>;
  }

  return <AdminPortal adminName={adminName} />;
}
