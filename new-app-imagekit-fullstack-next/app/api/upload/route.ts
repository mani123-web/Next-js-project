import { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { connectDB } from "@/lib/db";
import Video from "@/lib/models/Video";
import { imagekit } from "@/lib/imagekit";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const token = await getToken({
      req,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token) return new Response("Unauthorized", { status: 401 });

    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return new Response("No file", { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const base64 = buffer.toString("base64");

    const uploaded = await imagekit.upload({
      file: base64,
      fileName: file.name,
      folder: "/videos",
    });

    const video = await Video.create({
      userId: token.sub,
      url: uploaded.url,
      fileName: file.name,
    });

    return Response.json(video);
  } catch (err) {
    console.error("UPLOAD ERROR:", err);
    return new Response("Upload failed", { status: 500 });
  }
}