from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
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
    options: List[str]  # Changed from dict to list of strings

class Question(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    scenario: str
    options: List[str]  # List of answer options without correct marking
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class QuestionResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    scenario: str
    options: List[str]

class TestSubmission(BaseModel):
    candidate_id: str
    answers: dict
    auto_submitted: bool = False

class TestStart(BaseModel):
    candidate_id: str

# ============ Default Questions from Document ============

DEFAULT_QUESTIONS = [
    {
        "id": "q1",
        "scenario": "You are working as a graduate trainee in a large bank. While undertaking your placement with the customer service team, you take a call from an upset client. He is claiming that he was expecting a refund on some banking fees he was wrongly charged for, but he has not received them yet. He explains that a colleague of yours promised the refund would be in his account today, but the money has not arrived. He is getting more upset and is raising his voice. What would you say to him?",
        "options": [
            "\"Let me check with the colleague you mentioned about what the situation is. If you can hold it for a couple of minutes I will speak to them and will be back with you in no time.\"",
            "\"I am sure there is a logical explanation for this. If you give me your details I will look into it for you.\"",
            "\"I will do all I can to help you with this issue. If you give me your account details, I will investigate what has happened here.\"",
            "\"Sir, I can hear that you are really upset, but I need you to calm down so that I can help you.\""
        ]
    },
    {
        "id": "q2",
        "scenario": "You recently submitted a paper to an upcoming professional conference that will be attended by many people from your industry and from universities globally. You have attended the conference in the past and you know it is highly regarded in the industry. The paper is a summary of some very complex research you have been undertaking with key findings that you believe people will find very interesting and useful. Upon learning that it has been accepted, your manager asks you to think about how you will present your findings in order to make the biggest impact. You only have a short time slot for your presentation. How would you respond?",
        "options": [
            "Say that you will spend a small amount of time introducing your approach to the research, but will mainly discuss your key findings and conclusions.",
            "Say that you intend to use a lot of graphics and images to try and draw out a handful of key messages.",
            "Say that you intend to create a presentation that mirrors the wider research paper that you wrote with similar section headers.",
            "Ask your manager what they think would be the best approach to use based on their experience."
        ]
    },
    {
        "id": "q3",
        "scenario": "As part of your graduate training scheme with a large energy company, you have been undertaking a variety of placements with different departments in the business. You are close to finishing a really successful placement in the Procurement team and will be moving onto the Finance team in a week's time. At lunchtime, a colleague from Procurement, who you have become quite close to, takes you aside and warns you that there are a number of people in the Finance team who she has had problems with in the past. She says that there are people in Finance who are not to be trusted in her view and that you would be better off avoiding them if you can. What would you say?",
        "options": [
            "\"I don't think it is appropriate for you to talk about people in this manner and I'm afraid it's probably best if we end this conversation now.\"",
            "\"What are you basing that opinion on? Could it be that you misinterpreted their actions or intentions towards you?\"",
            "\"What makes you think they can't be trusted? What advice can you offer about how to work with them?\"",
            "\"Thanks for flagging that but it's probably better if I go there with an open mind rather than having preconceptions about my future colleagues.\""
        ]
    },
    {
        "id": "q4",
        "scenario": "Your position as a graduate trainee with a global bank means that you are currently working in a high street branch. Your manager has asked you to consider what would you recommend to increase business development opportunities within the branch. There are several initiatives put in place recently that offer solutions tailored for small/medium businesses (SMEs), but the team of branch assistants have had little success when discussing the packages with customers who use the bank. The team has undergone training on these solutions and other branches seem to be successfully marketing them to SMEs in their area. The team in your branch has direct responsibility for sales of this nature and their individual targets reflect this. What would you do?",
        "options": [
            "Offer to run another briefing on the solutions on offer for the branch members who are speaking to customers about them.",
            "Suggest that you could spend a few days calling local businesses to discuss the offer with them and to try and close some sales yourself in that way.",
            "Suggest to your manager that you arrange a free networking/business development event for key local businesses one evening at a nearby hotel.",
            "Speak to colleagues in the more successful branches and ask them what they are doing that is proving to be so successful in relation to these initiatives."
        ]
    },
    {
        "id": "q5",
        "scenario": "Whilst working as a graduate trainee at a small consulting firm, you have noticed that there is a lot of useful research that is conducted in-house and on behalf of clients. You can see that this would benefit colleagues and clients alike in many ways, but currently there isn't an obvious way to disseminate the knowledge. You bring this to the attention of your manager and she suggests that you give this some thought and propose a way to improve practice. What would you do?",
        "options": [
            "Suggest that you set up a webinar every 6 months where key people from the organization are invited to share the findings from their recent research with other employees.",
            "Suggest that the company could set up a 'Research Forum' whose remit is to ensure the successful sharing of research across the business with representatives from all relevant departments.",
            "Suggest that the company runs a 2-day internal conference annually which has a direct focus on sharing research findings with all employees.",
            "Suggest that an area is created on the company intranet where people are encouraged to upload the research that they undertake."
        ]
    },
    {
        "id": "q6",
        "scenario": "You are working in a department store. A customer approaches you to ask about a particular item they are looking for. This item was stocked in the store previously. However, it was very popular and may be sold out, but the customer is adamant that they want this item. What do you do?",
        "options": [
            "Check on the store system to see if the item is in stock and apologize if it isn't.",
            "Check on the system to see if the item is in stock. If it isn't, try to find an alternative item similar to what the customer is looking for.",
            "Give the customer a generic area to look and hope that they find what they're looking for.",
            "Tell the customer that you don't have the product as it is more than likely sold out."
        ]
    }
]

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

async def ensure_default_questions():
    """Seed default questions if none exist"""
    count = await db.questions.count_documents({})
    if count == 0:
        for q in DEFAULT_QUESTIONS:
            q['created_at'] = datetime_to_str(datetime.now(timezone.utc))
            await db.questions.insert_one(q)
        logger.info(f"Seeded {len(DEFAULT_QUESTIONS)} default questions")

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
    await ensure_default_questions()
    questions = await db.questions.find({}, {"_id": 0}).to_list(100)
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

# Get single candidate with details (admin)
@api_router.get("/admin/candidates/{candidate_id}")
async def get_candidate_detail(candidate_id: str, credentials: HTTPBasicCredentials = Depends(security)):
    verify_admin(credentials)
    
    candidate = await db.candidates.find_one({"id": candidate_id}, {"_id": 0})
    
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    # Get all questions to map with answers
    questions = await db.questions.find({}, {"_id": 0}).to_list(100)
    
    return {
        "candidate": candidate,
        "questions": questions
    }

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
    
    await ensure_default_questions()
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

@app.on_event("startup")
async def startup_event():
    await ensure_default_questions()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
