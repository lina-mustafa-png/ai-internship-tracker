# AI Internship Tracker

A full-stack, AI-powered application designed to help students
manage internship applications and analyze how their résumés
align with job descriptions.

The application integrates a locally hosted large language model
to provide evidence-based skill comparisons and actionable
résumé recommendations without requiring a paid AI API.

## Features

- Create, view, edit, and delete internship applications
- Track application statuses and upcoming deadlines
- Search and filter applications
- View application statistics through an interactive dashboard
- Upload PDF résumés and extract their text
- Compare résumé qualifications against job descriptions using AI
- Identify matching skills and supporting résumé evidence
- Identify qualifications not demonstrated in the résumé
- Generate actionable recommendations
- Validate AI-generated evidence programmatically

## Application Preview


The following screenshots use fictional demonstration data.

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Application Tracking
![Application Tracking](docs/screenshots/applications.png)

### AI Résumé Analysis
![AI Analysis](docs/screenshots/ai-analysis.png)

### Application Management
![Application Form](docs/screenshots/application-form.png)

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite, CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database Migrations | Alembic |
| AI | Ollama, Qwen3 4B |
| PDF Processing | pypdf |
| Validation | Pydantic |
| Testing | Pytest |
| Containerization | Docker |
| Version Control | Git |

## System Architecture

```mermaid
flowchart TD
    A[React and TypeScript Frontend] <-->|REST API| B[FastAPI Backend]
    B <-->|SQLAlchemy| C[(PostgreSQL)]
    B --> D[PDF Text Extraction]
    B <-->|Local AI Requests| E[Ollama - Qwen3]
    E --> F[Structured Output Validation]
    F --> G[Evidence Validation]
    G --> B
```

## AI Analysis Pipeline

1. The user uploads a PDF résumé.
2. The backend extracts its text.
3. The résumé and job description are submitted to a local LLM.
4. The model generates structured JSON containing skill matches,
   evidence, qualification gaps, recommendations, and a summary.
5. Pydantic validates the response structure.
6. A custom validation function verifies that supporting
   quotations exist in the original résumé.
7. Validated results are displayed in the dashboard.

Evidence validation reduces fabricated quotations but does not
guarantee that every AI-generated interpretation is correct.

## Engineering Highlights

- Component-based frontend architecture
- RESTful API design with CRUD operations
- Relational database persistence and schema migrations
- Structured LLM outputs and prompt engineering
- Programmatic validation of AI-generated evidence
- Environment-based configuration
- Automated API and unit testing
- Responsive user interface

## Getting Started

### Prerequisites

- Node.js and npm
- Python
- Docker Desktop
- Ollama
- Git

### 1. Configure the environment

From the project root, copy the example environment file:

```powershell
Copy-Item .env.example .env
```

Configure the PostgreSQL credentials in the new `.env` file.

### 2. Start PostgreSQL

```powershell
docker compose up -d
```

### 3. Set up the backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m alembic upgrade head
```

### 4. Set up the local AI model

Ensure Ollama is installed and running, then download the model:

```powershell
ollama pull qwen3:4b
```

### 5. Start the backend

From the backend directory:

```powershell
python -m uvicorn main:app --reload
```

API documentation: http://127.0.0.1:8000/docs

### 6. Start the frontend

Open a separate terminal from the project root:

```powershell
cd frontend
Copy-Item .env.example .env.local
npm ci
npm run dev
```

Open http://localhost:5173 to access the application.

## Testing

Automated backend tests cover application lifecycle operations,
input validation, invalid AI evidence, empty evidence, and
whitespace normalization.

Run the backend tests with:

```bash
python -m pytest tests -v
```

The frontend can be checked using:

```bash
npm run lint
npm run build
```

## Privacy and Limitations

The application uses a locally hosted AI model rather than
sending résumé content to a third-party AI API.

This project is currently designed for local, single-user use.
AI-generated recommendations should be reviewed by the user.

## Author

Lina Mustafa

Computer Engineering — Software Engineering Option  
Toronto Metropolitan University