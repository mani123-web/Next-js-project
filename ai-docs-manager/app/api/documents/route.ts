import { connectDB } from "@/lib/db";
import { uploadToCloudinary } from "@/lib/cloudinary";
import Document from "@/models/document.model";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { User } from "@/models/user.model";
import { authOptions } from "@/lib/authOptions";
export async function GET() {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findOne({ email: session.user.email });

    const docs = await Document.find({ userId: user._id }).sort({
      createdAt: -1,
    });

    return NextResponse.json(docs);
  } catch {
    return NextResponse.json({ error: "Fetch failed" }, { status: 500 });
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

    const formData = await req.formData();
    const file = formData.get("file");
    const folderId = formData.get("folderId");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const uploaded = await uploadToCloudinary(buffer, file.type);

    const doc = await Document.create({
      title: file.name,
      fileUrl: uploaded.secure_url,
      publicId: uploaded.public_id,
      resourceType: uploaded.resource_type,
      userId: user._id,
      size: file.size,
      type: file.type,
       folderId: folderId || null
    });

    return NextResponse.json(doc);
  } catch {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}