
import { useState } from "react";
import { Upload, FileText, CheckCircle, AlertCircle, LoaderCircle } from "lucide-react";
import { extractTextFromPDF } from "../services/pdfService";

interface CVUploaderProps {
  onTextExtracted: (text: string, fileName: string) => void;
}

export default function CVUploader({
  onTextExtracted,
}: CVUploaderProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const [success, setSuccess] = useState(false);
  const [dragging, setDragging] = useState(false);

  async function handleFile(file?: File) {
    if (!file) return;

    setLoading(true);
    setError("");
    setSuccess(false);
    setFileName("");

    try {
      const text = await extractTextFromPDF(file);

      setFileName(file.name);
      setSuccess(true);

      onTextExtracted(text, file.name);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not process your CV."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="surface w-full p-6 md:p-7">
      <div className="mb-5 flex items-start gap-3">
        <span className="bg-ombre flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-lg shadow-blue-500/20">
          <FileText size={19} />
        </span>
        <div>
          <h2 className="text-lg font-bold text-ink-900">
            Upload your CV
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Upload a text-based PDF to generate your AI career profile.
          </p>
        </div>
      </div>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!loading) handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`group relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed px-5 py-12 text-center transition-all duration-300 ${
          dragging
            ? "scale-[1.01] border-blue-500 bg-blue-50/70"
            : "border-slate-300 bg-ombre-soft hover:border-blue-400"
        } ${loading ? "pointer-events-none" : ""}`}
      >
        <span
          className={`bg-ombre mb-4 flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-xl shadow-blue-500/30 transition-transform duration-300 ${
            loading ? "animate-pulse" : "group-hover:-translate-y-1"
          }`}
        >
          {loading ? <LoaderCircle className="h-7 w-7 animate-spin" /> : <Upload className="h-7 w-7" />}
        </span>

        <span className="font-semibold text-ink-900">
          {loading ? "Reading your CV…" : dragging ? "Drop your CV here" : "Click to upload or drag your CV here"}
        </span>

        <span className="mt-2 text-xs text-slate-500">
          PDF only · Maximum 5 MB · Up to 15 pages
        </span>

        <input
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          disabled={loading}
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.currentTarget.value = "";
          }}
        />
      </label>

      {success && (
        <div className="animate-rise mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700 ring-1 ring-emerald-600/10">
          <CheckCircle size={18} className="shrink-0" />
          <span><strong>{fileName}</strong> uploaded and processed successfully.</span>
        </div>
      )}

      {error && (
        <div role="alert" className="animate-rise mt-4 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 ring-1 ring-rose-600/10">
          <AlertCircle size={18} className="shrink-0" />
          {error}
        </div>
      )}
    </div>
  );
}
