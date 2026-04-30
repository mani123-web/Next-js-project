import { connectDB } from "@/lib/db";
import Video from "@/lib/models/Video";

export async function GET() {
  await connectDB();

  const videos = await Video.find().sort({ createdAt: -1 });

  return Response.json(videos);
}