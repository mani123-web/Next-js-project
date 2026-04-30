"use client";

import { getViewerUrl } from "@/lib/docViewer";
import { useEffect, useState } from "react";
import mammoth from "mammoth";
//ask ai import
import AskAI from "./components/AskAI";

type Doc = {
  _id: string;
  title: string;
  fileUrl: string;
  type: string;
  size: number;
  summary?: string;
  folderId?: string | null;
  tags?: string[];
};

type Folder = {
  _id: string;
  name: string;
};

function formatSize(size: number) {
  return (size / (1024 * 1024)).toFixed(2) + " MB";
}

export default function DocumentsPage() {
  //collapse state
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState("");
  const [filteredDocs, setFilteredDocs] = useState<Doc[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [newFolder, setNewFolder] = useState("");
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [renamingFolderId, setRenamingFolderId] = useState<string | null>(null);
  const [newFolderName, setNewFolderName] = useState("");
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState<Doc | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [docHtml, setDocHtml] = useState<string>("");
  const [docLoading, setDocLoading] = useState(false);
  const [summarizingId, setSummarizingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // drag & drop state
  const [draggingDocId, setDraggingDocId] = useState<string | null>(null);
  const [dragOverFolder, setDragOverFolder] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    fetch("/api/documents")
      .then((res) => res.json())
      .then(setDocs)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetch("/api/folders")
      .then((res) => res.json())
      .then(setFolders)
      .catch(console.error);
  }, []);

  const createFolder = async () => {
    if (!newFolder.trim()) return;
    try {
      setCreatingFolder(true);
      const res = await fetch("/api/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newFolder }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setFolders((prev) => [data, ...prev]);
      setNewFolder("");
    } catch (err) {
      console.error(err);
      alert("Folder creation failed ❌");
    } finally {
      setCreatingFolder(false);
    }
  };
const renameFolder = async (folderId: string) => {
  try {
    if (!newFolderName.trim()) return;

    const res = await fetch(`/api/folders/${folderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newFolderName }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    // ✅ FIX HERE
    setFolders((prev) =>
      prev.map((f) =>
        f._id === folderId ? data.folder : f
      )
    );

    setRenamingFolderId(null);
    setNewFolderName("");

    setToast({ type: "success", message: "Folder renamed" });
  } catch {
    setToast({ type: "error", message: "Rename failed" });
  }
};
  const deleteFolder = async (id: string) => {
  try {
    const res = await fetch(`/api/folders/${id}`, {
      method: "DELETE",
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    // 1. remove folder from UI
    setFolders((prev) => prev.filter((f) => f._id !== id));

    // 2. IMPORTANT FIX: update docs locally
    setDocs((prev) =>
      prev.map((doc) =>
        doc.folderId === id
          ? { ...doc, folderId: null }
          : doc
      )
    );

    // 3. reset selection
    if (selectedFolder === id) setSelectedFolder(null);

    setToast({
      type: "success",
      message: "Folder deleted",
    });
  } catch (err) {
    console.error(err);
    setToast({
      type: "error",
      message: "Failed to delete folder",
    });
  }
};
  useEffect(() => {
    if (!preview) return;
    const isDocx =
      preview.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    const isTxt = preview.type === "text/plain";

    if (isDocx) {
      fetch(preview.fileUrl)
        .then((res) => res.arrayBuffer())
        .then((buffer) => mammoth.convertToHtml({ arrayBuffer: buffer }))
        .then((result) => setDocHtml(result.value))
        .catch(() => setDocHtml("<p>Could not load document.</p>"))
        .finally(() => setDocLoading(false));
      return;
    }
    if (isTxt) {
      fetch(preview.fileUrl)
        .then((res) => res.text())
        .then((text) => {
          const escaped = text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
          setDocHtml(
            `<pre style="white-space:pre-wrap;word-break:break-word;font-family:monospace;">${escaped}</pre>`,
          );
        })
        .catch(() => setDocHtml("<p>Could not load file.</p>"))
        .finally(() => setDocLoading(false));
      return;
    }
  }, [preview]);

  const handleClosePreview = () => {
    setPreview(null);
    setDocHtml("");
  };

  const deleteDoc = async (id: string) => {
    try {
      setDeletingId(id);
      const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");
      setDocs((prev) => prev.filter((d) => d._id !== id));
      if (preview?._id === id) setPreview(null);
    } catch (err) {
      console.error(err);
      alert("Delete failed ❌");
    } finally {
      setDeletingId(null);
    }
  };

  const generateSummary = async (docId: string) => {
    try {
      if (summarizingId) return;
      setSummarizingId(docId);
      const res = await fetch("/api/ai/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ docId }),
      });
      const raw = await res.text();
      let data: unknown = {};
      if (raw) {
        try {
          data = JSON.parse(raw) as unknown;
        } catch {
          data = { raw };
        }
      }
      if (!res.ok) {
        const message =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof (data as { error?: unknown }).error === "string"
            ? (data as { error: string }).error
            : raw || `${res.status} ${res.statusText}` || "Summary failed";
        throw new Error(message);
      }
      setDocs((prev) =>
        prev.map((d) =>
          d._id === docId
            ? {
                ...d,
                summary:
                  typeof data === "object" &&
                  data !== null &&
                  "summary" in data &&
                  typeof (data as { summary?: unknown }).summary === "string"
                    ? (data as { summary: string }).summary
                    : "",
                     tags:
            typeof data === "object" &&
            data !== null &&
            "tags" in data &&
            Array.isArray((data as { tags?: unknown }).tags)
              ? (data as { tags: string[] }).tags
              : [],
              }
            : d,
        ),
      );
      setToast({ type: "success", message: "Summary generated" });
    } catch (err) {
      console.error(err);
      setToast({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Summary failed. Please try again.",
      });
    } finally {
      setSummarizingId(null);
    }
  };

  const handleSearch = async (value: string) => {
    setSearch(value);
    if (!value.trim()) {
      setFilteredDocs([]);
      return;
    }
    const res = await fetch(`/api/documents/search?q=${value}`);
    const data = await res.json();
    if (!res.ok) {
      setFilteredDocs([]);
      return;
    }
    setFilteredDocs(Array.isArray(data) ? data : []);
  };

  // ── MOVE DOC TO FOLDER ──
  const moveDocToFolder = async (docId: string, folderId: string | null) => {
    const doc = docs.find((d) => d._id === docId);
    const currentFolder = doc?.folderId?.toString() ?? null;
    if (currentFolder === folderId) return;

    await fetch(`/api/documents/${docId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folderId }),
    });

    setDocs((prev) =>
      prev.map((d) => (d._id === docId ? { ...d, folderId } : d)),
    );

    const folderName = folderId
      ? (folders.find((f) => f._id === folderId)?.name ?? "folder")
      : "All Files";
    setToast({ type: "success", message: `Moved to "${folderName}"` });
  };

  let displayDocs = docs;
  displayDocs = search
    ? filteredDocs
    : selectedFolder
      ? docs.filter((doc) => doc.folderId?.toString() === selectedFolder)
      : docs;

  return (
    <div className="flex min-h-screen bg-[#0b0f1a] text-white font-sans flex-col md:flex-row">
      {/* ── SIDEBAR ── */}
      <aside
        className={`shrink-0 flex flex-col gap-1 border-b md:border-r border-white/8 bg-[#0d1120] py-6 h-auto max-h-[45vh] md:h-screen md:max-h-none md:sticky md:top-0 overflow-y-auto overflow-x-hidden transition-all duration-300 ${
          collapsed
            ? "w-full px-2 md:w-13 md:px-2"
            : "w-full px-3 md:w-60 md:px-3"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-2 px-1">
          {!collapsed && (
            <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30">
              Folders
            </p>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`flex flex-col items-center justify-center gap-1 w-7 h-7 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition-all ${
              collapsed ? "mx-auto" : "ml-auto"
            }`}
          >
            <span className="w-3 h-[1.5px] bg-white/40 rounded-full" />
            <span className="w-3 h-[1.5px] bg-white/40 rounded-full" />
            <span className="w-3 h-[1.5px] bg-white/40 rounded-full" />
          </button>
        </div>

        {/* Create folder — hidden when collapsed */}
        {!collapsed && (
          <div className="flex gap-1.5 mb-3">
            <input
              value={newFolder}
              onChange={(e) => setNewFolder(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && createFolder()}
              placeholder="New folder…"
              className="flex-1 px-2.5 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg placeholder-white/25 focus:outline-none focus:border-sky-500/50 transition-all"
            />
            <button
              onClick={createFolder}
              disabled={creatingFolder}
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-sky-500/20 border border-sky-500/30 text-sky-300 hover:bg-sky-500/30 transition-all disabled:opacity-40 text-sm font-bold"
            >
              +
            </button>
          </div>
        )}

        {/* All Files — drop target */}
        <div className="relative group/allfiles">
          <button
            onClick={() => setSelectedFolder(null)}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverFolder("__all__");
            }}
            onDragLeave={() => setDragOverFolder(null)}
            onDrop={(e) => {
              e.preventDefault();
              const docId = e.dataTransfer.getData("docId");
              if (docId) moveDocToFolder(docId, null);
              setDragOverFolder(null);
              setDraggingDocId(null);
            }}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center gap-2 transition-all border ${
              dragOverFolder === "__all__"
                ? "bg-sky-500/30 border-sky-400/60 scale-[1.02]"
                : !selectedFolder
                  ? "bg-sky-500/15 text-sky-300 border-sky-500/20"
                  : "text-white/55 hover:bg-white/5 hover:text-white/80 border-transparent"
            }`}
          >
            <span className="shrink-0">📂</span>
            {!collapsed && (
              <>
                <span>All Files</span>
                <span className="ml-auto text-[10px] bg-white/10 px-1.5 py-0.5 rounded-full">
                  {docs.length}
                </span>
              </>
            )}
          </button>
          {collapsed && (
            <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2 py-1 bg-[#1e2535] text-white/80 text-xs rounded-lg border border-white/10 whitespace-nowrap opacity-0 group-hover/allfiles:opacity-100 transition-opacity pointer-events-none z-50">
              All Files ({docs.length})
            </div>
          )}
        </div>

        {/* Drag hint */}
        {draggingDocId && !collapsed && (
          <p className="text-[10px] text-sky-400/50 text-center px-2 mt-1 animate-pulse">
            ↑ Drop on a folder to move
          </p>
        )}

        {/* Folder list — each is a drop target */}
        <div className="flex flex-col gap-0.5 mt-1">
          {folders.map((folder) => (
            <div key={folder._id} className="flex items-center group relative">
              <button
                onClick={() => setSelectedFolder(folder._id)}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverFolder(folder._id);
                }}
                onDragLeave={() => setDragOverFolder(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  const docId = e.dataTransfer.getData("docId");
                  if (docId) moveDocToFolder(docId, folder._id);
                  setDragOverFolder(null);
                  setDraggingDocId(null);
                }}
                className={`flex-1 text-left px-3 py-2 rounded-lg text-xs flex items-center gap-2 transition-all border ${
                  dragOverFolder === folder._id
                    ? "bg-sky-500/30 border-sky-400/60 scale-[1.02]"
                    : selectedFolder === folder._id
                      ? "bg-sky-500/15 text-sky-300 border-sky-500/20"
                      : "text-white/55 hover:bg-white/5 hover:text-white/80 border-transparent"
                }`}
              >
                <span className="shrink-0">📁</span>
                {!collapsed && (
                  <span className="truncate">
                    {renamingFolderId === folder._id ? (
                      <input
                        value={newFolderName}
                        onChange={(e) => setNewFolderName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") renameFolder(folder._id);
                          if (e.key === "Escape") {
                            setRenamingFolderId(null);
                            setNewFolderName("");
                          }
                        }}
                        autoFocus
                        className="text-xs px-2 py-1 rounded bg-white/10 border border-white/20 outline-none"
                      />
                    ) : (
                      <span
                        onDoubleClick={() => {
                          setRenamingFolderId(folder._id);
                          setNewFolderName(folder.name);
                        }}
                        className="truncate cursor-pointer"
                      >
                        {folder.name}
                      </span>
                    )}
                  </span>
                )}
              </button>

              {/* Delete button — hidden when collapsed */}
              {!collapsed && (
                <button
                  onClick={() => deleteFolder(folder._id)}
                  className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 text-xs px-2 transition-opacity"
                >
                  ✕
                </button>
              )}

              {/* Tooltip when collapsed */}
              {collapsed && (
                <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2 py-1 bg-[#1e2535] text-white/80 text-xs rounded-lg border border-white/10 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                  {folder.name}
                </div>
              )}
            </div>
          ))}
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <main className="flex-1 flex flex-col min-w-0 px-4 py-6 sm:px-6 md:px-8 md:py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-white/90 tracking-tight">
            Your Documents
          </h1>
          <p className="text-sm text-white/40 mt-0.5">
            Drag a card onto a sidebar folder to move it. Preview, summarize,
            and manage uploads.
          </p>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm">
            🔍
          </span>
          <input
            type="text"
            placeholder="Search documents…"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-white/30 focus:outline-none focus:border-sky-500/40 transition-all"
          />
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center gap-2 text-white/30 text-sm">
            <span className="animate-spin">⟳</span> Loading…
          </div>
        )}

        {/* Empty state */}
        {!loading && displayDocs.length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/10 bg-white/3 p-6 sm:p-10 text-center">
            <p className="text-3xl mb-3">📄</p>
            <p className="text-white/60 font-medium text-sm">
              No documents found
            </p>
            <p className="text-white/30 text-xs mt-1">
              {search
                ? "Try a different search term."
                : selectedFolder
                  ? "Drag a file here from another folder, or upload a new one."
                  : "Upload a PDF, DOCX, or TXT to get started."}
            </p>
          </div>
        )}

        {/* ✅ Document list — full width, flex col */}
        <div className="flex flex-col gap-4">
          {displayDocs.map((doc) => (
            <div
              key={doc._id}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData("docId", doc._id);
                setDraggingDocId(doc._id);
              }}
              onDragEnd={() => {
                setDraggingDocId(null);
                setDragOverFolder(null);
              }}
              className={`group flex flex-col bg-white/4 border border-white/8 rounded-2xl p-4 transition-all duration-200 cursor-grab active:cursor-grabbing select-none ${
                draggingDocId === doc._id
                  ? "opacity-40 scale-95 border-sky-500/40"
                  : "hover:bg-white/7 hover:border-white/15"
              }`}
            >
              {/* Title & meta */}
              <div className="flex items-start gap-3 mb-3">
                <div className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-base bg-white/8 border border-white/10">
                  {doc.type.includes("pdf")
                    ? "📕"
                    : doc.type.includes("word")
                      ? "📘"
                      : "📄"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate text-white/90 leading-tight">
                    {doc.title}
                  </p>
                  <p className="text-[11px] text-white/35 mt-0.5 flex items-center gap-1.5 flex-wrap">
                    {formatSize(doc.size)}
                    {doc.folderId && (
                      <>
                        <span className="text-white/20">•</span>
                        <span className="text-sky-400/60">
                          📁{" "}
                          {folders.find(
                            (f) => f._id === doc.folderId?.toString(),
                          )?.name ?? "Folder"}
                        </span>
                      </>
                    )}
                  </p>
                </div>
                {/* Drag handle */}
                <span
                  title="Drag to move to folder"
                  className="text-white/20 group-hover:text-white/50 transition-all text-sm mt-0.5 select-none"
                >
                  ⠿
                </span>
              </div>

              {/* ✅ Summary — bullet points */}
              {doc.summary && (
                <div className="mb-3 rounded-xl border border-sky-500/15 bg-sky-500/5 px-3 py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-400/70 mb-2">
                    AI Summary
                  </p>

                  <ul className="space-y-1">
                    {doc.summary
                      // 🔥 support *, •, and new lines
                      .split(/\*|•|\n/)
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .map((point, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-1.5 text-xs text-white/65"
                        >
                          <span className="text-sky-400 mt-0.5">•</span>
                          <span>{point}</span>
                        </li>
                      ))}
                  </ul>
                </div>
              )}

              {/*doc tags ui part as part of week 6 started  */}
              {(doc.tags ?? []).length > 0 && (
                <div className="m-3 flex flex-wrap gap-1">
                  {" "}
                  {doc.tags?.map((tag, i) => (
                    <span
                      key={i}
                      className="text-[10px] px-2 py-0.5 bg-white/10 rounded"
                    >
                      {" "}
                      #{tag}{" "}
                    </span>
                  ))}{" "}
                </div>
              )}
              {/*doc tags ui part as part of week 6 ended  */}
              {/* Actions */}
              <div className="flex flex-col gap-2 mt-auto sm:flex-row">
                <button
                  onClick={() => {
                    setDocHtml("");
                    const isDocx =
                      doc.type ===
                      "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
                    const isTxt = doc.type === "text/plain";
                    setDocLoading(isDocx || isTxt);
                    setPreview(doc);
                  }}
                  className="w-full sm:w-auto sm:flex-1 py-1.5 rounded-lg text-xs font-medium text-violet-300 bg-violet-500/10 border border-violet-500/20 hover:bg-violet-500/20 transition-all"
                >
                  Open
                </button>

                <button
                  onClick={() => generateSummary(doc._id)}
                  disabled={summarizingId === doc._id}
                  className="w-full sm:w-auto sm:flex-1 py-1.5 rounded-lg text-xs font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  {summarizingId === doc._id ? "Summarizing…" : "Summarize"}
                </button>

                <button
                  onClick={() => deleteDoc(doc._id)}
                  disabled={deletingId === doc._id}
                  className="w-full sm:w-auto sm:flex-1 py-1.5 px-3 rounded-lg text-xs font-medium text-red-300 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  {deletingId === doc._id ? "…" : "Delete"}
                </button>
              </div>

              {/*ask ai component use   */}
              <AskAI docId={doc._id} />
            </div>
          ))}
        </div>
      </main>

      {/* ── TOAST ── */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50">
          <div
            className={[
              "flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-md",
              toast.type === "success"
                ? "bg-emerald-950/80 border-emerald-500/25 text-emerald-200"
                : "bg-red-950/80 border-red-500/25 text-red-200",
            ].join(" ")}
          >
            <span>{toast.type === "success" ? "✓" : "✕"}</span>
            {toast.message}
          </div>
        </div>
      )}

      {/* ── PREVIEW MODAL ── */}
      {preview && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-40"
          onClick={handleClosePreview}
        >
          <div
            className="w-full max-w-5xl h-[88vh] bg-[#0d1120] rounded-2xl overflow-hidden shadow-2xl border border-white/10 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/8 bg-white/3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-white/40 text-sm">
                  {preview.type.includes("pdf")
                    ? "📕"
                    : preview.type.includes("word")
                      ? "📘"
                      : "📄"}
                </span>
                <p className="text-sm text-white/75 truncate font-medium">
                  {preview.title}
                </p>
              </div>
              <button
                onClick={handleClosePreview}
                className="w-7 h-7 flex items-center justify-center rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-all text-xs"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-hidden">
              {docLoading ? (
                <div className="flex flex-col items-center justify-center h-full text-white/30 gap-2">
                  <span className="animate-spin text-xl">⟳</span>
                  <span className="text-sm">Loading document…</span>
                </div>
              ) : docHtml ? (
                <div
                  className="w-full h-full overflow-auto p-8 prose prose-sm max-w-none bg-white text-black"
                  dangerouslySetInnerHTML={{ __html: docHtml }}
                />
              ) : (
                <iframe
                  src={getViewerUrl(preview.fileUrl, preview.type)}
                  className="w-full h-full"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
