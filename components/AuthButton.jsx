"use client";
import { signIn, useSession } from "next-auth/react";
import useLogout from "@/lib/hooks/useLogout";

export default function AuthButton() {
  const { data: session } = useSession();
  const handleLogout = useLogout();

  if (session) {
    return (
      <div>
        <p>{session.user.email}</p>
        <button
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={async () => {
        await signIn("google", { callbackUrl: "/resume" });
      }}
    >
      Login with Google
    </button>
  );
}
