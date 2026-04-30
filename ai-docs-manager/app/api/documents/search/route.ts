
/*
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Document from "@/models/document.model";

export async function GET(req: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q");

    // ✅ if empty → return all or empty
    if (!query || query.trim() === "") {
      return NextResponse.json([]);
    }

    const docs = await Document.find({
      $or: [
        { title: { $regex: query, $options: "i" } },
        { content: { $regex: query, $options: "i" } },
      ],
    });

    return NextResponse.json(docs);
  } catch (error) {
    console.error("SEARCH ERROR:", error);
    return NextResponse.json([]);
  }
}

*/


//week 6 modified code 

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Document from "@/models/document.model";
import { getServerSession } from "next-auth";
import { User } from "@/models/user.model";
import { authOptions } from "@/lib/authOptions";

export async function GET(req: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q");

    if (!query) {
      return NextResponse.json([]);
    }

    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findOne({ email: session.user.email });

    const docs = await Document.find(
      {
        userId: user._id,
        $text: { $search: query },
      },
      {
        score: { $meta: "textScore" },
      }
    ).sort({ score: { $meta: "textScore" } });

    return NextResponse.json(docs);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}