export const runtime = "nodejs";

import { connectDB } from "@/lib/db";
import User from "@/models/user.model";
import { assertCsrf } from "@/lib/csrf";
import { clearAccessCookie, clearRefreshCookie, readRefreshCookie } from "@/lib/tokenAuth";
import crypto from "crypto";

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export async function POST(req) {
  try {
    await assertCsrf(req);
  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 403 });
  }

  try {
    const raw = await readRefreshCookie();
    if (raw) {
      await connectDB();
      const tokenHash = sha256(raw);
      await User.updateOne(
        { "refreshTokens.tokenHash": tokenHash },
        { $set: { "refreshTokens.$.revokedAt": new Date() } }
      );
    }
  } finally {
    await clearRefreshCookie();
    await clearAccessCookie();
  }

  return Response.json({ success: true });
}
