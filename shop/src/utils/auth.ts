export function cleanToken(t?: string | null): string | null {
  if (!t) return null;
  return t.startsWith("Bearer ") ? t.slice(7) : t;
}

export function getRoleFromToken(t?: string | null): string | null {
  const raw = cleanToken(t);
  if (!raw) return null;
  try {
    const [, payload] = raw.split(".");
    const p = JSON.parse(atob(payload));
    return (
      p.role ||
      p["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ||
      null
    );
  } catch {
    return null;
  }
}

export function getRoleFromUser(user?: any): string | null {
  if (!user) return null;
  return (
    user.role ||
    user.roles?.[0] ||
    user["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ||
    null
  );
}
