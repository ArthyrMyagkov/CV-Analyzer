"use client";

import { useState } from "react";
import { UploadCloud, Sparkles, Copy, Check } from "lucide-react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleImprove = async () => {
    if (!file) return;

    setLoading(true);
    setResult("");
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/improve", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setResult(data.result);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => {
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);

    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      setFile(droppedFile);
    }
  };

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center p-6">
      <div className="w-full max-w-5xl">

        <div className="mb-10 text-center">
          <h1 className="text-5xl font-semibold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Resume AI
          </h1>
          <p className="text-slate-500 mt-3 text-lg">
            Transform your resume into a premium, job-winning version
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-8">

          <label
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center gap-4 border border-dashed rounded-2xl p-10 cursor-pointer transition
              ${dragActive ? "border-indigo-400 bg-white/10" : "border-white/20 hover:border-white/40"}`}
          >
            <UploadCloud className={`w-10 h-10 ${dragActive ? "text-indigo-400" : "text-slate-400"}`} />

            <div className="text-center">
              <p className="text-sm text-slate-300">
                {file ? file.name : dragActive ? "Drop your file here" : "Click or drag your resume"}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {file?.name ? (file.name.endsWith(".pdf") || file?.name.endsWith(".doc") || file?.name.endsWith(".docx") || file?.name.endsWith(".txt")) ? "" : "Unsupported file type" :"PDF, DOCX, DOC, TXT"}
              </p>
            </div>

            <input
              type="file"
              accept=".pdf,.doc,.docx,.txt"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>

          <button
            onClick={handleImprove}
            disabled={!file || loading || !(file?.name.endsWith(".pdf") || file?.name.endsWith(".doc") || file?.name.endsWith(".docx") || file?.name.endsWith(".txt")) }
            className="mt-6 w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 disabled:opacity-40 transition font-medium shadow-lg"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? "Analyzing resume..." : "Improve Resume"}
          </button>

          {error && (
            <div className="mt-6 text-sm text-red-400 bg-red-500/10 border border-red-500/20 p-4 rounded-xl">
              {error}
            </div>
          )}

          {result && (
            <div className="mt-10">

              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Improved Resume</h2>

                <button
                  onClick={handleCopy}
                  className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/40 p-6 max-h-[500px] overflow-y-auto">
                <pre className="whitespace-pre-wrap text-sm text-slate-300 leading-relaxed">
                  {result}
                </pre>
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-slate-600 mt-8">
          Powered by NEXT.JS • Designed by Artur Miahkyi
        </p>
      </div>
    </main>
  );
}
