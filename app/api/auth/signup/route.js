export const runtime = "nodejs";

import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/user.model";
import { assertCsrf, ensureCsrfToken } from "@/lib/csrf";
import { issueRefreshTokenForUser, setAccessCookie, signAccessToken } from "@/lib/tokenAuth";

function isEmail(value) {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(req) {
  try {
    await assertCsrf(req);
    const body = await req.json();
    const email = (body.email || "").toLowerCase().trim();
    const name = (body.name || "").trim();
    const password = body.password || "";

    if (!isEmail(email)) {
      return Response.json({ success: false, error: "Enter a valid email." }, { status: 400 });
    }
    if (password.length < 8) {
      return Response.json({ success: false, error: "Password must be at least 8 characters." }, { status: 400 });
    }

    await connectDB();

    const existing = await User.findOne({ email }).select("_id provider");
    if (existing) {
      return Response.json({ success: false, error: "Email already in use. Try logging in." }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name || email.split("@")[0],
      email,
      provider: "credentials",
      passwordHash,
    });

    await issueRefreshTokenForUser(user._id.toString());
    const accessToken = signAccessToken({ userId: user._id.toString(), email: user.email });
    await setAccessCookie(accessToken);
    await ensureCsrfToken();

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
