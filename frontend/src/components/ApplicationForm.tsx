import { useState } from "react";
import type { ApplicationStatus, ApplicationInput } from "../types/application";

type ApplicationFormProps = {
  onSave: (application: ApplicationInput) => void;
  onCancel: () => void;
  initialValues?: ApplicationInput;
};

function ApplicationForm({
  onSave,
  onCancel,
  initialValues
}: ApplicationFormProps) {
  const [company, setCompany] = useState(initialValues?.company ?? "");
  const [jobTitle, setJobTitle] = useState(initialValues?.jobTitle ?? "");
  const [status, setStatus] = useState<ApplicationStatus>(
    initialValues?.status ?? "Saved"
  );

  const [jobDescription, setJobDescription] =
    useState(initialValues?.jobDescription ?? "");

  const [jobUrl, setJobUrl] = useState(initialValues?.jobUrl ?? "");
  const [deadline, setDeadline] = useState(initialValues?.deadline ?? "");
  const [applicationDate, setApplicationDate] =
    useState(initialValues?.applicationDate ?? "");

  const [notes, setNotes] = useState(initialValues?.notes ?? "");

  return (
    <form
      className="application-form"
      onSubmit={event => {
        event.preventDefault();

        onSave({
          company: company.trim(),
          jobTitle: jobTitle.trim(),
          status,
          jobDescription: jobDescription.trim() || null,
          jobUrl: jobUrl.trim() || null,
          deadline: deadline || null,
          applicationDate: applicationDate || null,
          notes: notes.trim() || null
        });
      }}
    >
      <h3>
        {initialValues ? "Edit Application" : "Add New Application"}
      </h3>

      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="company">Company Name</label>
          <input
            id="company"
            type="text"
            value={company}
            onChange={event => setCompany(event.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="jobTitle">Job Title</label>
          <input
            id="jobTitle"
            type="text"
            value={jobTitle}
            onChange={event => setJobTitle(event.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="status">Application Status</label>
          <select
            id="status"
            value={status}
            onChange={event =>
              setStatus(event.target.value as ApplicationStatus)
            }
          >
            <option value="Saved">Saved</option>
            <option value="Applied">Applied</option>
            <option value="Interview">Interview</option>
            <option value="Offer">Offer</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="jobUrl">Job Posting URL</label>
          <input
            id="jobUrl"
            type="url"
            value={jobUrl}
            onChange={event => setJobUrl(event.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="deadline">Application Deadline</label>
          <input
            id="deadline"
            type="date"
            value={deadline}
            onChange={event => setDeadline(event.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="applicationDate">Date Applied</label>
          <input
            id="applicationDate"
            type="date"
            value={applicationDate}
            onChange={event =>
              setApplicationDate(event.target.value)
            }
          />
        </div>

        <div className="form-field form-field-full">
          <label htmlFor="jobDescription">Job Description</label>
          <textarea
            id="jobDescription"
            value={jobDescription}
            onChange={event =>
              setJobDescription(event.target.value)
            }
            rows={5}
          />
        </div>

        <div className="form-field form-field-full">
          <label htmlFor="notes">Personal Notes</label>
          <textarea
            id="notes"
            value={notes}
            onChange={event => setNotes(event.target.value)}
            rows={3}
          />
        </div>
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="button button-secondary"
          onClick={onCancel}
        >
          Cancel
        </button>

        <button
          type="submit"
          className="button button-primary"
        >
          {initialValues ? "Save Changes" : "Save Application"}
        </button>
      </div>
    </form>
  );
}

export default ApplicationForm;