// /app/(dashboard)/dashboard/page.tsx

import { getServerSession } from "next-auth";
import Link from "next/link";
export default async function Dashboard() {
  const session = await getServerSession();

  return (
    <div
      className="min-h-screen p-6 m-1.5 
    bg-linear-to-br from-slate-950 via-sky-900 to-slate-900 
    rounded-xl"
    >
      {/* 🧠 INTRO SECTION */}
      <div className="max-w-3xl">
        <h1 className="text-3xl font-semibold text-white tracking-tight">
          Welcome{" "}
          <span
            className="bg-linear-to-r from-emerald-400 to-teal-300 
          bg-clip-text text-transparent"
          >
            {session?.user?.name}
          </span>
        </h1>

        <p className="text-gray-300 mt-3 leading-relaxed">
          AI-powered document management system is designed to help you create,
          organize, and Summarize your Document.
        </p>

        <div className="mt-4 flex gap-3">
          <Link href="/upload">
            {" "}
            <button
              className="px-5 py-2 bg-linear-to-r from-emerald-500 to-teal-400 
          text-black text-sm font-medium rounded-lg shadow hover:scale-105 transition"
            >
              Upload Document
            </button>
          </Link>

          <Link href="/documents">
            <button
              className="px-5 py-2 bg-white/10 text-white text-sm 
          rounded-lg border border-white/20 hover:bg-white/20 transition"
            >
              Manage Document and Summarize
            </button>
          </Link>
        </div>
      </div>

      {/* 🔷 DASHBOARD CARDS */}
      <div className="grid md:grid-cols-3 gap-6 mt-10">
        <div
          className="bg-white/5 border border-white/10 rounded-xl p-5 
        hover:bg-white/10 transition"
        >
          <h2 className="text-white font-medium">Documents</h2>
          <p className="text-gray-400 text-sm mt-1">
            Manage and organize your files
          </p>
        </div>

        <div
          className="bg-white/5 border border-white/10 rounded-xl p-5 
        hover:bg-white/10 transition"
        >
          <h2 className="text-white font-medium">AI Tools</h2>
          <p className="text-gray-400 text-sm mt-1">
            Summarize Document content using AI Models
          </p>
        </div>

        <div
          className="bg-white/5 border border-white/10 rounded-xl p-5 
        hover:bg-white/10 transition"
        >
          <h2 className="text-white font-medium">Formats Available</h2>
          <p className="text-gray-400 text-sm mt-1">
            PDF TXT DOCX file Supported
          </p>
        </div>
      </div>
    </div>
  );
}
