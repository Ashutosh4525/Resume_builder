"use client";

import { useCallback } from "react";
import { signOut, useSession } from "next-auth/react";
import { authFetch } from "@/lib/clientAuth";
import { clearActiveWorkspaceKey } from "@/lib/workspaceStorage";

export default function useLogout({ redirectTo = "/login" } = {}) {
  const { data: session } = useSession();

  return useCallback(async () => {
    clearActiveWorkspaceKey();

    try {
      await authFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }

    if (session) {
      await signOut({ redirect: false });
    }

    window.location.href = redirectTo;
  }, [redirectTo, session]);
}

