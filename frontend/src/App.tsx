// useState is a React Hook that allows a component to store and update info.
import { useState } from "react";
import ApplicationCard from "./components/ApplicationCard";
import type {
  Application,
  ApplicationStatus
} from "./types/application";

// defines a React component 
function App() {
  // showForm -> current state value, setShowForm -> update state, false -> initial state value (false = not initially displayed)
  const [showForm, setShowForm] = useState(false);
  const [company, setCompany] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [applications, setApplications] = useState<Application[]>([]);
  const [status, setStatus] = useState<ApplicationStatus>("Saved");

  function addApplication() {
    if (company.trim() === "" || jobTitle.trim() === ""){
      alert("Please fill in all fields.");
      return;
    }

    const newApplication: Application = {
      id: Date.now(),
      company: company,
      jobTitle: jobTitle,
      status: status
    };

    setApplications([...applications, newApplication]);

    setCompany("");
    setJobTitle("");
    setStatus("Saved");
    setShowForm(false);
}

  function deleteApplication(id: number) {
    if (confirm("Are you sure you want to delete this application?")) {
      setApplications(
        applications.filter((application) => application.id !== id)
      );
    }
}

function updateStatus(id: number, newStatus: ApplicationStatus) {
  setApplications(
    applications.map((application) =>
      // ternary operator (shorter if-else statement)
      application.id === id
        ? { ...application, status: newStatus }
        : application
    )
  );
}

  // tells React what the content should display
  return (
    <main>
      <h1>AI Internship Tracker</h1>
      <p>Manage your internship applications in one place.</p>

      <h2>My Applications</h2>
      <button onClick={() => setShowForm(true)}>
        Add Application
      </button>

      {showForm && (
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

          <button onClick={addApplication}>
            Save Application
          </button>

          <button onClick={() => setShowForm(false)}>
            Cancel
          </button>
        </div>
      )}

      <div>
        {applications.length === 0 && ( <p>No applications yet.</p>)}
        {applications.map((application) => (
          <ApplicationCard
            key={application.id}
            application={application}
            onDelete={deleteApplication}
            onUpdateStatus={updateStatus}
          />
        ))}
      </div>
    </main>
  );
}

export default App;