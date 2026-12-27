import os
from fastapi import BackgroundTasks, Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from app.database import get_db
from app import models

app = FastAPI(title="WORLD BUILDERS Agency API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("NEXT_PUBLIC_SITE_URL", "http://localhost:3000")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class EnquiryCreate(BaseModel):
    kind: str = "project_builder"
    full_name: str
    company_name: str = ""
    email: EmailStr
    phone: str
    business_category: str = ""
    required_services: list[str] = []
    project_description: str


def dispatch_enquiry_notification(email: str, full_name: str):
    # Background task hook for Resend / SMTP / Redis worker
    print(f"[WORLD BUILDERS FastAPI Background] Notification queued for {full_name} <{email}>")


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "world-builders-api"}


@app.get("/api/v1/services")
def list_services(db: Session = Depends(get_db)):
    return db.query(models.Service).filter(models.Service.is_published.is_(True)).all()


@app.get("/api/v1/portfolio")
def list_portfolio(industry: str | None = None, db: Session = Depends(get_db)):
    q = db.query(models.PortfolioItem).filter(models.PortfolioItem.is_published.is_(True))
    if industry:
        q = q.filter(models.PortfolioItem.industry == industry)
    return q.all()


@app.post("/api/v1/enquiries", status_code=201)
def create_enquiry(
    payload: EnquiryCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    enquiry = models.Enquiry(
        kind=payload.kind,
        full_name=payload.full_name,
        company_name=payload.company_name,
        email=payload.email,
        phone=payload.phone,
        business_category=payload.business_category,
        required_services=payload.required_services,
        project_description=payload.project_description,
    )
    db.add(enquiry)
    db.flush()

    lead = models.Lead(
        enquiry_id=enquiry.id,
        full_name=payload.full_name,
        email=payload.email,
        stage="New Lead",
    )
    db.add(lead)
    db.commit()
    db.refresh(enquiry)
    background_tasks.add_task(dispatch_enquiry_notification, payload.email, payload.full_name)
    return {"ok": True, "enquiry_id": str(enquiry.id), "lead_id": str(lead.id)}


@app.patch("/api/v1/leads/{lead_id}")
def update_lead_stage(lead_id: str, stage: str, db: Session = Depends(get_db)):
    lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    lead.stage = stage
    db.commit()
    return {"ok": True, "stage": lead.stage}
