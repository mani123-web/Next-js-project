"use client";

import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";

type Video = {
  _id: string;
  url: string;
  fileName: string;
};

export default function Dashboard() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(false);

  async function fetchVideos() {
    try {
      const res = await fetch("/api/videos");
      const data = await res.json();
      setVideos(data);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  }

  useEffect(() => {
    fetchVideos();
  }, []);

  async function uploadVideo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    console.log("Uploading file:", file.name, file.size);

    // size check
    if (file.size > 100 * 1024 * 1024) {
      alert("File too large (max 100MB)");
      return;
    }

    setLoading(true);

    try {
      const form = new FormData();
      form.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: form,
      });

      const data = await res.json().catch(() => null);

      console.log("UPLOAD RESPONSE:", data);

      if (!res.ok) {
        throw new Error(data?.message || "Upload failed");
      }

      e.target.value = "";
      await fetchVideos();
    } catch (err) {
      console.error(err);
      alert("Upload failed (check console)");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white px-6 py-8">

      {/* HEADER */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">🎥 Video Dashboard</h1>

        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg"
        >
          Logout
        </button>
      </div>

      {/* UPLOAD */}
      <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl mb-8">
        <h2 className="text-lg font-semibold mb-3">Upload Video</h2>

        <input
          type="file"
          accept="video/*"
          onChange={uploadVideo}
          className="w-full text-sm text-gray-300
          file:mr-4 file:py-2 file:px-4
          file:rounded-lg file:border-0
          file:bg-blue-600 file:text-white"
        />

        {loading && (
          <p className="mt-3 text-blue-400 animate-pulse">
            Uploading...
          </p>
        )}
      </div>

      {/* VIDEOS */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Your Videos</h2>

        {videos.length === 0 ? (
          <p className="text-gray-400">No videos uploaded yet</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((v) => (
              <div
                key={v._id}
                className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden"
              >
                <video className="w-full h-52 object-cover" controls>
                  <source src={v.url} type="video/mp4" />
                </video>

                <div className="p-3">
                  <p className="text-sm truncate">{v.fileName}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}