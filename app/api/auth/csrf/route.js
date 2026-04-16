export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

const handler = NextAuth(authOptions);

// NextAuth expects the "nextauth" catch-all param (normally provided by
// `app/api/auth/[...nextauth]/route.js`). This route exists only because the
// app previously used `/api/auth/csrf` for a custom CSRF token endpoint.
// Provide the param explicitly so NextAuth can serve the CSRF response here.
const nextAuthParams = { params: { nextauth: ["csrf"] } };

export function GET(req) {
  return handler(req, nextAuthParams);
}

export function POST(req) {
  return handler(req, nextAuthParams);
}
