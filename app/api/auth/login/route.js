export const runtime = "nodejs";

import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/user.model";
import { assertCsrf } from "@/lib/csrf";
import { issueRefreshTokenForUser, setAccessCookie, signAccessToken } from "@/lib/tokenAuth";

function isEmail(value) {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(req) {
  try {
    await assertCsrf(req);

    const body = await req.json();
    const email = (body.email || "").toLowerCase().trim();
    const password = body.password;

    if (!password) {
      return Response.json({ success: false, error: "Password is required" }, { status: 400 });
    }

    if (!isEmail(email)) {
      return Response.json({ success: false, error: "Enter a valid email." }, { status: 400 });
    }

    await connectDB();

    const user = await User.findOne({ email }).select("_id email name passwordHash provider");
    if (!user || !user.passwordHash) {
      return Response.json({ success: false, error: "Invalid email or password." }, { status: 401 });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return Response.json({ success: false, error: "Invalid email or password." }, { status: 401 });
    }

    await issueRefreshTokenForUser(user._id.toString());
    const accessToken = signAccessToken({ userId: user._id.toString(), email: user.email });
    await setAccessCookie(accessToken);

    return Response.json({
      success: true,
      data: {
        user: { id: user._id.toString(), email: user.email, name: user.name },
      },
    });
  } catch (error) {
    const status = error?.message?.toLowerCase?.().includes("csrf") ? 403 : 500;
    return Response.json({ success: false, error: error.message }, { status });
  }
}
