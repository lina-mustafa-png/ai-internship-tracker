import type { Application, ApplicationStatus } from "../types/application";

type ApplicationCardProps = {
  application: Application;
  onDelete: (id: number) => void;
  onUpdateStatus: (id: number, newStatus: ApplicationStatus) => void;
};

function ApplicationCard({ application, onDelete, onUpdateStatus }: ApplicationCardProps) {
  return (
    <div>
        <h3>{application.company}</h3>
        <p>{application.jobTitle}</p>
        <p>{application.status}</p>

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