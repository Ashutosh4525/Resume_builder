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
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/92 px-4 py-3 backdrop-blur sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-slate-500">Workspace</p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl">{title}</h2>
            {subtitle ? <p className="mt-1 max-w-2xl text-sm text-slate-500">{subtitle}</p> : null}
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            {onSecondaryAction ? (
              <button
                type="button"
                onClick={onSecondaryAction}
                className="btn-secondary gap-2 px-3 py-2.5"
                aria-label={secondaryLabel || "Toggle menu"}
              >
                <span>{secondaryLabel || "Menu"}</span>
              </button>
            ) : null}

            {onPrimaryAction ? (
              <button type="button" onClick={onPrimaryAction} className="btn px-3 py-2.5">
                {primaryLabel || "Primary action"}
              </button>
            ) : null}

            <Link
              href="/account"
              className="btn-secondary hidden px-3 py-2.5 sm:inline-flex"
              aria-label="Open account settings"
            >
              {session?.user?.name || session?.user?.email || "Account"}
            </Link>

            <button type="button" onClick={handleLogout} className="btn-secondary px-3 py-2.5">
              Logout
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {Array.isArray(navItems) && navItems.length ? (
            <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href || item.label}
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                  className={`rounded-full px-3 py-2 text-sm font-medium transition ${
                    item.active
                      ? "bg-slate-950 text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          ) : null}
        </div>
      </div>
    </header>
  );
}
