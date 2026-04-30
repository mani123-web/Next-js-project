"use client";

import { useState } from "react";

export default function UserMenu({ user }: any) {
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="bg-gray-200 px-3 py-1 rounded"
      >
        👤
      </button>

      {open && (
        <div className="absolute right-0 mt-2 bg-white shadow p-3 w-48">
          <p className="font-bold">{user.name}</p>
          <p className="text-sm text-gray-500">{user.email}</p>

          <button
            onClick={logout}
            className="mt-2 w-full bg-red-500 text-white p-1"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
}