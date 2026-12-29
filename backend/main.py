from fastapi import FastAPI
from pydantic import BaseModel
from typing import Literal
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session
from database import engine
from models import Application

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Content-Type"]
)

class ApplicationCreate(BaseModel):
    company: str
    jobTitle: str
    status: Literal["Saved", "Applied", "Interview", "Offer", "Rejected"]

class ApplicationUpdate(BaseModel):
    status: Literal["Saved", "Applied", "Interview", "Offer", "Rejected"]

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
        "status": application.status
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
            status=application.status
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