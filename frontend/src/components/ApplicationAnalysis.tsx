import { useState } from "react";
import type { ResumeAnalysis } from "../types/analysis.ts";
import { API_URL } from "../config";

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
  const [expanded, setExpanded] = useState(true);

  async function analyzeResume() {
    setLoading(true);
    setError("");
    setAnalysis(null);

    try {
      const response = await fetch(
        `${API_URL}/applications/${applicationId}/analyze`,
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
      setExpanded(true);

    } catch (error) {
      console.error(error);
      setError("Unable to analyze résumé.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
        <button
            className="button button-primary"
            onClick={analyzeResume}
            disabled={loading}
        >
            {loading ? "Analyzing..." : "Analyze My Résumé"}
        </button>

        {loading && (
          <p className="muted-text" role="status">
            Comparing your résumé against the job description.
            Local AI processing may take a minute or longer.
          </p>
        )}

      {error && <p>{error}</p>}

      {analysis && analyzedResume === resumeText && (
        <div className="analysis-result">
          <div className="analysis-header">
            <h3>AI Analysis</h3>

            <button
                className="button button-secondary"
                onClick={() => setExpanded(previous => !previous)}
                aria-expanded={expanded}
            >
                {expanded ? "Hide Analysis" : "Show Analysis"}
            </button>
        </div>

        {expanded && (
            <div>
                <p>{analysis.summary}</p>

                <p className="analysis-disclaimer">
                    AI-generated analysis may contain inaccuracies.
                    Review all suggestions against your résumé and the
                    original job description.
                </p>

                <h4>Matching Skills</h4>

                {analysis.matchingSkills.map((match, index) => (
                    <div className="skill-match" key={index}>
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
        )}
    </div>
  );
}

export default ApplicationAnalysis;