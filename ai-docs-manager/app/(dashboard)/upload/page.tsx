"use client";

import { useEffect, useRef, useState } from "react";
type Folder = {
  _id: string;
  name: string;
};
export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
 // ✅ NEW (folder state)
  const [folders, setFolders] = useState<Folder[]>([]);
  const [selectedFolder, setSelectedFolder] = useState("");
const [newFolder, setNewFolder] = useState("");
const [creatingFolder, setCreatingFolder] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const allowedTypes = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
  ];
 // ✅ fetch folders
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
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: newFolder }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Failed to create folder");
    }

    // ✅ update UI instantly
    setFolders((prev) => [data, ...prev]);

    // ✅ auto select new folder
    setSelectedFolder(data._id);

    setNewFolder("");
  } catch (err) {
    console.error(err);
    alert("Folder creation failed ❌");
  } finally {
    setCreatingFolder(false);
  }
};


  const validateFile = (f: File) => {
    if (!allowedTypes.includes(f.type)) {
      alert("Only PDF, DOCX & TXT allowed ❌");
      return false;
    }

    if (f.size > 10 * 1024 * 1024) {
      alert("Max size 10MB ❌");
      return false;
    }

    return true;
  };

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!validateFile(f)) return;
    setFile(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (!f) return;
    if (!validateFile(f)) return;
    setFile(f);
  };

  const uploadFile = () => {
    if (!file) return;

    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);
 
    if (selectedFolder) {
      formData.append("folderId", selectedFolder);
    }


    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/documents");

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const percent = Math.round((e.loaded / e.total) * 100);
        setProgress(percent);
      }
    };

    xhr.onload = () => {
      setLoading(false);
      if (xhr.status === 200) {
        alert("Upload successful ✅");
        setFile(null);
        setProgress(0);
        if (inputRef.current) inputRef.current.value = "";
      } else {
        alert("Upload failed ❌");
      }
    };

    xhr.onerror = () => {
      setLoading(false);
      alert("Something went wrong ❌");
    };

    xhr.send(formData);
  };

  return (
    <div className="min-h-screen  bg-linear-to-br from-slate-950 via-sky-900 to-slate-900   flex items-center justify-center px-6 text-white">
      <div className="w-full max-w-lg space-y-5">

        <h1 className="text-2xl font-semibold text-center">Upload Document</h1>
{/* 🔥 CREATE NEW FOLDER */}
<div className="flex gap-2">
  <input
    value={newFolder}
    onChange={(e) => setNewFolder(e.target.value)}
    placeholder="New folder"
    className="flex-1 px-3 py-2 rounded-lg bg-white/5 border border-white/20 text-sm"
  />
  <button
    onClick={createFolder}
    disabled={creatingFolder}
    className="px-3 py-2 bg-green-500/20 border border-green-500/30 rounded-lg text-sm hover:bg-green-500/30"
  >
    {creatingFolder ? "..." : "+"}
  </button>
</div>

{/* 📁 SELECT FOLDER */}
<select
  value={selectedFolder}
  onChange={(e) => setSelectedFolder(e.target.value)}
  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/20 text-sm"
>
  <option value="">📂 No Folder</option>

  {folders.map((f) => (
    <option key={f._id} value={f._id}>
      📁 {f.name}
    </option>
  ))}
</select>
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => inputRef.current?.click()}
          className="cursor-pointer border-2 border-dashed border-white/20 hover:border-white transition-all p-10 text-center rounded-xl"
        >
          <p className="text-white/80">Drag & Drop PDF, DOCX or TXT</p>
          <p className="text-white/80 text-xs mt-1">Max size 10MB</p>

          {file && (
            <p className="mt-3 text-green-400 text-sm">{file.name}</p>
          )}

          <input
            type="file"
            ref={inputRef}
            onChange={handleSelect}
            accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
            className="hidden"
          />
        </div>

        <button
          onClick={uploadFile}
          disabled={!file || loading}
          className="w-full py-2 bg-violet-500 hover:bg-violet-550 rounded-lg disabled:opacity-80"
        >
          {loading ? "Uploading..." : "Upload"}
        </button>

        {progress > 0 && (
          <div className="w-full bg-white/10 h-2 rounded">
            <div
              className="bg-violet-500 h-2 rounded transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}