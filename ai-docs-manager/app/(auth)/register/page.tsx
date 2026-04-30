"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signIn } from "next-auth/react";

export default function Register() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const [data, setData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleSubmit = async () => {
    try {
      setLoading(true);

      // ❌ validation
      if (!data.name || !data.email || !data.password) {
        alert("All fields are required");
        return;
      }

      const res = await axios.post("/api/auth/register", data);

      if (res.status === 200) {
        router.push("/login");
      }
    } catch (error: any) {
      if (error.response?.status === 400) {
        alert("User already exists ❌");
      } else {
        alert("Something went wrong ❌");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg">

        <h2 className="text-2xl font-bold text-center mb-6">
          Create an Account
        </h2>

        {/* 🔵 Google */}
        <button
          disabled={loading}
          onClick={() =>
            signIn("google", { callbackUrl: "/dashboard" })
          }
          className="w-full mb-3 py-2 border rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
        >
          Continue with Google
        </button>

        {/* ⚫ GitHub */}
        <button
          disabled={loading}
          onClick={() =>
            signIn("github", { callbackUrl: "/dashboard" })
          }
          className="w-full mb-4 py-2 border rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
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
          className="w-full mb-3 px-4 py-2 border rounded-lg"
          placeholder="Full Name"
          onChange={(e) =>
            setData({ ...data, name: e.target.value })
          }
        />

        <input
          className="w-full mb-3 px-4 py-2 border rounded-lg"
          placeholder="Email"
          onChange={(e) =>
            setData({ ...data, email: e.target.value })
          }
        />

        <input
          type="password"
          className="w-full mb-4 px-4 py-2 border rounded-lg"
          placeholder="Password"
          onChange={(e) =>
            setData({ ...data, password: e.target.value })
          }
        />

        {/* 🟢 Register Button */}
        <button
          disabled={loading}
          onClick={handleSubmit}
          className="w-full py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create Account"}
        </button>

        {/* 🔁 Redirect */}
        <p className="text-center text-sm text-gray-500 mt-4">
          Already have an account?{" "}
          <span
            className="text-black font-medium cursor-pointer"
            onClick={() => router.push("/login")}
          >
            Login
          </span>
        </p>

      </div>
    </div>
  );
}