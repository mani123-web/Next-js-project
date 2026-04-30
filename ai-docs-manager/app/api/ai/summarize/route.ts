import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Document from "@/models/document.model";
import { parseFileFromUrl } from "@/lib/file-parser";
import { generateSummary } from "@/lib/ollama"; // ✅ changed from grok to ollama
import { getServerSession } from "next-auth";
import { User } from "@/models/user.model";
import mongoose from "mongoose";
import { authOptions } from "@/lib/authOptions";
//generate tags imported as part of week 6 start
import { generateTags } from "@/lib/ollama";
//generate tags imported as part of week 6 end
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json().catch(() => ({}));
    const { docId } = body as { docId?: unknown };

    if (!docId || typeof docId !== "string") {
      return NextResponse.json({ error: "Missing docId" }, { status: 400 });
    }

    if (!mongoose.Types.ObjectId.isValid(docId)) {
      return NextResponse.json(
        { error: "Invalid document ID" },
        { status: 400 },
      );
    }

    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const doc = await Document.findById(docId);
    if (!doc) {
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 },
      );
    }

    if (doc.userId.toString() !== user._id.toString()) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // ── 1. Extract text ──────────────────────────────────────────────────────
    const isStaleContent =
      !doc.content ||
      doc.content.trim().length === 0 ||
      doc.content.includes("Failed to extract") ||
      doc.content.includes("Unsupported file type");

    let extractedText: string;

    if (isStaleContent) {
      console.log(
        `[summarize] Extracting text for doc ${docId} (type: ${doc.type})`,
      );

      try {
        extractedText = await parseFileFromUrl(doc.fileUrl, doc.type);
      } catch (parseErr: unknown) {
        const msg =
          parseErr instanceof Error ? parseErr.message : "Parse error";
        console.error("[summarize] Parse failed:", msg);
        return NextResponse.json(
          { error: `Text extraction failed: ${msg}` },
          { status: 422 },
        );
      }

      if (!extractedText || extractedText.trim().length < 50) {
        return NextResponse.json(
          {
            error:
              "Could not extract meaningful text. The file may be image-based or corrupted.",
          },
          { status: 422 },
        );
      }

      doc.content = extractedText;
      await doc.save();
      console.log(`[summarize] Extracted ${extractedText.length} chars`);
    } else {
      extractedText = doc.content;
      console.log(
        `[summarize] Reusing cached content (${extractedText.length} chars)`,
      );
    }

    // ── 2. Generate summary ──────────────────────────────────────────────────
    let summary: string;

    try {
      summary = await generateSummary(extractedText);
    } catch (aiErr: unknown) {
      const msg = aiErr instanceof Error ? aiErr.message : "AI error";
      console.error("[summarize] Ollama failed:", msg); // ✅ updated log
      return NextResponse.json(
        { error: `AI summary failed: ${msg}` },
        { status: 502 },
      );
    }

    doc.summary = summary;
     //add tags as part of week 6 implementation
     const tags = await generateTags(extractedText);
  try {
  console.log("genersted tags",tags);
  doc.tags = tags;
} catch (err) {
  console.error("Tag generation failed", err);
}
    await doc.save();
    console.log("Saved doc with tags:", doc.tags);
    return NextResponse.json({ success: true, summary ,tags });
  } catch (error: unknown) {
    console.error("❌ SUMMARY ROUTE ERROR:", error);
    const message =
      error instanceof Error ? error.message : "Unexpected server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
