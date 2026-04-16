export const runtime = "nodejs";

import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/user.model";
import { getUserFromAccessToken } from "@/lib/tokenAuth";
import { assertCsrf } from "@/lib/csrf";

export async function POST(req) {
  try {
    await assertCsrf(req);
    const auth = await getUserFromAccessToken(req);
    if (!auth) {
      return Response.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const currentPassword = body.currentPassword || "";
    const newPassword = body.newPassword || "";

    if (newPassword.length < 8) {
      return Response.json({ success: false, error: "Password must be at least 8 characters." }, { status: 400 });
    }

    await connectDB();
    const user = await User.findById(auth.userId).select("_id passwordHash");
    if (!user?.passwordHash) {
      return Response.json({ success: false, error: "Password login not enabled for this account." }, { status: 400 });
    }

    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) {
      return Response.json({ success: false, error: "Current password is incorrect." }, { status: 401 });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await User.updateOne({ _id: user._id }, { $set: { passwordHash } });

    return Response.json({ success: true, data: { ok: true } });
  } catch (error) {
    const status = error?.message?.toLowerCase?.().includes("csrf") ? 403 : 500;
    return Response.json({ success: false, error: error.message }, { status });
  }
}
