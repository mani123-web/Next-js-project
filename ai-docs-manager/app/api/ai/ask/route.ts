import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import DocumentModel from "@/models/document.model";
import { parseFileFromUrl } from "@/lib/file-parser";
import { askQuestion } from "@/lib/ollama";
import { getServerSession } from "next-auth";
import { User } from "@/models/user.model";
import mongoose from "mongoose";
import { authOptions } from "@/lib/authOptions";

// ADD this GET handler above your existing POST

export async function GET(req: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const docId = searchParams.get("docId");

    if (!docId || !mongoose.Types.ObjectId.isValid(docId)) {
      return NextResponse.json({ error: "Invalid docId" }, { status: 400 });
    }

    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const doc = await DocumentModel.findById(docId).select("chatHistory userId");
    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    if (doc.userId.toString() !== user._id.toString()) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ chatHistory: doc.chatHistory ?? [] });
  } catch (err) {
    console.error("GET CHAT HISTORY ERROR:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();

    const { docId, question } = await req.json();

    if (!docId || !question) {
      return NextResponse.json(
        { error: "Missing docId or question" },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(docId)) {
      return NextResponse.json(
        { error: "Invalid docId" },
        { status: 400 }
      );
    }

    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findOne({ email: session.user.email });

    const doc = await DocumentModel.findById(docId);

    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    if (doc.userId.toString() !== user._id.toString()) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 🔥 Ensure content exists
    let content = doc.content;

    if (!content || content.trim().length === 0) {
      content = await parseFileFromUrl(doc.fileUrl, doc.type);

      doc.content = content;
      await doc.save();
    }

    const answer = await askQuestion(content, question);
    //doc hsitory of q/a save in db
    doc.chatHistory.push({
  question,
  answer,
});

await doc.save();

    return NextResponse.json({ answer });

  } catch (err) {
    console.error("ASK ERROR:", err);
    return NextResponse.json(
      { error: "AI failed" },
      { status: 500 }
    );
  }
}