from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import secrets
import csv
from io import StringIO
from fastapi.responses import StreamingResponse

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# HTTP Basic Auth for admin
security = HTTPBasic()

# Admin credentials
ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "123456"

def verify_admin(credentials: HTTPBasicCredentials = Depends(security)):
    correct_username = secrets.compare_digest(credentials.username, ADMIN_USERNAME)
    correct_password = secrets.compare_digest(credentials.password, ADMIN_PASSWORD)
    if not (correct_username and correct_password):
        raise HTTPException(
            status_code=401,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Basic"},
        )
    return credentials.username

# ============ Models ============

class CandidateCreate(BaseModel):
    name: str
    email: str
    register_number: str
    phone: str

class Candidate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    register_number: str
    phone: str
    test_start_time: Optional[datetime] = None
    test_end_time: Optional[datetime] = None
    auto_submitted: bool = False
    answers: dict = Field(default_factory=dict)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CandidateResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    name: str
    email: str
    register_number: str
    phone: str
    test_start_time: Optional[str] = None
    test_end_time: Optional[str] = None
    auto_submitted: bool = False
    answers: dict = Field(default_factory=dict)
    created_at: Optional[str] = None

class QuestionCreate(BaseModel):
    scenario: str
    options: dict  # {"A": "...", "B": "...", "C": "...", "D": "..."}

