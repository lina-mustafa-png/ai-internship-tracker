import { useState } from "react";
import type { Resume } from "../types/resume";

type ResumeUploadProps = {
  onExtract: (resume: Resume) => void;
};

function ResumeUpload({ onExtract }: ResumeUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function uploadResume() {
    if (!file) {
      setError("Please select a PDF.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        "http://127.0.0.1:8000/resumes/extract",
        {
          method: "POST",
          body: formData
        }
      );

      if (!response.ok) {
        throw new Error("Failed to process résumé");
      }

      const resume: Resume = await response.json();

      onExtract(resume);

    } catch (error) {
      console.error(error);
      setError("Unable to process your résumé.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2>My Résumé</h2>

      <input
        type="file"
        accept=".pdf,application/pdf"
        onChange={(event) =>
          setFile(event.target.files?.[0] ?? null)
        }
      />

      <button
        onClick={uploadResume}
        disabled={loading || !file}
      >
        {loading ? "Processing..." : "Upload Résumé"}
      </button>

      {error && <p>{error}</p>}
    </div>
  );
}

export default ResumeUpload;