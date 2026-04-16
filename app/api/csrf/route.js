export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { ensureCsrfToken } from "@/lib/csrf";

export async function GET() {
  const token = await ensureCsrfToken();
  return Response.json({ success: true, data: { csrfToken: token } });
}
