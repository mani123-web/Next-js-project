import { connectDB } from "@/lib/db";
import DocumentModel from "@/models/document.model";
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { User } from "@/models/user.model";
import FolderModel from "@/models/folder.model";
export async function PATCH(
  req: Request,
   { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await  params;
    const { name } = await req.json();

    // Validate folder ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid folder ID" },
        { status: 400 }
      );
    }

    if (!name?.trim()) {
      return NextResponse.json(
        { error: "Folder name is required" },
        { status: 400 }
      );
    }

    // Auth
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Find folder
    const folder = await FolderModel.findById(id);
    if (!folder) {
      return NextResponse.json(
        { error: "Folder not found" },
        { status: 404 }
      );
    }

    // Ownership check
    if (folder.userId.toString() !== user._id.toString()) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    // Update name
    folder.name = name.trim();
    await folder.save();

    return NextResponse.json({
      success: true,
      folder,
    });
  } catch (err) {
    console.error("PATCH /folders error:", err);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    // ✅ FIX: await params first
    const { id: folderId } = await params;

    await DocumentModel.updateMany(
      { folderId },
      { $set: { folderId: null } }
    );

    await FolderModel.findByIdAndDelete(folderId);

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to delete folder" },
      { status: 500 }
    );
  }
}