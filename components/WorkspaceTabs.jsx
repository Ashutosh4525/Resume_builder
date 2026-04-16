"use client";

import { WORKSPACE_NAV_ITEMS } from "@/lib/workspaceNav";

export default function WorkspaceTabs({ activeTab, onTabChange }) {
  return (
    <nav aria-label="Workspace sections" className="flex flex-wrap gap-2">
      {WORKSPACE_NAV_ITEMS.map((item) => {
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onTabChange?.(item.id)}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              active
                ? "bg-slate-950 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}

