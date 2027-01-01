# AI Internship Tracker

A full-stack, AI-powered application designed to help students
manage internship applications and analyze how their résumés
align with job descriptions.

The application integrates a locally hosted large language model
and Retrieval-Augmented Generation (RAG) to provide evidence-based
skill comparisons and actionable résumé recommendations without
requiring a paid AI API.

## Features

- Create, view, edit, and delete internship applications
- Track application statuses and upcoming deadlines
- Search and filter applications
- View application statistics through an interactive dashboard
- Upload PDF résumés and extract their text
- Retrieve relevant résumé information using semantic search
- Compare résumé qualifications against job descriptions using RAG
- Identify matching skills and supporting résumé evidence
- Identify qualifications not demonstrated in retrieved résumé excerpts
- Generate actionable recommendations
- Validate AI-generated evidence programmatically
- Automatically retry generation when unsupported evidence is detected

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
| Embeddings | Nomic Embed Text |
| Retrieval | RAG, Semantic Search, Cosine Similarity |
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
    D --> E[Document Chunking]
    E --> F[Nomic Text Embeddings]
    B --> H[Job Description]
    H --> F
    F --> I[Cosine Similarity and Semantic Retrieval]
    I --> J[Relevant Resume Excerpts]
    J --> K[Ollama - Qwen3]
    H --> K
    K --> L[Structured Output Validation]
    L --> M[Evidence Validation]
    M -->|Unsupported Evidence| K
    M -->|Validated Analysis| B
```

## Retrieval-Augmented Generation (RAG)

The application uses a locally hosted RAG pipeline to retrieve
relevant résumé information before generating an AI analysis.
This allows the model to focus on evidence related to the
specific internship requirements.

### AI Analysis Pipeline

1. The user uploads a PDF résumé.
2. The backend extracts the résumé text.
3. Résumé text is divided into smaller, overlapping chunks.
4. Nomic Embed Text generates document and query embeddings.
5. Cosine similarity ranks résumé chunks against the job description.
6. Up to five of the most relevant résumé excerpts are retrieved.
7. Qwen3 generates structured JSON containing skill matches,
   supporting evidence, qualification gaps, recommendations,
   and a summary.
8. Pydantic validates the response structure.
9. A custom validation function verifies that supporting quotations
   exist in both the original résumé and retrieved context.
10. Generation is retried if unsupported evidence is detected.
11. Validated results are returned to the frontend.

Evidence validation reduces fabricated quotations but does not
guarantee that every AI-generated interpretation is correct.

## Engineering Highlights

- Component-based frontend architecture
- RESTful API design with CRUD operations
- Relational database persistence and schema migrations
- Retrieval-Augmented Generation (RAG)
- Document chunking and overlapping text windows
- Semantic search using text embeddings and cosine similarity
- Local large language model integration
- Structured LLM outputs and prompt engineering
- Programmatic validation of AI-generated evidence
- Automated retry and error handling
- Environment-based configuration
- Automated API, unit, and integration testing
- Responsive user interface

## Getting Started

### Prerequisites

- Node.js and npm
- Python
- Docker Desktop
- Ollama
- Git

### 1. Configure the environment

For a new installation, copy the example environment file from
the project root:

```powershell
Copy-Item .env.example .env
```

Configure the PostgreSQL credentials in the new `.env` file.
Do not overwrite an existing configuration containing your
database credentials.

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

### 4. Set up the local AI models

Ensure Ollama is installed and running, then download the
generation and embedding models:

```powershell
ollama pull qwen3:4b
ollama pull nomic-embed-text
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

The project includes 21 passing automated backend tests covering:

- Application lifecycle operations
- API input validation
- Document chunking and overlap
- Cosine similarity calculations
- Semantic retrieval and relevance ranking
- Empty input handling
- AI-generated evidence validation
- RAG integration and retry behaviour

AI unit tests use mocked responses to test retrieval and validation
logic without requiring live model generation.

From the backend directory, run the AI unit tests with:

```powershell
python -m pytest tests/test_rag_service.py tests/test_ai_service.py -v
```

The complete backend test suite requires a separate PostgreSQL
database named `internship_tracker_test`.

Run the complete suite in a separate terminal with the test
database explicitly configured:

```powershell
$previousDb = $env:POSTGRES_DB

try {
    $env:POSTGRES_DB = "internship_tracker_test"
    python -c "from database import engine; assert engine.url.database == 'internship_tracker_test'"

    if ($LASTEXITCODE -ne 0) {
        throw "Test database verification failed."
    }

    python -m pytest tests -v
}
finally {
    if ($null -eq $previousDb) {
        Remove-Item Env:POSTGRES_DB -ErrorAction SilentlyContinue
    }
    else {
        $env:POSTGRES_DB = $previousDb
    }
}
```

The frontend can be checked using:

```bash
npm run lint
npm run build
```

## Privacy and Limitations

The application uses locally hosted AI models rather than
sending résumé content to a third-party AI API.

Document embeddings and semantic retrieval are processed in
memory. The analysis uses retrieved résumé excerpts rather than
an exhaustive review of every résumé section.

Missing evidence does not necessarily mean a candidate lacks
a particular qualification.

This project is currently designed for local, single-user use.
AI-generated recommendations should be reviewed by the user.

## Author

Lina Mustafa

Computer Engineering — Software Engineering Option
Toronto Metropolitan University