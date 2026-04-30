"use server";

import { connectDB } from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function signupUser(formData: FormData) {
  try {
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const designation=formData.get('designation') as string;

    if (!name || !email || !password ||!designation) {
      return { error: "All fields required" };
    }

    await connectDB();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return { error: "User already exists" };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name,
      email,
      password: hashedPassword,
       designation
    });

    return { success: true };
  } catch (err: any) {
    return { error: err.message };
  }
}