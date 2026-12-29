// useState is a React Hook that allows a component to store and update info.
import { useState, useEffect } from "react";
import ApplicationCard from "./components/ApplicationCard";
import ApplicationForm from "./components/ApplicationForm";
import type { Application, ApplicationStatus } from "./types/application";
import ResumeUpload from "./components/ResumeUpload";
import type { Resume } from "./types/resume";

// defines a React component 
function App() {
  // showForm -> current state value, setShowForm -> update state, false -> initial state value (false = not initially displayed)
  const [showForm, setShowForm] = useState(false);
  const [applications, setApplications] = useState<Application[]>([]);
  const [resume, setResume] = useState<Resume | null>(null);

  useEffect(() => {
  async function loadApplications() {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/applications"
      );

      if (!response.ok) {
        throw new Error("Failed to load applications");
      }

      const data: Application[] = await response.json();

      setApplications(data);
    } catch (error) {
      console.error(error);
    }
  }

  loadApplications();
  }, []);

  async function addApplication(
    company: string,
    jobTitle: string,
    status: ApplicationStatus,
    jobDescription: string
  ) {
    if (company.trim() === "" || jobTitle.trim() === ""){
      alert("Please fill in all fields.");
      return;
    }

      try {
    const response = await fetch(
      "http://127.0.0.1:8000/applications",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          company,
          jobTitle,
          status,
          jobDescription: jobDescription.trim() || null
        })
      }
    );

    if (!response.ok) {
      throw new Error("Failed to add application");
    }

    const newApplication: Application = await response.json();

    setApplications(previous => [...previous, newApplication]);

    setShowForm(false);

  } catch (error) {
    console.error(error);
    alert("Failed to add application.");
  }
}


  async function deleteApplication(id: number) {
    if (!confirm("Are you sure you want to delete this application?")) {
      return;
    }

      try {
        const response = await fetch(
        `http://127.0.0.1:8000/applications/${id}`,
      {
        method: "DELETE"
      }
    );

    if (!response.ok) {
      throw new Error("Failed to delete application");
    }

    setApplications(previous =>
      previous.filter(application => application.id !== id)
    );

  } catch (error) {
    console.error(error);
    alert("Failed to delete application.");
  }
}

async function updateStatus(id: number, newStatus: ApplicationStatus) {
    try {
      const response = await fetch(
      `http://127.0.0.1:8000/applications/${id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          status: newStatus
        })
      }
    );

    if (!response.ok) {
      throw new Error("Failed to update status");
    }

    const updatedApplication: Application = await response.json();

    setApplications(previous =>
      previous.map(application => application.id === id ? updatedApplication : application)
    );

  } catch (error) {
    console.error(error);
    alert("Failed to update status.");
  }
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
        <ApplicationForm
          onAdd={addApplication}
          onCancel={() => setShowForm(false)}
          />
      )}

      <ResumeUpload onExtract={setResume} />
      {resume && (
        <div>
          <p>Uploaded résumé: {resume.filename}</p>
          <button onClick={() => setResume(null)}>
            Remove Résumé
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
            resumeText={resume?.text ?? null}
          />
        ))}
      </div>
    </main>
  );
}

export default App;