export function parseJwtPayload(token) {
  try {
    if (!token) return null;
    const parts = token.split(".");
    if (parts.length < 2) return null;

    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const json = atob(padded);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function getCurrentToken() {
  return localStorage.getItem("token");
}

export function getCurrentUserRole() {
  const payload = parseJwtPayload(getCurrentToken());
  return payload?.role ?? null;
}

export function getDefaultPathByRole(role) {
  if (role === "petugas") return "/borrowings";
  if (role === "admin") return "/dashboard";
  return "/login";
}

export function canAccessPath(pathname, role) {
  if (!role) return false;

  if (pathname === "/layout") {
    return role === "admin" || role === "petugas";
  }

  if (role === "admin") return true;

  if (role === "petugas") {
    return ["/borrowings", "/returns", "/reports", "/fines"].includes(pathname);
  }

  return false;
}
