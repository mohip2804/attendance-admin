// ---------------------------------------------------------------------
// Phone-as-email auth mapping (admin portal copy).
//
// Mirrors mobile/src/lib/auth.js. Staff & admin log in with a plain
// 10-digit phone number; Supabase Auth uses a synthetic email
// "<digits>@ca.in" under the hood. Users never see the email.
// Keep this identical to the mobile version.
// ---------------------------------------------------------------------
export const EMAIL_DOMAIN = "ca.in";

export function normalizePhone(input: string): string {
  return (input || "").replace(/\D/g, "");
}

export function isValidPhone(input: string): boolean {
  return normalizePhone(input).length === 10;
}

export function phoneToEmail(input: string): string {
  return `${normalizePhone(input)}@${EMAIL_DOMAIN}`;
}
