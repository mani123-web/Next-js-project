"use client";

import Link from "next/link";

export default function Navbar() {
  return (
    <nav
      className="flex items-center justify-center gap-9
      text-sm font-medium text-gray-700
      px-10 py-3
      border border-gray-200
      rounded-xl
      bg-white/60 backdrop-blur-md shadow-sm"
    >
      <Link href="/dashboard" className="hover:text-emerald-600 transition">
        Dashboard
      </Link>

      <Link href="/upload" className="hover:text-emerald-600 transition">
        Upload
      </Link>

      <Link href="/documents" className="hover:text-emerald-600 transition">
        Documents
      </Link>
    </nav>
  );
}
