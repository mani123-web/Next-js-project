'use client'
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import router from "next/router";
import React, { useState } from "react";
export default function LoginForm() {
  const router= useRouter();
  const [email,setEmail]=useState("");
  const [password,setPassword]= useState("")
  const handleLogin = async (e: any) => {
    e.preventDefault();

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    if (res?.error === "user not found") {
      router.push("/signup-form");
      return;
    }

    if (res?.error === "invalid password") {
      alert("Wrong password");
      return;
    }
    if (res?.ok) {
      router.push("/dashboard");
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-black/90 px-4">

      <div className="w-full max-w-md bg-white/20 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl p-8">

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">Welcome Back</h1>
          <p className="text-gray-300 text-sm mt-2">
            Sign in to continue to your account
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-5">

          {/* Email */}
          <div>
            <label className="text-sm text-gray-200">Email</label>
            <input
              type="email"  onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full mt-1 px-4 py-3 bg-white/10 text-white border border-white/20 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 placeholder-gray-400"
            />
          </div>

          {/* Password */}
          <div>
            <label className="text-sm text-gray-200">Password</label>
            <input
              type="password"
                onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full mt-1 px-4 py-3 bg-white/10 text-white border border-white/20 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 placeholder-gray-400"
            />
          </div>

          {/* Button */}
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-700 transition text-white font-semibold shadow-lg shadow-purple-500/30"
          >
            Sign In
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center my-6">
          <div className="flex-1 h-px bg-white/20"></div>
          <span className="px-3 text-gray-400 text-sm">or</span>
          <div className="flex-1 h-px bg-white/20"></div>
        </div>

        {/* Social Login */}
        <button className="w-full flex items-center justify-center gap-2 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-white transition">
          Continue with Google
        </button>

        {/* Footer */}
        <p className="text-center text-gray-400 text-sm mt-6">
          Don’t have an account?{" "}
          <a href="/signup-form" className="text-purple-400 hover:underline">
            Sign up
          </a>
        </p>

      </div>
    </div>
  );
}