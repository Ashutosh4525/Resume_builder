export const runtime = "nodejs";

import { ensureCsrfToken } from "@/lib/csrf";
import { getUserFromAccessToken } from "@/lib/tokenAuth";

export async function GET(req) {
  const auth = await getUserFromAccessToken(req);
  if (!auth) {
    return Response.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  await ensureCsrfToken();
  return Response.json({ success: true, data: { user: auth } });
}
