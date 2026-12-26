// Routing hints only. The API verifies signatures and authorizes operations.
export function accessClaims(token?: string) {
  try {
    const parts = token?.split(".");
    if (parts?.length !== 3 || !parts[1]) return;
    const { exp, role } = JSON.parse(
      atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")),
    );
    if (
      typeof exp !== "number" ||
      !Number.isFinite(exp) ||
      exp * 1000 <= Date.now()
    )
      return;
    return {
      expiresAt: exp * 1000,
      role: String(role ?? "")
        .toLowerCase()
        .replace(/[-_]/g, " ")
        .trim(),
    };
  } catch {
    return;
  }
}
