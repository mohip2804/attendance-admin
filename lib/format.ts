// Small shared formatting helpers used across the admin portal.

export function fmtTime(t?: string | null): string {
  if (!t) return "—";
  return new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function fmtDateTime(t?: string | null): string {
  if (!t) return "—";
  return new Date(t).toLocaleString([], {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// "1h 25m". If no end time, measures up to now (a live, running session).
export function durationLabel(inTime: string, outTime?: string | null): string {
  const end = outTime ? new Date(outTime).getTime() : Date.now();
  const mins = Math.max(0, Math.round((end - new Date(inTime).getTime()) / 60000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function mapsLink(lat: number, lng: number): string {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

export function clientLabel(s: {
  client_name_manual?: string | null;
  clients?: { name: string } | null;
}): string {
  return s.client_name_manual || s.clients?.name || "—";
}

// Emoji avatar if chosen, else the first letter of the name.
export function avatarGlyph(p?: {
  avatar_character?: string | null;
  full_name?: string | null;
} | null): string {
  if (p?.avatar_character) return p.avatar_character;
  if (p?.full_name) return p.full_name.charAt(0).toUpperCase();
  return "?";
}
