export const runtime = "nodejs";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { assertCsrf, ensureCsrfToken } from "@/lib/csrf";
import { getUserFromAccessToken } from "@/lib/tokenAuth";
import { issueEmailVerification, issueEmailVerificationOtp } from "@/lib/emailVerification";

export async function POST(req) {
  try {
    await assertCsrf(req);

    const tokenAuth = await getUserFromAccessToken(req);
    const session = tokenAuth ? null : await getServerSession(authOptions);
    const userId = tokenAuth?.userId || session?.user?.id || null;

    if (!userId) {
      return Response.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const enableLinkVerify = String(process.env.ENABLE_LINK_EMAIL_VERIFICATION || "").toLowerCase() === "true";
    if (enableLinkVerify) {
      await issueEmailVerification(userId, req);
    } else {
      await issueEmailVerificationOtp(userId);
    }
    await ensureCsrfToken();
    return Response.json({ success: true, data: { ok: true } });
  } catch (error) {
    const status = error?.message?.toLowerCase?.().includes("csrf") ? 403 : 500;
    return Response.json({ success: false, error: error.message }, { status });
  }
}
