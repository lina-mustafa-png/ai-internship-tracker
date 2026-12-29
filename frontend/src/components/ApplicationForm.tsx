import { useState } from "react";
import type { ApplicationStatus } from "../types/application";

type ApplicationFormProps = {
  onAdd: (
    company: string,
    jobTitle: string,
    status: ApplicationStatus,
    jobDescription: string
  ) => void;

  onCancel: () => void;
};

function ApplicationForm({
  onAdd,
  onCancel
}: ApplicationFormProps) {
  const [company, setCompany] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [status, setStatus] = useState<ApplicationStatus>("Saved");
  const [jobDescription, setJobDescription] = useState("");

  return (
    <div>
      <h3>Add New Application</h3>

      <label htmlFor="company">Company Name</label>

      <input
        id="company"
        type="text"
        placeholder="Enter company name"
        value={company}
        onChange={(event) => setCompany(event.target.value)}
      />

      <label htmlFor="jobTitle">Job Title</label>

      <input
        id="jobTitle"
        type="text"
        placeholder="Enter job title"
        value={jobTitle}
        onChange={(event) => setJobTitle(event.target.value)}
      />

      <label htmlFor="status">Application Status</label>

      <select
        id="status"
        value={status}
        onChange={(event) =>
          setStatus(event.target.value as ApplicationStatus)
        }
      >
        <option value="Saved">Saved</option>
        <option value="Applied">Applied</option>
        <option value="Interview">Interview</option>
        <option value="Offer">Offer</option>
        <option value="Rejected">Rejected</option>
      </select>

      <label htmlFor="jobDescription">Job Description</label>

      <textarea
        id="jobDescription"
        placeholder="Paste the job description here..."
        value={jobDescription}
        onChange={(event) => setJobDescription(event.target.value)}
        rows={6}
      />

      <button onClick={() => onAdd(company, jobTitle, status, jobDescription)}>
        Save Application
      </button>

      <button onClick={onCancel}>
        Cancel
      </button>
    </div>
  );
}

export default ApplicationForm;