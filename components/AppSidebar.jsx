"use client";

import LogoutIcon from '@mui/icons-material/Logout';
import { WORKSPACE_NAV_ITEMS } from "@/lib/workspaceNav";
import useLogout from "@/lib/hooks/useLogout";

export default function AppSidebar({ isOpen = true, onToggle, activeTab, onTabChange }) {
  const handleLogout = useLogout();

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex h-screen flex-col border-r border-slate-800 bg-slate-950 text-white shadow-2xl transition-all duration-300 md:sticky md:top-0 md:translate-x-0 ${
        isOpen ? "w-72 translate-x-0 p-6 md:w-72" : "w-72 -translate-x-full p-4 md:w-20 md:translate-x-0 md:p-4"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className={isOpen ? "block" : "hidden"}>
          <p className="text-xs uppercase tracking-[0.3em] text-violet-300">ResumeAI</p>
          <h1 className="mt-1 text-2xl font-semibold">Builder</h1>
          <p className="mt-1 text-sm text-slate-400">Templates, drafts, and export.</p>
        </div>

        <button
          type="button"
          onClick={onToggle}
          className="rounded-2xl border border-slate-700 bg-slate-900 px-3 py-3 text-sm text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
          aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
        >
          ☰
        </button>
      </div>

      <nav className="mt-8 flex-1 space-y-2">
        {WORKSPACE_NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onTabChange?.(item.id)}
            aria-label={item.label}
            className={`flex w-full items-center rounded-xl px-3 py-3 text-left text-sm transition ${
              activeTab === item.id
                ? "bg-violet-600 text-white"
                : "text-slate-300 hover:bg-slate-900 hover:text-white"
            }`}
          >
            <span className="mr-3 inline-block h-2 w-2 rounded-full bg-current opacity-70" />
            <span className={isOpen ? "block" : "hidden"}>{item.label}</span>
          </button>
        ))}
      </nav>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-4 rounded-2xl bg-violet-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-violet-500"
      >
        <span className={isOpen ? "inline" : "hidden"}>Logout</span>
        <span className={isOpen ? "hidden" : "inline"}><LogoutIcon/></span>
      </button>
    </aside>
  );
}
