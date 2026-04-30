"use client";

import { useSession, signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import Navbar from "./Navbar";
import Link from "next/link";

export default function Header() {
  const { data: session, update } = useSession();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  // Pre-fill values
  useEffect(() => {
    if (session?.user) {
      setName(session.user.name || "");
      setImage(session.user.image || "");
    }
  }, [session]);

  const handleUpdateProfile = async () => {
    if (password && password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          image,
          ...(password && { password }),
        }),
      });

      if (!res.ok) throw new Error();

      setEditOpen(false);
      setPassword("");
      setConfirmPassword("");

      // ✅ Safe handling (works in all versions)
      if (typeof update === "function") {
        await update();
      } else {
        window.location.reload();
      }
    } catch {
      alert("Update failed");
    }
  };

  return (
    <>
      <header
        className="w-full h-20 flex items-center justify-between px-10 mt-1 
    bg-white/90 backdrop-blur-md border border-gray-200 rounded-xl shadow-md relative"
      >
        {/* 🟢 LOGO */}
        <div className="flex items-center gap-3 cursor-pointer">
          <img
            src="/ai-document.png"
            alt="AI Docs Logo"
            className="w-8 h-8 rounded-lg shadow-sm hover:scale-105 transition"
          />
          <h1 className="font-semibold text-lg tracking-tight bg-linear-to-r from-green-600 to-emerald-400 bg-clip-text text-transparent">
            AI Docs
          </h1>
        </div>

        {/* 🖥️ DESKTOP NAVBAR — hidden on mobile */}
        <div className="hidden md:flex">
          <Navbar />
        </div>

        {/* RIGHT SIDE */}
        <div className="flex items-center gap-3">
          {/* 🍔 HAMBURGER — visible on mobile only */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden flex flex-col justify-center items-center w-9 h-9 gap-1.5 
          rounded-lg hover:bg-gray-100 transition"
            aria-label="Toggle menu"
          >
            <span
              className={`block w-5 h-0.5 bg-gray-700 transition-all duration-300 origin-center
            ${menuOpen ? "rotate-45 translate-y-2" : ""}`}
            />
            <span
              className={`block w-5 h-0.5 bg-gray-700 transition-all duration-300
            ${menuOpen ? "opacity-0" : ""}`}
            />
            <span
              className={`block w-5 h-0.5 bg-gray-700 transition-all duration-300 origin-center
            ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`}
            />
          </button>

          {/* 🔵 USER SECTION */}
          {session?.user ? (
            <div className="relative">
              <button
                onClick={() => setOpen(!open)}
                className="flex items-center gap-3 px-3 py-2 rounded-full 
              hover:bg-gray-100/70 transition-all duration-200"
              >
                <img
                  src={session.user.image || "/avatar.png"}
                  className="w-9 h-9 rounded-full border-2 border-white shadow object-cover"
                />
                <span className="text-sm font-medium hidden sm:block text-gray-700">
                  {session.user.name}
                </span>
              </button>

              {open && (
                <div
                  className="absolute right-0 mt-2 w-56 bg-white/90 backdrop-blur-md 
              border border-gray-200 rounded-xl shadow-xl overflow-hidden 
              animate-in fade-in slide-in-from-top-2 duration-200 z-50"
                >
                  <div className="px-4 py-3 text-xs text-gray-500 border-b bg-gray-50 hover:bg-gray-200">
                    {session.user.email}
                  </div>

                  {/* 🔥 Edit Profile */}
                  <button
                    onClick={() => {
                      setEditOpen(true);
                      setOpen(false);
                    }}
                    className="w-full text-left text-sm text-blue-600 px-4 py-3 bg-gray-50 hover:bg-gray-200"
                  >
                    Edit Profile
                  </button>

                  <button
                    onClick={() => signOut({ callbackUrl: "/login" })}
                    className="text-red-500 w-full text-left text-sm  px-4 py-3 bg-gray-50 hover:bg-gray-200"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => (window.location.href = "/login")}
              className="px-5 py-2 bg-linear-to-r from-black to-gray-800 
            text-white text-sm rounded-lg shadow hover:scale-105 
            hover:shadow-lg transition-all duration-200"
            >
              Login
            </button>
          )}
        </div>

        {/* 📱 MOBILE DROPDOWN MENU */}
        {menuOpen && (
          <div
            className="absolute top-full left-0 right-0 mt-2 mx-0 
        bg-white backdrop-blur-md border border-gray-300 rounded-xl shadow-xl 
        flex flex-col overflow-hidden z-50 md:hidden
        animate-in fade-in slide-in-from-top-2 duration-200"
          >
            {[
              { href: "/dashboard", label: "Dashboard" },
              { href: "/upload", label: "Upload" },
              { href: "/documents", label: "Documents" },
              { href: "#", label: "Folders" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="px-6 py-4 text-sm font-medium text-gray-700 
              hover:text-emerald-600 hover:bg-emerald-50 transition border-b 
              border-gray-100 last:border-0"
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </header>
      {/* 🔥 EDIT PROFILE MODAL */}
      {editOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-300 w-90 max-w-md p-6  rounded-xl shadow-lg">
            <h2 className="text-lg font-semibold mb-4">Edit Profile</h2>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name"
              className="w-full p-2 border rounded mb-3"
            />

            <input
              type="text"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="Image URL"
              className="w-full p-2 border rounded mb-3"
            />

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New Password"
              className="w-full p-2 border rounded mb-3"
            />

            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm Password"
              className="w-full p-2 border rounded mb-4"
            />

            <div className="flex justify-end gap-2">
              <button onClick={() => setEditOpen(false)} className="px-4 py-2">
                Cancel
              </button>

              <button
                onClick={handleUpdateProfile}
                className="px-4 py-2 bg-black text-white rounded"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
