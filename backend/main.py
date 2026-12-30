from fastapi import FastAPI
from pydantic import BaseModel, Field
from typing import Literal
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session
from database import engine
from models import Application
from fastapi import UploadFile
from pypdf import PdfReader
from io import BytesIO
from ai_service import analyze_resume, ResumeAnalysis
from datetime import date
from pydantic import HttpUrl
from typing import Literal, Annotated
from pydantic import BaseModel, Field, HttpUrl, StringConstraints

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_methods=["GET", "POST", "PATCH", "DELETE", "PUT"],
    allow_headers=["Content-Type"]
)

RequiredText = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        min_length=1,
        max_length=255
    )
]

class ApplicationCreate(BaseModel):
    company: RequiredText
    jobTitle: RequiredText

    status: Literal[
        "Saved",
        "Applied",
        "Interview",
        "Offer",
        "Rejected"
    ]

    jobDescription: str | None = Field(
        default=None,
        max_length=12000
    )

    jobUrl: HttpUrl | None = None
    deadline: date | None = None
    applicationDate: date | None = None

    notes: str | None = Field(
        default=None,
        max_length=4000
    )

class ApplicationUpdate(BaseModel):
    status: Literal["Saved", "Applied", "Interview", "Offer", "Rejected"]

class ResumeAnalysisRequest(BaseModel):
    resumeText: str = Field(min_length=1, max_length=12000)

applications = [
    {
        "id": 1,
        "company": "RBC",
        "jobTitle": "GenAI Engineer Co-op",
        "status": "Applied"
    },
    {
        "id": 2,
        "company": "TD",
        "jobTitle": "Software Developer Intern",
        "status": "Saved"
    }
]

def serialize_application(application: Application):
    return {
        "id": application.id,
        "company": application.company,
        "jobTitle": application.job_title,
        "status": application.status,
        "jobDescription": application.job_description,
        "jobUrl": application.job_url,
        "deadline": application.deadline,
        "applicationDate": application.application_date,
        "notes": application.notes
    }

@app.get("/")
def read_root():
    return {"message": "Internship Tracker API is running"}

@app.get("/applications")
def get_applications():
    with Session(engine) as db:
        applications = db.scalars(
            select(Application).order_by(Application.id)
        ).all()

        return [
            serialize_application(application)
            for application in applications
        ]

@app.post("/applications", status_code=201)
def create_application(application: ApplicationCreate):
    with Session(engine) as db:
        new_application = Application(
        company=application.company,
        job_title=application.jobTitle,
        status=application.status,
        job_description=application.jobDescription,
        job_url=str(application.jobUrl) if application.jobUrl else None,
        deadline=application.deadline,
        application_date=application.applicationDate,
        notes=application.notes
    )

        db.add(new_application)
        db.commit()
        db.refresh(new_application)

        return serialize_application(new_application)

@app.patch("/applications/{id}")
def update_application(id: int, updated: ApplicationUpdate):
    with Session(engine) as db:
        application = db.get(Application, id)

        if application is None:
            raise HTTPException(
                status_code=404,
                detail="Application not found"
            )

        application.status = updated.status

        db.commit()
        db.refresh(application)

        return serialize_application(application)

@app.delete("/applications/{id}")
def delete_application(id: int):
    with Session(engine) as db:
        application = db.get(Application, id)

        if application is None:
            raise HTTPException(
                status_code=404,
                detail="Application not found"
            )

        db.delete(application)
        db.commit()

        return {"message": "Application deleted successfully"}

@app.post("/resumes/extract")
def extract_resume(file: UploadFile):
    max_size = 5 * 1024 * 1024
    contents = file.file.read(max_size + 1)

    if len(contents) > max_size:
        raise HTTPException(
            status_code=413,
            detail="File must be smaller than 5 MB"
        )

    if not contents.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid PDF"
        )

    try:
        # allows python to read file contents and opens the pdf
        reader = PdfReader(BytesIO(contents))

        if reader.is_encrypted or len(reader.pages) > 10:
            raise HTTPException(
                status_code=400,
                detail="Please upload an unlocked PDF of up to 10 pages"
            )

        extracted_text = ""

        for page in reader.pages:
            extracted_text += (page.extract_text() or "") + "\n"

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Unable to read PDF"
        )

    if not extracted_text.strip():
        raise HTTPException(
            status_code=400,
            detail="No readable text found"
        )

    return {
        "filename": file.filename,
        "text": extracted_text.strip()
    }

@app.post(
    "/applications/{id}/analyze",
    response_model=ResumeAnalysis
)
def analyze_application(
    id: int,
    request: ResumeAnalysisRequest
):
    with Session(engine) as db:
        application = db.get(Application, id)

        if application is None:
            raise HTTPException(
                status_code=404,
                detail="Application not found"
            )

        job_description = application.job_description

    if not job_description or not job_description.strip():
        raise HTTPException(
            status_code=400,
            detail="Job description is required"
        )

    if not request.resumeText.strip():
        raise HTTPException(
            status_code=400,
            detail="Resume text is required"
        )

    try:
        return analyze_resume(
            request.resumeText,
            job_description
        )

    except Exception as error:
        print(f"AI analysis failed:, {type(error).__name__}", flush=True)

        raise HTTPException(
            status_code=502,
            detail="AI analysis failed"
        )

@app.put("/applications/{id}")
def replace_application(id: int, updated: ApplicationCreate):
    with Session(engine) as db:
        application = db.get(Application, id)

        if application is None:
            raise HTTPException(
                status_code=404,
                detail="Application not found"
            )

        application.company = updated.company
        application.job_title = updated.jobTitle
        application.status = updated.status
        application.job_description = updated.jobDescription
        application.job_url = (
            str(updated.jobUrl) if updated.jobUrl else None
        )
        application.deadline = updated.deadline
        application.application_date = updated.applicationDate
        application.notes = updated.notes

        db.commit()
        db.refresh(application)

        return serialize_application(application)