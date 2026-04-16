"use client";

import { signOut } from "next-auth/react";
import { clearActiveWorkspaceKey } from "@/lib/workspaceStorage";

export default function Sidebar() {
  return (
    <div className="h-full bg-gray-900 text-white p-6 flex flex-col">

      <h1 className="text-2xl font-bold mb-10">ResumeAI</h1>

      <nav className="space-y-3 flex-1">
        <button className="w-full text-left p-2 rounded hover:bg-gray-800">
          📝 Dashboard
        </button>

        <button className="w-full text-left p-2 rounded hover:bg-gray-800">
          📄 My Resumes
        </button>

        {/* <button className="w-full text-left p-2 rounded hover:bg-gray-800">
          ⚙️ Settings
        </button> */}
      </nav>

      <button
        onClick={() => {
          clearActiveWorkspaceKey();
          signOut({ redirect: false }).finally(() => {
            window.location.href = "/login";
          });
        }}
        className="bg-purple-600 py-2 rounded-lg"
      >
        Logout
      </button>
    </div>
  );
}
