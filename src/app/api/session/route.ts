import type { NextRequest } from "next/server";

import { accessClaims } from "@/services/access-claims";

export function GET(request: NextRequest) {
  const claims = accessClaims(request.cookies.get("access_token")?.value);
  return Response.json(
    {
      remainingMs: Math.max(0, (claims?.expiresAt ?? 0) - Date.now()),
      renewable: request.cookies.has("refresh_token"),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