class Question(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    scenario: str
    options: dict
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class QuestionResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    scenario: str
    options: dict

class TestSubmission(BaseModel):
    candidate_id: str
    answers: dict
    auto_submitted: bool = False

class TestStart(BaseModel):
    candidate_id: str

# ============ Helper Functions ============

def datetime_to_str(dt):
    if dt is None:
        return None
    if isinstance(dt, str):
        return dt
    return dt.isoformat()

def str_to_datetime(s):
    if s is None:
        return None
    if isinstance(s, datetime):
        return s
    return datetime.fromisoformat(s.replace('Z', '+00:00'))

# ============ Public Routes ============

@api_router.get("/")
async def root():
    return {"message": "Situational Judgement Test API"}

# Register candidate
@api_router.post("/candidates", response_model=CandidateResponse)
async def register_candidate(input: CandidateCreate):
    candidate = Candidate(**input.model_dump())
    
    doc = candidate.model_dump()
    doc['created_at'] = datetime_to_str(doc['created_at'])
    doc['test_start_time'] = datetime_to_str(doc['test_start_time'])
    doc['test_end_time'] = datetime_to_str(doc['test_end_time'])
    
    await db.candidates.insert_one(doc)
    
    return CandidateResponse(
        id=candidate.id,
        name=candidate.name,
        email=candidate.email,
        register_number=candidate.register_number,
        phone=candidate.phone,
        test_start_time=doc['test_start_time'],
        test_end_time=doc['test_end_time'],
        auto_submitted=candidate.auto_submitted,
        answers=candidate.answers,
        created_at=doc['created_at']
    )

# Start test - record start time
@api_router.post("/test/start")
async def start_test(input: TestStart):
    start_time = datetime.now(timezone.utc)
    
    result = await db.candidates.update_one(
        {"id": input.candidate_id},
        {"$set": {"test_start_time": datetime_to_str(start_time)}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    return {"message": "Test started", "start_time": datetime_to_str(start_time)}

# Submit test
@api_router.post("/test/submit")
async def submit_test(input: TestSubmission):
    end_time = datetime.now(timezone.utc)
    
    result = await db.candidates.update_one(
        {"id": input.candidate_id},
        {
            "$set": {
                "test_end_time": datetime_to_str(end_time),
                "answers": input.answers,
                "auto_submitted": input.auto_submitted
            }
        }
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    return {"message": "Test submitted", "end_time": datetime_to_str(end_time), "auto_submitted": input.auto_submitted}

# Get questions (public)
@api_router.get("/questions", response_model=List[QuestionResponse])
async def get_questions():
    questions = await db.questions.find({}, {"_id": 0}).to_list(100)
    
    if len(questions) == 0:
        # Return default questions if none exist
        default_questions = [
            {
                "id": "q1",
                "scenario": "You are a new employee in a marketing team. Your manager has assigned you a task with a tight deadline, but you realize you don't fully understand what is expected. Several team members seem busy with their own work. How would you respond?",
                "options": {
                    "A": "Start working on the task based on your best interpretation and hope it meets expectations.",
                    "B": "Approach your manager politely to ask for clarification on the task requirements and expected outcomes.",
                    "C": "Wait until a team member becomes available and ask them to explain what your manager wants.",
                    "D": "Send an email to your manager asking for written clarification to ensure you have a record of the requirements."
                }
            },
            {
                "id": "q2",
                "scenario": "You recently submitted a paper to an upcoming professional conference that will be attended by many people from your industry and from universities globally. You have attended the conference in the past and you know it is highly regarded in the industry. The paper is a summary of some very complex research you have been undertaking with key findings that you believe people will find very interesting and useful. Upon learning that it has been accepted, your manager asks you to think about how you will present your findings in order to make the biggest impact. You only have a short time slot for your presentation. How would you respond?",
                "options": {
                    "A": "Say that you intend to use a lot of graphics and images to try and draw out a handful of key messages.",
                    "B": "Say that you will spend a small amount of time introducing your approach to the research, but will mainly discuss your key findings and conclusions.",
                    "C": "Say that you intend to create a presentation that mirrors the wider research paper that you wrote with similar section headers.",
                    "D": "Ask your manager what they think would be the best approach to use based on their experience."
                }
            },
            {
                "id": "q3",
                "scenario": "You are working on a group project with four colleagues. One team member has been consistently missing deadlines and not attending meetings. This is affecting the project timeline and team morale. The project is due in two weeks. How would you respond?",
                "options": {
                    "A": "Report the colleague's behavior directly to your supervisor without discussing it with them first.",
                    "B": "Have a private conversation with the colleague to understand if there are any underlying issues and offer support.",
                    "C": "Redistribute their work among the remaining team members to ensure the project stays on track.",
                    "D": "Bring up the issue in the next team meeting so everyone can discuss it together."
                }
            },
            {
                "id": "q4",
                "scenario": "You notice that a new process implemented by management is causing significant delays in your department's workflow. Your colleagues are frustrated, but no one has raised the issue formally. You have some ideas for improvements. How would you respond?",
                "options": {
                    "A": "Continue following the new process exactly as instructed and wait for management to notice the issues.",
                    "B": "Document the specific problems and your proposed solutions, then request a meeting with your manager to discuss them.",
                    "C": "Start implementing your own modifications to the process to make your work more efficient.",
                    "D": "Discuss your concerns with colleagues and collectively decide to approach management as a group."
                }
            },
            {
                "id": "q5",
                "scenario": "A client has sent an urgent email requesting information that you don't have access to. Your manager, who would normally handle this, is in meetings all day and unreachable. The client has emphasized that they need a response within the hour. How would you respond?",
                "options": {
                    "A": "Wait for your manager to become available and ask them to respond to the client as soon as possible.",
                    "B": "Reply to the client explaining that your manager is unavailable and provide a realistic timeframe for when they can expect a response.",
                    "C": "Try to find someone else in the company who might have the information and coordinate a response.",
                    "D": "Attempt to gather what information you can and send a partial response to the client."
                }
            },
            {
                "id": "q6",
                "scenario": "You are working in a department store. A customer approaches you to ask about a particular item they are looking for. This item was stocked in store previously. However, it was very popular and may be sold out, but the customer is adamant that they want this item. What do you do?",
                "options": {
                    "A": "Tell the customer that you don't have the product as it is more than likely sold out.",
                    "B": "Check on the store system to see if the item is in stock and apologize if it isn't.",
                    "C": "Check on the system to see if the item is in stock. If it isn't, try to find an alternative item similar to what the customer is looking for.",
                    "D": "Give the customer a generic area to look and hope that they find what they're looking for."
                }
            }
        ]
        return default_questions
    
    return questions

# ============ Admin Routes ============

# Admin login verification
@api_router.post("/admin/login")
async def admin_login(credentials: HTTPBasicCredentials = Depends(security)):
    verify_admin(credentials)
    return {"message": "Login successful", "username": credentials.username}

# Get all candidates (admin)
@api_router.get("/admin/candidates", response_model=List[CandidateResponse])
async def get_candidates(
    from_date: Optional[str] = None,
    to_date: Optional[str] = None,
    phone: Optional[str] = None,
    email: Optional[str] = None,
    credentials: HTTPBasicCredentials = Depends(security)
):
    verify_admin(credentials)
    
    query = {}
    
    if phone:
        query["phone"] = {"$regex": phone, "$options": "i"}
    
    if email:
        query["email"] = {"$regex": email, "$options": "i"}
    
    if from_date or to_date:
        date_query = {}
        if from_date:
            date_query["$gte"] = from_date
        if to_date:
            date_query["$lte"] = to_date + "T23:59:59"
        query["created_at"] = date_query
    
    candidates = await db.candidates.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    
    return candidates

# Export candidates to CSV
@api_router.get("/admin/candidates/export")
async def export_candidates(
    from_date: Optional[str] = None,
    to_date: Optional[str] = None,
    phone: Optional[str] = None,
    email: Optional[str] = None,
    credentials: HTTPBasicCredentials = Depends(security)
):
    verify_admin(credentials)
    
    query = {}
    
    if phone:
        query["phone"] = {"$regex": phone, "$options": "i"}
    
    if email:
        query["email"] = {"$regex": email, "$options": "i"}
    
    if from_date or to_date:
        date_query = {}
        if from_date:
            date_query["$gte"] = from_date
        if to_date:
            date_query["$lte"] = to_date + "T23:59:59"
        query["created_at"] = date_query
    
    candidates = await db.candidates.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    
    # Create CSV
    output = StringIO()
    writer = csv.writer(output)
    
    # Header
    writer.writerow(["Name", "Email", "Phone", "Register Number", "Test Start Time", "Test End Time", "Auto Submitted", "Created At"])
    
    for candidate in candidates:
        writer.writerow([
            candidate.get("name", ""),
            candidate.get("email", ""),
            candidate.get("phone", ""),
            candidate.get("register_number", ""),
            candidate.get("test_start_time", ""),
            candidate.get("test_end_time", ""),
            "Yes" if candidate.get("auto_submitted", False) else "No",
            candidate.get("created_at", "")
        ])
    
    output.seek(0)
    
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=candidates.csv"}
    )

# Add question (admin)
@api_router.post("/admin/questions", response_model=QuestionResponse)
async def add_question(input: QuestionCreate, credentials: HTTPBasicCredentials = Depends(security)):
    verify_admin(credentials)
    
    question = Question(**input.model_dump())
    
    doc = question.model_dump()
    doc['created_at'] = datetime_to_str(doc['created_at'])
    
    await db.questions.insert_one(doc)
    
    return QuestionResponse(id=question.id, scenario=question.scenario, options=question.options)

# Update question (admin)
@api_router.put("/admin/questions/{question_id}", response_model=QuestionResponse)
async def update_question(question_id: str, input: QuestionCreate, credentials: HTTPBasicCredentials = Depends(security)):
    verify_admin(credentials)
    
    result = await db.questions.update_one(
        {"id": question_id},
        {"$set": {"scenario": input.scenario, "options": input.options}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Question not found")
    
    return QuestionResponse(id=question_id, scenario=input.scenario, options=input.options)

# Delete question (admin)
@api_router.delete("/admin/questions/{question_id}")
async def delete_question(question_id: str, credentials: HTTPBasicCredentials = Depends(security)):
    verify_admin(credentials)
    
    result = await db.questions.delete_one({"id": question_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Question not found")
    
    return {"message": "Question deleted"}

# Get all questions (admin)
@api_router.get("/admin/questions", response_model=List[QuestionResponse])
async def get_admin_questions(credentials: HTTPBasicCredentials = Depends(security)):
    verify_admin(credentials)
    
    questions = await db.questions.find({}, {"_id": 0}).to_list(100)
    return questions

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
