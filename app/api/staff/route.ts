// =====================================================================
//  POST /api/staff  — create a new staff login (admin only)
//
//  Creating an auth user requires the Supabase SERVICE ROLE key, which
//  must NEVER be exposed to the browser. So this runs on the server:
//   1. read the caller's access token from the Authorization header,
//   2. verify it and confirm the caller is an admin,
//   3. only then create the user with the service-role client.
//
//  The new user's email is "<phone>@ca.in" (the same phone-as-email trick
//  the apps use). The handle_new_user trigger fills in their profile.
// =====================================================================
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// A readable temporary password, e.g. "ca-7Q3K9P".
function makePassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `ca-${s}`;
}

export async function POST(req: Request) {
  if (!url || !serviceKey) {
    return Response.json(
      { error: "Server is missing SUPABASE_SERVICE_ROLE_KEY. See admin/.env.example." },
      { status: 500 }
    );
  }

  // Service-role client (bypasses RLS). Server-only.
  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 1 + 2: authenticate the caller and require admin role.
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return Response.json({ error: "Not signed in." }, { status: 401 });

  const { data: userData, error: userErr } = await admin.auth.getUser(token);
  if (userErr || !userData.user) {
    return Response.json({ error: "Your session is invalid. Sign in again." }, { status: 401 });
  }
  const { data: caller } = await admin
    .from("profiles")
    .select("role")
    .eq("id", userData.user.id)
    .single();
  if (caller?.role !== "admin") {
    return Response.json({ error: "Admins only." }, { status: 403 });
  }

  // 3: validate input and create the user.
  let body: any;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const fullName = (body.fullName ?? "").trim();
  const designation = (body.designation ?? "").trim();
  const phone = (body.phone ?? "").replace(/\D/g, "");
  const customPassword = (body.password ?? "").trim();

  if (!fullName) return Response.json({ error: "Full name is required." }, { status: 400 });
  if (phone.length !== 10) {
    return Response.json({ error: "Enter a valid 10-digit phone number." }, { status: 400 });
  }
  if (customPassword && customPassword.length < 6) {
    return Response.json({ error: "Password must be at least 6 characters." }, { status: 400 });
  }

  const password = customPassword || makePassword();
  const email = `${phone}@ca.in`;

  const { error: createErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // synthetic email, so confirm immediately
    user_metadata: {
      full_name: fullName,
      phone,
      designation: designation || null,
      role: "staff",
    },
  });

  if (createErr) {
    const msg = /registered|exists/i.test(createErr.message)
      ? "A staff member with this phone number already exists."
      : createErr.message;
    return Response.json({ error: msg }, { status: 400 });
  }

  // Return the password so the admin can share it with the new staff member.
  return Response.json({ ok: true, phone, password });
}
