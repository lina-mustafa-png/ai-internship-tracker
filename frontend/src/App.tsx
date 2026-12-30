// useState is a React Hook that allows a component to store and update info.
import "./App.css";
import { useState, useEffect } from "react";
import ApplicationCard from "./components/ApplicationCard";
import ApplicationForm from "./components/ApplicationForm";
import type { Application, ApplicationStatus, ApplicationInput } from "./types/application";
import ResumeUpload from "./components/ResumeUpload";
import type { Resume } from "./types/resume";
import DashboardStats from "./components/DashboardStats";
import { API_URL } from "./config";

// defines a React component 
function App() {
  // showForm -> current state value, setShowForm -> update state, false -> initial state value (false = not initially displayed)
  const [showForm, setShowForm] = useState(false);
  const [applications, setApplications] = useState<Application[]>([]);
  const [resume, setResume] = useState<Resume | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<ApplicationStatus | "All">("All");
  const [editingApplication, setEditingApplication] =
    useState<Application | null>(null);

  useEffect(() => {
  async function loadApplications() {
    try {
      const response = await fetch(
        `${API_URL}/applications`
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

  async function addApplication(application: ApplicationInput) {
    if (application.company.trim() === "" || application.jobTitle.trim() === ""){
      alert("Please fill in all fields.");
      return;
    }

      try {
    const response = await fetch(
      `${API_URL}/applications`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(application)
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
        `${API_URL}/applications/${id}`,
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
      `${API_URL}/applications/${id}`,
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

async function updateApplication(
  id: number,
  application: ApplicationInput
) {
  if (!application.company.trim() || !application.jobTitle.trim()) {
    alert("Please fill in all required fields.");
    return;
  }

  try {
    const response = await fetch(
      `${API_URL}/applications/${id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(application)
      }
    );

    if (!response.ok) {
      throw new Error("Failed to update application");
    }

    const updatedApplication: Application = await response.json();

    setApplications(previous =>
      previous.map(item =>
        item.id === id ? updatedApplication : item
      )
    );

    closeForm();

  } catch (error) {
    console.error(error);
    alert("Failed to update application.");
  }
}

const filteredApplications = applications.filter(application => {
  const matchesSearch =
    application.company.toLowerCase().includes(search.toLowerCase()) ||
    application.jobTitle.toLowerCase().includes(search.toLowerCase());

  const matchesStatus =
    statusFilter === "All" ||
    application.status === statusFilter;

  return matchesSearch && matchesStatus;
});

function openEditForm(application: Application) {
  setEditingApplication(application);
  setShowForm(true);
}

function closeForm() {
  setShowForm(false);
  setEditingApplication(null);
}

  // tells React what the content should display
  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <h1>AI Internship Tracker</h1>
        <p>Manage your internship applications in one place.</p>
      </header>

      <DashboardStats applications={applications} />

      <section className="resume-panel">
        <ResumeUpload onExtract={setResume} />

        {resume && (
          <div className="uploaded-resume">
            <div>
              <strong>{resume.filename}</strong>
              <p>Ready for AI analysis</p>
            </div>

            <button
              className="button button-secondary"
              onClick={() => setResume(null)}
            >
              Remove
            </button>
          </div>
        )}
      </section>

    <div className="applications-header">
      <h2>My Applications</h2>

      <button
        className="button button-primary"
        onClick={() => {
          setEditingApplication(null);
          setShowForm(true);
        }}
      >
        + Add Application
      </button>
    </div>

      <div className="application-toolbar">
        <input
          className="search-input"
          type="text"
          placeholder="Search company or job title..."
          aria-label="Search applications"
          value={search}
          onChange={event => setSearch(event.target.value)}
        />

        <select
          className="status-filter"
          aria-label="Filter by status"
          value={statusFilter}
          onChange={event =>
            setStatusFilter(
              event.target.value as ApplicationStatus | "All"
            )
          }
        >
          <option value="All">All Statuses</option>
          <option value="Saved">Saved</option>
          <option value="Applied">Applied</option>
          <option value="Interview">Interview</option>
          <option value="Offer">Offer</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {showForm && (
        <ApplicationForm
          key={editingApplication?.id ?? "new"}
          initialValues={editingApplication ?? undefined}
          onSave={values =>
            editingApplication
            ? updateApplication(editingApplication.id, values)
            : addApplication(values)
          }
          onCancel={closeForm}
        />
      )}

      <div>
        {filteredApplications.length === 0 && ( 
          <p>
            {applications.length === 0
            ? "No applications yet."
            : "No matching applications."}
          </p>
        )}

        <div className="applications-list">
          {filteredApplications.map((application) => (
            <ApplicationCard
              key={application.id}
              application={application}
              onDelete={deleteApplication}
              onUpdateStatus={updateStatus}
              onEdit={openEditForm}
              resumeText={resume?.text ?? null}
            />
          ))}
        </div>
      </div>
    </main>
  );
}

export default App;