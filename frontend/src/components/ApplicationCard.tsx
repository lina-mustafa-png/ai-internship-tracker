import type { Application, ApplicationStatus } from "../types/application";
import ApplicationAnalysis from "./ApplicationAnalysis";

type ApplicationCardProps = {
  application: Application;
  onDelete: (id: number) => void;
  onUpdateStatus: (id: number, newStatus: ApplicationStatus) => void;
  resumeText: string | null;
};

function ApplicationCard({ application, onDelete, onUpdateStatus, resumeText }: ApplicationCardProps) {
  return (
    <div>
        <h3>{application.company}</h3>
        <p>{application.jobTitle}</p>

        {resumeText && application.jobDescription ? (
            <ApplicationAnalysis
            applicationId={application.id}
            resumeText={resumeText}
        />
        ) : (
            <p>Upload a résumé and provide a job description to analyze.</p>
        )}

        {application.jobDescription && (
            <details>
                <summary>Job Description</summary>
                <p>{application.jobDescription}</p>
            </details>
        )}

        <select
            value={application.status}
            onChange={(event) =>
                onUpdateStatus(
                    application.id,
                    event.target.value as ApplicationStatus
                )
            }
        >
            <option value="Saved">Saved</option>
            <option value="Applied">Applied</option>
            <option value="Interview">Interview</option>
            <option value="Offer">Offer</option>
            <option value="Rejected">Rejected</option>
        </select>

        <button onClick={() => onDelete(application.id)}>
            Delete
        </button>
    </div>
  );
}

export default ApplicationCard;