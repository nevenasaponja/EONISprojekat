// src/lib/auth.ts
export const TOKEN_KEY = "token";

export type DecodedToken = {
  sub?: string;
  nameid?: string;
  email?: string;
  name?: string;
  unique_name?: string;
  given_name?: string;
  role?: string;
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"?: string;
  exp?: number;
};

export function parseJwt(token: string): DecodedToken | null {
  try {
    const [, payload] = token.split(".");
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function getUserFromToken():
  | { id: number; email?: string; name?: string; role: string; token: string }
  | null {
  const token = getToken();
  if (!token) return null;

  const data = parseJwt(token);
  if (!data) return null;

  const idStr = (data.nameid ?? data.sub) as string | undefined;
  const id = idStr ? parseInt(idStr, 10) : NaN;

  const role =
    data.role ??
    (data[
      "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
    ] as string | undefined);

  const email = data.email as string | undefined;
  const name =
    (data.name as string | undefined) ??
    (data.unique_name as string | undefined) ??
    (data.given_name as string | undefined) ??
    email;

  if (!role || Number.isNaN(id)) return null;
  return { id, email, name, role, token };
}

export function isAdmin(): boolean {
  const u = getUserFromToken();
  return u?.role === "Admin";
}

export function isCustomer(): boolean {
  const u = getUserFromToken();
  return u?.role === "Customer";
}
