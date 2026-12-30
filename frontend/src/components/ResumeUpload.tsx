import { useState } from "react";
import type { Resume } from "../types/resume";
import { API_URL } from "../config";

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
        `${API_URL}/resumes/extract`,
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
    <div className="resume-upload">
      <div>
        <h2>My Résumé</h2>

        <p className="muted-text">
          Upload a PDF to compare your qualifications
          against job descriptions.
        </p>
      </div>

      <div className="resume-controls">
        <input
          type="file"
          accept=".pdf,application/pdf"
          aria-label="Select résumé PDF"
          onChange={event =>
            setFile(event.target.files?.[0] ?? null)
          }
        />

        <button
          className="button button-primary"
          onClick={uploadResume}
          disabled={loading || !file}
        >
          {loading ? "Processing..." : "Upload Résumé"}
        </button>
      </div>

      {error && (
        <p className="error-text" role="alert">{error}</p>
      )}
    </div>
  );
}

export default ResumeUpload;