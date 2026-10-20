"use client";

import React, { useState } from "react";
import { Bell, LogOut, User } from "lucide-react";
import { logout } from "../../features/auth/api";
import { AUTH_TOKEN_STORAGE_KEY } from "../../lib/api-client";

export function Header() {
  const [isSigningOut, setIsSigningOut] = useState<boolean>(false);

  const handleLogout = async (): Promise<void> => {
    if (isSigningOut) {
      return;
    }
    setIsSigningOut(true);

    try {
      await logout();
    } catch {
      // Session cleanup is best effort; the local session is always discarded.
    }

    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/login";
  };

  return (
    <header className="h-16 border-b border-slate-200 bg-white px-6 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-3" />

      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label="Notifications"
          className="p-2 text-slate-500 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition"
        >
          <Bell className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-medium">
            <User className="w-4 h-4" />
          </div>
          <div className="text-xs">
            <p className="font-semibold text-slate-800">Sales Executive</p>
            <p className="text-slate-500">admin@axon.local</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isSigningOut}
            title="Sign out"
            aria-label="Sign out"
            className="ml-2 p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition disabled:opacity-50 disabled:pointer-events-none"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
