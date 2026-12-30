import type { Application, ApplicationStatus } from "../types/application";
import ApplicationAnalysis from "./ApplicationAnalysis";

type ApplicationCardProps = {
  application: Application;
  onDelete: (id: number) => void;
  onUpdateStatus: (id: number, newStatus: ApplicationStatus) => void;
  onEdit: (application: Application) => void;
  resumeText: string | null;
};

function ApplicationCard({ application, onDelete, onUpdateStatus, resumeText, onEdit }: ApplicationCardProps) {

    const daysRemaining = application.deadline
        ? Math.round(
            (
                Date.parse(application.deadline) -
                Date.parse(new Date().toLocaleDateString("en-CA"))
            ) / (1000 * 60 * 60 * 24)
        )
    : null;

    let deadlineClass = "";
    let deadlineText = "";

    if (daysRemaining !== null) {
        if (daysRemaining < 0) {
            deadlineClass = "expired";
            deadlineText = "Deadline passed";
        } else if (daysRemaining === 0) {
            deadlineClass = "urgent";
            deadlineText = "Due today";
        } else if (daysRemaining <= 3) {
            deadlineClass = "urgent";
            deadlineText = daysRemaining === 1
                ? "1 day left"
                : `${daysRemaining} days left`;
        } else if (daysRemaining <= 7) {
            deadlineClass = "soon";
            deadlineText = `${daysRemaining} days left`;
        } else {
            deadlineClass = "normal";
            deadlineText = `${daysRemaining} days left`;
        }
    }

    return (
        <article className="application-card">
            <div className="application-card-header">
                <div>
                    <h3>{application.company}</h3>
                    <p className="job-title">{application.jobTitle}</p>
                </div>

                <select
                    className={`status-select status-${application.status.toLowerCase()}`}
                    aria-label="Application status"
                    value={application.status}
                    onChange={event =>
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
            </div>

            <div className="application-meta">
                {application.jobUrl && (
                    <a
                        href={application.jobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        View Job Posting ↗
                    </a>
                )}

                {application.deadline && (
                    <span>Deadline: {application.deadline}</span>
                )}

                {daysRemaining !== null && application.status === "Saved" && (
                    <span className={`deadline-badge deadline-${deadlineClass}`}>
                        {deadlineText}
                    </span>
                )}

                {application.applicationDate && (
                    <span>Applied: {application.applicationDate}</span>
                )}
            </div>

                {application.jobDescription && (
                    <details>
                        <summary>Job Description</summary>
                        <p>{application.jobDescription}</p>
                    </details>
                )}

                {application.notes && (
                    <details>
                        <summary>Personal Notes</summary>
                        <p>{application.notes}</p>
                    </details>
                )}

                <div className="analysis-section">
                    {resumeText && application.jobDescription ? (
                        <ApplicationAnalysis
                            key={application.jobDescription}
                            applicationId={application.id}
                            resumeText={resumeText}
                        />
                    ) : (
                        <p className="muted-text">
                            Upload a résumé and add a job description to analyze.
                        </p>
                    )}
                </div>

                <div className="card-actions">
                    <button
                        className="button button-secondary"
                        onClick={() => onEdit(application)}
                    >
                        Edit
                    </button>

                    <button
                        className="button button-danger"
                        onClick={() => onDelete(application.id)}
                    >
                        Delete
                    </button>
                </div>
        </article>
    );
}
export default ApplicationCard;