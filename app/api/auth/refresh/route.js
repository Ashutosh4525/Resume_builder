export const runtime = "nodejs";

import { connectDB } from "@/lib/db";
import User from "@/models/user.model";
import { assertCsrf, ensureCsrfToken } from "@/lib/csrf";
import { readRefreshCookie, rotateRefreshToken, setAccessCookie, signAccessToken } from "@/lib/tokenAuth";
import crypto from "crypto";

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export async function POST(req) {
  try {
    await assertCsrf(req);
    const raw = await readRefreshCookie();
    if (!raw) {
      return Response.json({ success: false, error: "Missing refresh token." }, { status: 401 });
    }

    const tokenHash = sha256(raw);
    await connectDB();

    // Find the owning user by refresh token hash.
    const user = await User.findOne({ "refreshTokens.tokenHash": tokenHash }).select("_id email refreshTokens");
    if (!user) {
      return Response.json({ success: false, error: "Invalid refresh token." }, { status: 401 });
    }

    await rotateRefreshToken(user._id.toString(), raw);
    const accessToken = signAccessToken({ userId: user._id.toString(), email: user.email });
    await setAccessCookie(accessToken);
    await ensureCsrfToken();

    return Response.json({ success: true, data: { ok: true } });
  } catch (error) {
    const status = error?.message?.toLowerCase?.().includes("csrf") ? 403 : 401;
    return Response.json({ success: false, error: error.message }, { status });
  }
}
