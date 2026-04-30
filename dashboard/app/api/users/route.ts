import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";

async function checkAuth() {
  const token = (await cookies()).get("token")?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function GET() {
  const user = await checkAuth();
  if (!user) return NextResponse.json({ error: "Unauthorized" });

  await connectDB();
  const users = await User.find();
  return NextResponse.json(users);
}

export async function POST(req: Request) {
  const auth = await checkAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" });

  const data = await req.json();
  await connectDB();

  const hashed = await require("bcryptjs").hash(data.password, 10);

  const user = await User.create({
    ...data,
    password: hashed,
  });

  return NextResponse.json(user);
}
export async function PUT(req: Request) {
  const { id, name } = await req.json();

  await connectDB();

  const updated = await User.findByIdAndUpdate(
    id,
    { name },
    { new: true }
  );

  return NextResponse.json(updated);
}
export async function DELETE(req: Request) {
  const auth = await checkAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" });

  const { id } = await req.json();
  await connectDB();

  await User.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}