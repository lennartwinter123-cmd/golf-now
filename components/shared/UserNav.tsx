"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { LogIn, LogOut, User } from "lucide-react";

export default function UserNav() {
  const { data: session } = useSession();

  if (!session?.user) {
    return (
      <div className="flex gap-3">
        <Link
          href="/login"
          className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white/80 hover:text-white transition-colors"
        >
          <LogIn className="w-4 h-4" />
          Anmelden
        </Link>
        <Link
          href="/register"
          className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-white text-golf-green rounded-lg hover:bg-golf-sand transition-colors"
        >
          Registrieren
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2 text-white/80">
        <User className="w-4 h-4" />
        <span className="text-sm">{session.user.name}</span>
      </div>
      <button
        onClick={() => signOut({ callbackUrl: "/" })}
        className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white/60 hover:text-white transition-colors"
      >
        <LogOut className="w-4 h-4" />
        Abmelden
      </button>
    </div>
  );
}
