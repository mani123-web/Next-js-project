import { connectDB } from "@/lib/db";
import { NextResponse } from "next/server";
import folderModel from "@/models/folder.model";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { User } from "@/models/user.model";

export async function GET() {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const folders = await folderModel
      .find({ userId: user._id })
      .sort({ createdAt: -1 });

    return NextResponse.json(folders);

  } catch (err) {
    console.error("GET /folders error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { name } = await req.json();
    if (!name) {
      return NextResponse.json({ error: "Folder name required" }, { status: 400 });
    }

    const folder = await folderModel.create({ name, userId: user._id });
    return NextResponse.json(folder);

  } catch (err) {
    console.error("POST /folders error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}