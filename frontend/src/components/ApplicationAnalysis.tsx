import { useState } from "react";
import type { ResumeAnalysis } from "../types/analysis.ts";

type ApplicationAnalysisProps = {
  applicationId: number;
  resumeText: string;
};

function ApplicationAnalysis({
  applicationId,
  resumeText
}: ApplicationAnalysisProps) {
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [analyzedResume, setAnalyzedResume] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function analyzeResume() {
    setLoading(true);
    setError("");
    setAnalysis(null);

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/applications/${applicationId}/analyze`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ resumeText })
        }
      );

      if (!response.ok) {
        throw new Error("Analysis failed");
      }

      const result: ResumeAnalysis = await response.json();

      setAnalysis(result);
      setAnalyzedResume(resumeText);

    } catch (error) {
      console.error(error);
      setError("Unable to analyze résumé.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button onClick={analyzeResume} disabled={loading}>
        {loading ? "Analyzing..." : "Analyze My Résumé"}
      </button>

      {error && <p>{error}</p>}

      {analysis && analyzedResume === resumeText && (
        <div>
          <h3>AI Analysis</h3>
          <p>{analysis.summary}</p>

          <h4>Matching Skills</h4>

          {analysis.matchingSkills.map((match, index) => (
            <div key={index}>
              <strong>{match.skill}</strong>
              <p>{match.evidence}</p>
            </div>
          ))}

          <h4>Skills Not Demonstrated</h4>

          <ul>
            {analysis.notDemonstratedSkills.map((skill, index) => (
                <li key={index}>{skill}</li>
            ))}
          </ul>

          <h4>Recommendations</h4>

          <ul>
            {analysis.recommendations.map((recommendation, index) => (
                <li key={index}>{recommendation}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default ApplicationAnalysis;