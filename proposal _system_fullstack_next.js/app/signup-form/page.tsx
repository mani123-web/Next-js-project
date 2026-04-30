'use client'
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { signupUser } from "../actions/signup";
export default function SignupForm() {
  const router = useRouter();
   const handleSignup = async (formData: FormData) => {
     const res = await signupUser(formData);

    if (res?.error) {
      alert(res.error);
      return;
    }
    router.push("/login-form");
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-black/90 px-4 py-6 overflow-x-hidden">

      <div className="w-full max-w-md bg-white/20 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl p-6 box-border">

        {/* Header */}
        <div className="text-center mb-4">
          <h1 className="text-3xl font-bold text-white">Create Account</h1>
          <p className="text-gray-300 text-sm mt-1">
            Sign up to get started with your account
          </p>
        </div>

        {/* Form */}
        <form action={handleSignup} className="space-y-5">

          {/* Name */}
          <div>
            <label className="text-sm text-gray-200">Full Name</label>
            <input
              type="text" name="name"
              placeholder="John Doe"
              className="w-full mt-1 px-4 py-3 bg-white/10 text-white border border-white/20 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 placeholder-gray-400"
            />
          </div>

          {/* Email */}
          <div>
            <label className="text-sm text-gray-200">Email</label>
            <input
              type="email" name="email"
              placeholder="you@example.com"
              className="w-full mt-1 px-4 py-3 bg-white/10 text-white border border-white/20 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 placeholder-gray-400"
            />
          </div>
<div>
            <label className="text-sm text-gray-200">Designation</label>
            <input
              type="text"
              placeholder="Developer" name="designation"
              className="w-full mt-1 px-4 py-3 bg-white/10 text-white border border-white/20 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 placeholder-gray-400"
            />
          </div>
          {/* Password */}
          <div>
            <label className="text-sm text-gray-200">Password</label>
            <input
              type="password" name="password"
              placeholder="••••••••"
              className="w-full mt-1 px-4 py-3 bg-white/10 text-white border border-white/20 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 placeholder-gray-400"
            />
          </div>

          {/* Button */}
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-700 transition text-white font-semibold shadow-lg shadow-purple-500/30"
          >
            Create Account
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center my-5">
          <div className="flex-1 h-px bg-white/20"></div>
          <span className="px-3 text-gray-400 text-sm">or</span>
          <div className="flex-1 h-px bg-white/20"></div>
        </div>

        {/* Social Signup */}
        <button className="w-full flex items-center justify-center gap-2 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-white transition">
          Continue with Google
        </button>

        {/* Footer */}
        <p className="text-center text-gray-400 text-sm mt-4">
          Already have an account?{" "}
          <a href="#" className="text-purple-400 hover:underline">
            Sign in
          </a>
        </p>

      </div>
    </div>
  );
}