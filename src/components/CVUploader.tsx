
import { useState } from "react";
import { Upload, FileText, CheckCircle, AlertCircle } from "lucide-react";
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
    <div className="w-full rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-xl font-bold text-gray-900">
          Upload your CV
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Upload a text-based PDF to generate your AI career profile.
        </p>
      </div>

      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 px-5 py-10 text-center transition hover:bg-indigo-50">
        <Upload className="mb-3 h-9 w-9 text-indigo-600" />

        <span className="font-semibold text-gray-800">
          Click to upload your CV
        </span>

        <span className="mt-2 text-xs text-gray-500">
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

      {loading && (
        <p className="mt-4 text-sm text-indigo-600">
          Extracting text from your CV...
        </p>
      )}

      {success && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle size={18} />
          <FileText size={18} />
          <span>{fileName} uploaded and processed successfully.</span>
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}
    </div>
  );
}
