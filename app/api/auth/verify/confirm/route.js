export const runtime = "nodejs";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { assertCsrf } from "@/lib/csrf";
import { getUserFromAccessToken } from "@/lib/tokenAuth";
import { confirmEmailVerification, confirmEmailVerificationOtp } from "@/lib/emailVerification";

export async function GET(req) {
  try {
    const enableLinkVerify = String(process.env.ENABLE_LINK_EMAIL_VERIFICATION || "").toLowerCase() === "true";
    if (!enableLinkVerify) {
      return Response.redirect(new URL("/login?verified=0&error=link_verification_disabled", req.url));
    }

    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token") || "";

    await confirmEmailVerification(token);

    return Response.redirect(new URL("/login?verified=1", req.url));
  } catch (error) {
    return Response.redirect(new URL(`/login?verified=0&error=${encodeURIComponent(error.message)}`, req.url));
  }
}

export async function POST(req) {
  try {
    await assertCsrf(req);

    const tokenAuth = await getUserFromAccessToken(req);
    const session = tokenAuth ? null : await getServerSession(authOptions);
    const userId = tokenAuth?.userId || session?.user?.id || null;

    if (!userId) {
      return Response.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const otp = body?.otp || "";

    await confirmEmailVerificationOtp({ userId, otp });

    return Response.json({ success: true, data: { ok: true } });
  } catch (error) {
    const status = error?.message?.toLowerCase?.().includes("csrf") ? 403 : 400;
    return Response.json({ success: false, error: error.message }, { status });
  }
}
