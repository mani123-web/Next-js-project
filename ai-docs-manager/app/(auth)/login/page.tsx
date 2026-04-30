"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    try {
      setLoading(true);

      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.ok) {
        router.push("/dashboard");
      } else {
        alert("Invalid credentials ❌");
      }
    } catch (err) {
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg">

        <h2 className="text-2xl font-bold text-center mb-6">
          Welcome Back
        </h2>

        {/* 🔵 Google */}
        <button
          disabled={loading}
          onClick={() =>
            signIn("google", { callbackUrl: "/dashboard" })
          }
          className="w-full mb-3 py-2 border rounded-lg flex items-center justify-center hover:bg-gray-50 transition disabled:opacity-50"
        >
          Continue with Google
        </button>

        {/* ⚫ GitHub */}
        <button
          disabled={loading}
          onClick={() =>
            signIn("github", { callbackUrl: "/dashboard" })
          }
          className="w-full mb-4 py-2 border rounded-lg flex items-center justify-center hover:bg-gray-50 transition disabled:opacity-50"
        >
          Continue with GitHub
        </button>

        <div className="flex items-center gap-2 mb-4">
          <hr className="flex-1" />
          <span className="text-sm text-gray-400">OR</span>
          <hr className="flex-1" />
        </div>

        {/* 🟡 Inputs */}
        <input
          className="w-full mb-3 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          className="w-full mb-4 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        {/* 🔐 Login Button */}
        <button
          disabled={loading}
          onClick={handleLogin}
          className="w-full py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        {/* 🔁 Redirect */}
        <p className="text-center text-sm text-gray-500 mt-4">
          Don't have an account?{" "}
          <span
            className="text-black font-medium cursor-pointer"
            onClick={() => router.push("/register")}
          >
            Register
          </span>
        </p>

      </div>
    </div>
  );
}