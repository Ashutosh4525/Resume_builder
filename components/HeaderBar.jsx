"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import useLogout from "@/lib/hooks/useLogout";

export default function HeaderBar({
  title,
  subtitle,
  onPrimaryAction,
  primaryLabel,
  secondaryLabel,
  onSecondaryAction,
  navItems,
}) {
  const { data: session } = useSession();
  const handleLogout = useLogout();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-4 backdrop-blur sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Resume Builder</p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-900">{title}</h2>
          {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {Array.isArray(navItems) && navItems.length ? (
            <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href || item.label}
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                  className={`rounded-2xl px-4 py-2 text-sm font-medium transition ${
                    item.active ? "bg-slate-950 text-white" : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          ) : null}

          {onSecondaryAction ? (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="btn-secondary gap-2"
              aria-label={secondaryLabel || "Toggle menu"}
            >
              <span>{secondaryLabel || "Menu"}</span>
            </button>
          ) : null}

          {onPrimaryAction ? (
            <button type="button" onClick={onPrimaryAction} className="btn">
              {primaryLabel || "Primary action"}
            </button>
          ) : null}

          <Link href="/account" className="btn-secondary hidden md:inline-flex" aria-label="Open account settings">
            {session?.user?.name || session?.user?.email || "Account"}
          </Link>

          <button type="button" onClick={handleLogout} className="btn-secondary">
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
