"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignInPage() {
  const router = useRouter();

  const [isLogin, setIsLogin] = useState(true);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: any) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    setIsSubmitting(true);

    const url = isLogin ? "/api/login" : "/api/signup";

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    const data = await res.json();

    if (data.success) {
      if (isLogin) {
        router.push("/dashboard");
      } else {
        alert("Signup successful, now login");
        setIsLogin(true);
      }
    } else {
      alert(data.message || "Something went wrong");
    }

    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl w-80 shadow">

        <h1 className="text-xl font-bold text-center mb-4">
          {isLogin ? "Login" : "Signup"}
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">

          <input
            name="email"
            placeholder="Email"
            className="border p-2"
            onChange={handleChange}
          />

          <input
            name="password"
            type="password"
            placeholder="Password"
            className="border p-2"
            onChange={handleChange}
          />

          <button className="bg-purple-600 text-white p-2">
            {isSubmitting
              ? "Please wait..."
              : isLogin
              ? "Login"
              : "Signup"}
          </button>
        </form>

        <p className="text-sm mt-4 text-center">
          {isLogin ? "No account?" : "Already have account?"}
          <span
            onClick={() => setIsLogin(!isLogin)}
            className="text-purple-600 cursor-pointer ml-1"
          >
            {isLogin ? "Signup" : "Login"}
          </span>
        </p>
      </div>
    </div>
  );
}