"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect, useMemo, useState } from "react";
import { checkAccess } from "@/lib/clientAuth";
import useLogout from "@/lib/hooks/useLogout";

export default function SiteHeader({ ctaLabel = "Get Started", ctaHref = "/login", showAuthActions = true }) {
  const { data: session, status } = useSession();
  const [tokenUser, setTokenUser] = useState(null);

  useEffect(() => {
    if (!showAuthActions) return;

    let cancelled = false;

    const ensureTokenUser = async () => {
      if (status === "authenticated") {
        if (!cancelled) setTokenUser(null);
        return;
      }

      try {
        const user = await checkAccess();
        if (user) {
          if (!cancelled) setTokenUser(user);
          return;
        }
      } catch {
        if (!cancelled) setTokenUser(null);
      }
    };

    ensureTokenUser();

    return () => {
      cancelled = true;
    };
  }, [showAuthActions, status]);

  const signedInUser = useMemo(() => {
    if (session?.user) {
      return {
        mode: "nextauth",
        email: session.user.email || "",
        name: session.user.name || "",
      };
    }
    if (tokenUser) {
      return {
        mode: "token",
        email: tokenUser.email || "",
        name: tokenUser.name || "",
      };
    }
    return null;
  }, [session?.user, tokenUser]);

  const handleLogout = useLogout();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-950 text-sm font-semibold text-white">
            R
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-950">ResumeAI</p>
            <p className="text-xs text-slate-500">Build resumes that feel polished.</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          <Link href="/" className="rounded-2xl px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100">
            Home
          </Link>
          <Link href="/resume" className="rounded-2xl px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100">
            Resume
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {showAuthActions && signedInUser ? (
            <>
              
              <Link href="/account" className="btn-secondary">
                {/* Account */}
                {/* <span className="hidden rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-600 md:inline-flex"> */}
                {signedInUser.name || signedInUser.email}
              {/* </span> */}
              </Link>
              <button type="button" onClick={handleLogout} className="btn-secondary">
                Logout
              </button>
            </>
          ) : null}

          {showAuthActions && !signedInUser ? (
            <Link href={ctaHref} className="btn">
              {ctaLabel}
            </Link>
          ) : null}
        </div>
      </div>
    </header>
  );
}
