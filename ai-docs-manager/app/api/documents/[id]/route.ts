import { connectDB } from "@/lib/db";
import Document from "@/models/document.model";
import { deleteFromCloudinary } from "@/lib/cloudinary";
import { NextResponse, type NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { User } from "@/models/user.model";
import mongoose from "mongoose";
import { authOptions } from "@/lib/authOptions";

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid document ID format" },
        { status: 400 }
      );
    }
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized - Please login" },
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
    const doc = await Document.findById(id);
    if (!doc) {
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 }
      );
    }
    if (doc.userId.toString() !== user._id.toString()) {
      return NextResponse.json(
        { error: "Forbidden - You don't have permission to delete this document" },
        { status: 403 }
      );
    }
    if (doc.publicId) {
      try {
        await deleteFromCloudinary(doc.publicId);
        console.log(`✅ Deleted from Cloudinary: ${doc.publicId}`);
      } catch (cloudinaryError: unknown) {
        const message =
          cloudinaryError instanceof Error
            ? cloudinaryError.message
            : "Unknown error";
        console.warn(
          `⚠️ Cloudinary deletion failed for ${doc.publicId}:`,
          message
        );
      }
    }
    const deletedDoc = await Document.findByIdAndDelete(id);

    console.log(`✅ Document deleted successfully: ${id}`);

    return NextResponse.json(
      {
        success: true,
        message: "Document deleted successfully",
        deletedDocument: {
          id: deletedDoc._id,
          title: deletedDoc.title,
          deletedAt: new Date().toISOString(),
        },
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("❌ DELETE ERROR:", error);

    return NextResponse.json(
      {
        error: "Failed to delete document",
        details:
          error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}

// Optional: GET single document (useful for viewing before delete)
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await context.params;

    // ✅ VALIDATE ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid document ID" },
        { status: 400 }
      );
    }

    // ✅ AUTHENTICATE
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // ✅ GET USER
    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // ✅ FIND DOCUMENT
    const doc = await Document.findById(id);
    if (!doc) {
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 }
      );
    }

    // ✅ VERIFY OWNERSHIP
    if (doc.userId.toString() !== user._id.toString()) {
      return NextResponse.json(
        { error: "Forbidden - Access denied" },
        { status: 403 }
      );
    }

    return NextResponse.json(doc, { status: 200 });
  } catch (error: unknown) {
    console.error("❌ GET ERROR:", error);

    return NextResponse.json(
      { error: "Failed to fetch document" },
      { status: 500 }
    );
  }
}




// ✅ PATCH — folderId update
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid document ID" }, { status: 400 });
    }

    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const doc = await Document.findById(id);
    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    if (doc.userId.toString() !== user._id.toString()) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { folderId } = await req.json();

    if (folderId && !mongoose.Types.ObjectId.isValid(folderId)) {
      return NextResponse.json({ error: "Invalid folder ID" }, { status: 400 });
    }

    doc.folderId = folderId || null;
    await doc.save();

    return NextResponse.json({ success: true, doc });
  } catch (error) {
    console.error("❌ PATCH ERROR:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
