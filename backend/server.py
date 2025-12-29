from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import asyncio
import resend
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from jose import jwt, JWTError
from passlib.context import CryptContext

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Config
JWT_SECRET = os.environ.get('JWT_SECRET', 'fallback-secret')
JWT_ALGORITHM = os.environ.get('JWT_ALGORITHM', 'HS256')

# Resend Config
resend.api_key = os.environ.get('RESEND_API_KEY')
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'onboarding@resend.dev')
FRONTEND_URL = os.environ.get('FRONTEND_URL', 'https://skillbarter-13.preview.emergentagent.com')

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Security
security = HTTPBearer()

# Create the main app
app = FastAPI(title="Trade-A-Skill API")

# Create routers
api_router = APIRouter(prefix="/api")
auth_router = APIRouter(prefix="/auth", tags=["Authentication"])
users_router = APIRouter(prefix="/users", tags=["Users"])
skills_router = APIRouter(prefix="/skills", tags=["Skills"])
exchanges_router = APIRouter(prefix="/exchanges", tags=["Exchanges"])
messages_router = APIRouter(prefix="/messages", tags=["Messages"])
reviews_router = APIRouter(prefix="/reviews", tags=["Reviews"])
todos_router = APIRouter(prefix="/todos", tags=["Todos"])

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserProfile(BaseModel):
    id: str
    name: str
    email: str
    bio: Optional[str] = ""
    availability: Optional[str] = ""
    rating: float = 0.0
    total_exchanges: int = 0
    is_verified: bool = False
    created_at: str

class UserProfileUpdate(BaseModel):
    name: Optional[str] = None
    bio: Optional[str] = None
    availability: Optional[str] = None

class SkillCreate(BaseModel):
    name: str
    category: str
    level: str  # Beginner, Intermediate, Advanced, Expert
    description: Optional[str] = ""

class SkillResponse(BaseModel):
    id: str
    user_id: str
    user_name: str
    name: str
    slug: str
    category: str
    level: str
    description: str
    endorsement_count: int = 0
    created_at: str

class WantedSkillCreate(BaseModel):
    name: str
    category: str

class ExchangeCreate(BaseModel):
    teacher_id: str
    skill_id: str
    message: Optional[str] = ""

class ExchangeResponse(BaseModel):
    id: str
    learner_id: str
    learner_name: str
    teacher_id: str
    teacher_name: str
    skill_id: str
    skill_name: str
    status: str  # pending, accepted, completed, cancelled
    message: str
    session_date: Optional[str] = None
    created_at: str

class MessageCreate(BaseModel):
    exchange_id: str
    content: str

class MessageResponse(BaseModel):
    id: str
    exchange_id: str
    sender_id: str
    sender_name: str
    content: str
    is_read: bool
    created_at: str

class ReviewCreate(BaseModel):
    exchange_id: str
    rating: int  # 1-5
    comment: str

class ReviewResponse(BaseModel):
    id: str
    exchange_id: str
    reviewer_id: str
    reviewer_name: str
    reviewee_id: str
    reviewee_name: str
    skill_name: str
    rating: int
    comment: str
    created_at: str

class TodoCreate(BaseModel):
    text: str

class TodoResponse(BaseModel):
    id: str
    user_id: str
    text: str
    is_completed: bool
    created_at: str

# ==================== HELPERS ====================

def create_token(data: dict, expires_delta: timedelta = None):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(hours=24))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("user_id")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def send_verification_email(email: str, token: str):
    verification_link = f"{FRONTEND_URL}/verify-email?token={token}"
    html_content = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #0B0D10; color: #F8FAFC;">
        <h1 style="color: #7C3AED;">Welcome to Trade-A-Skill!</h1>
        <p>Thank you for joining our skill exchange community.</p>
        <p>Please verify your email by clicking the button below:</p>
        <a href="{verification_link}" style="display: inline-block; background-color: #7C3AED; color: white; padding: 12px 24px; text-decoration: none; border-radius: 25px; margin: 20px 0;">Verify Email</a>
        <p style="color: #94A3B8; font-size: 14px;">This link expires in 15 minutes.</p>
        <p style="color: #94A3B8; font-size: 12px;">If you didn't create an account, please ignore this email.</p>
    </div>
    """
    params = {
        "from": SENDER_EMAIL,
        "to": [email],
        "subject": "Verify your Trade-A-Skill account",
        "html": html_content
    }
    try:
        await asyncio.to_thread(resend.Emails.send, params)
        logger.info(f"Verification email sent to {email}")
    except Exception as e:
        logger.error(f"Failed to send verification email: {str(e)}")

def slugify(text: str) -> str:
    return text.lower().replace(" ", "-").replace("_", "-")

# ==================== AUTH ROUTES ====================

@auth_router.post("/register")
async def register(user: UserCreate):
    existing = await db.users.find_one({"email": user.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    user_doc = {
        "id": user_id,
        "name": user.name,
        "email": user.email,
        "password": hash_password(user.password),
        "bio": "",
        "availability": "",
        "rating": 0.0,
        "total_exchanges": 0,
        "is_verified": False,
        "created_at": now
    }
    await db.users.insert_one(user_doc)
    
    # Create verification token (15 min expiry)
    verify_token = create_token({"user_id": user_id, "type": "verify"}, timedelta(minutes=15))
    await send_verification_email(user.email, verify_token)
    
    return {"message": "Registration successful. Please check your email to verify your account.", "user_id": user_id}

@auth_router.post("/verify-email")
async def verify_email(token: str):
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "verify":
            raise HTTPException(status_code=400, detail="Invalid token type")
        user_id = payload.get("user_id")
        result = await db.users.update_one({"id": user_id}, {"$set": {"is_verified": True}})
        if result.modified_count == 0:
            raise HTTPException(status_code=400, detail="User not found or already verified")
        return {"message": "Email verified successfully. You can now log in."}
    except JWTError:
        raise HTTPException(status_code=400, detail="Invalid or expired token")

@auth_router.post("/login")
async def login(user: UserLogin):
    db_user = await db.users.find_one({"email": user.email}, {"_id": 0})
    if not db_user or not verify_password(user.password, db_user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if not db_user["is_verified"]:
        raise HTTPException(status_code=403, detail="Account not verified. Please check your email.")
    
    token = create_token({"user_id": db_user["id"]})
    return {
        "token": token,
        "user": {
            "id": db_user["id"],
            "name": db_user["name"],
            "email": db_user["email"],
            "bio": db_user.get("bio", ""),
            "rating": db_user.get("rating", 0),
            "is_verified": db_user["is_verified"]
        }
    }

@auth_router.post("/resend-verification")
async def resend_verification(email: EmailStr):
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user["is_verified"]:
        raise HTTPException(status_code=400, detail="Account already verified")
    
    verify_token = create_token({"user_id": user["id"], "type": "verify"}, timedelta(minutes=15))
    await send_verification_email(email, verify_token)
    return {"message": "Verification email sent"}

@auth_router.get("/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return {
        "id": current_user["id"],
        "name": current_user["name"],
        "email": current_user["email"],
        "bio": current_user.get("bio", ""),
        "availability": current_user.get("availability", ""),
        "rating": current_user.get("rating", 0),
        "total_exchanges": current_user.get("total_exchanges", 0),
        "is_verified": current_user["is_verified"]
    }

# ==================== USERS ROUTES ====================

@users_router.get("/profile/{user_id}")
async def get_user_profile(user_id: str):
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Get skills offered
    skills = await db.skills.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    
    # Get wanted skills
    wanted = await db.wanted_skills.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    
    # Get reviews received
    reviews = await db.reviews.find({"reviewee_id": user_id}, {"_id": 0}).to_list(100)
    
    return {
        **user,
        "skills_offered": skills,
        "skills_wanted": wanted,
        "reviews": reviews
    }

@users_router.put("/profile")
async def update_profile(update: UserProfileUpdate, current_user: dict = Depends(get_current_user)):
    update_data = {k: v for k, v in update.model_dump().items() if v is not None}
    if update_data:
        await db.users.update_one({"id": current_user["id"]}, {"$set": update_data})
    user = await db.users.find_one({"id": current_user["id"]}, {"_id": 0, "password": 0})
    return user

@users_router.get("/search")
async def search_users(q: str = "", category: str = ""):
    query = {}
    if q:
        query["name"] = {"$regex": q, "$options": "i"}
    
    users = await db.users.find(query, {"_id": 0, "password": 0}).to_list(50)
    
    # Filter by skill category if provided
    if category:
        user_ids = [u["id"] for u in users]
        skills = await db.skills.find({"user_id": {"$in": user_ids}, "category": category}, {"_id": 0}).to_list(500)
        skill_user_ids = set(s["user_id"] for s in skills)
        users = [u for u in users if u["id"] in skill_user_ids]
    
    # Attach skills to each user
    for user in users:
        user["skills_offered"] = await db.skills.find({"user_id": user["id"]}, {"_id": 0}).to_list(10)
    
    return users

# ==================== SKILLS ROUTES ====================

@skills_router.post("/offered")
async def add_skill_offered(skill: SkillCreate, current_user: dict = Depends(get_current_user)):
    skill_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    skill_doc = {
        "id": skill_id,
        "user_id": current_user["id"],
        "user_name": current_user["name"],
        "name": skill.name,
        "slug": slugify(skill.name),
        "category": skill.category,
        "level": skill.level,
        "description": skill.description or "",
        "endorsements": [],
        "endorsement_count": 0,
        "created_at": now
    }
    await db.skills.insert_one(skill_doc)
    skill_doc.pop("endorsements", None)
    return skill_doc

@skills_router.get("/offered")
async def get_my_skills(current_user: dict = Depends(get_current_user)):
    skills = await db.skills.find({"user_id": current_user["id"]}, {"_id": 0}).to_list(100)
    return skills

@skills_router.delete("/offered/{skill_id}")
async def delete_skill(skill_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.skills.delete_one({"id": skill_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Skill not found")
    return {"message": "Skill deleted"}

@skills_router.post("/wanted")
async def add_wanted_skill(skill: WantedSkillCreate, current_user: dict = Depends(get_current_user)):
    skill_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    skill_doc = {
        "id": skill_id,
        "user_id": current_user["id"],
        "name": skill.name,
        "slug": slugify(skill.name),
        "category": skill.category,
        "created_at": now
    }
    await db.wanted_skills.insert_one(skill_doc)
    return skill_doc

@skills_router.get("/wanted")
async def get_my_wanted_skills(current_user: dict = Depends(get_current_user)):
    skills = await db.wanted_skills.find({"user_id": current_user["id"]}, {"_id": 0}).to_list(100)
    return skills

@skills_router.delete("/wanted/{skill_id}")
async def delete_wanted_skill(skill_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.wanted_skills.delete_one({"id": skill_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Skill not found")
    return {"message": "Skill deleted"}

@skills_router.get("/browse")
async def browse_skills(q: str = "", category: str = "", level: str = ""):
    query = {}
    if q:
        query["name"] = {"$regex": q, "$options": "i"}
    if category:
        query["category"] = category
    if level:
        query["level"] = level
    
    skills = await db.skills.find(query, {"_id": 0, "endorsements": 0}).to_list(100)
    return skills

@skills_router.post("/endorse/{skill_id}")
async def endorse_skill(skill_id: str, current_user: dict = Depends(get_current_user)):
    skill = await db.skills.find_one({"id": skill_id}, {"_id": 0})
    if not skill:
        raise HTTPException(status_code=404, detail="Skill not found")
    if skill["user_id"] == current_user["id"]:
        raise HTTPException(status_code=400, detail="Cannot endorse your own skill")
    
    # Check if already endorsed
    existing = await db.skills.find_one({"id": skill_id, "endorsements": current_user["id"]})
    if existing:
        raise HTTPException(status_code=400, detail="Already endorsed")
    
    await db.skills.update_one(
        {"id": skill_id},
        {"$push": {"endorsements": current_user["id"]}, "$inc": {"endorsement_count": 1}}
    )
    return {"message": "Skill endorsed"}

@skills_router.get("/matches")
async def get_skill_matches(current_user: dict = Depends(get_current_user)):
    # Get user's wanted skills
    wanted = await db.wanted_skills.find({"user_id": current_user["id"]}, {"_id": 0}).to_list(100)
    wanted_slugs = [s["slug"] for s in wanted]
    
    if not wanted_slugs:
        return []
    
    # Find users offering these skills
    matching_skills = await db.skills.find(
        {"slug": {"$in": wanted_slugs}, "user_id": {"$ne": current_user["id"]}},
        {"_id": 0}
    ).to_list(50)
    
    # Get unique users with their skills
    user_ids = list(set(s["user_id"] for s in matching_skills))
    users = await db.users.find({"id": {"$in": user_ids}}, {"_id": 0, "password": 0}).to_list(50)
    
    # Attach matching skills to users
    for user in users:
        user["matching_skills"] = [s for s in matching_skills if s["user_id"] == user["id"]]
    
    return users

# ==================== EXCHANGES ROUTES ====================

@exchanges_router.post("/")
async def create_exchange(exchange: ExchangeCreate, current_user: dict = Depends(get_current_user)):
    # Verify skill exists
    skill = await db.skills.find_one({"id": exchange.skill_id}, {"_id": 0})
    if not skill:
        raise HTTPException(status_code=404, detail="Skill not found")
    
    # Verify teacher exists
    teacher = await db.users.find_one({"id": exchange.teacher_id}, {"_id": 0})
    if not teacher:
        raise HTTPException(status_code=404, detail="Teacher not found")
    
    if exchange.teacher_id == current_user["id"]:
        raise HTTPException(status_code=400, detail="Cannot create exchange with yourself")
    
    exchange_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    exchange_doc = {
        "id": exchange_id,
        "learner_id": current_user["id"],
        "learner_name": current_user["name"],
        "teacher_id": exchange.teacher_id,
        "teacher_name": teacher["name"],
        "skill_id": exchange.skill_id,
        "skill_name": skill["name"],
        "status": "pending",
        "message": exchange.message or "",
        "session_date": None,
        "created_at": now
    }
    await db.exchanges.insert_one(exchange_doc)
    return exchange_doc

@exchanges_router.get("/")
async def get_my_exchanges(current_user: dict = Depends(get_current_user)):
    exchanges = await db.exchanges.find(
        {"$or": [{"learner_id": current_user["id"]}, {"teacher_id": current_user["id"]}]},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    return exchanges

@exchanges_router.get("/{exchange_id}")
async def get_exchange(exchange_id: str, current_user: dict = Depends(get_current_user)):
    exchange = await db.exchanges.find_one({"id": exchange_id}, {"_id": 0})
    if not exchange:
        raise HTTPException(status_code=404, detail="Exchange not found")
    if exchange["learner_id"] != current_user["id"] and exchange["teacher_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    return exchange

@exchanges_router.put("/{exchange_id}/accept")
async def accept_exchange(exchange_id: str, current_user: dict = Depends(get_current_user)):
    exchange = await db.exchanges.find_one({"id": exchange_id}, {"_id": 0})
    if not exchange:
        raise HTTPException(status_code=404, detail="Exchange not found")
    if exchange["teacher_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only the teacher can accept")
    if exchange["status"] != "pending":
        raise HTTPException(status_code=400, detail="Exchange is not pending")
    
    await db.exchanges.update_one({"id": exchange_id}, {"$set": {"status": "accepted"}})
    return {"message": "Exchange accepted", "status": "accepted"}

@exchanges_router.put("/{exchange_id}/complete")
async def complete_exchange(exchange_id: str, current_user: dict = Depends(get_current_user)):
    exchange = await db.exchanges.find_one({"id": exchange_id}, {"_id": 0})
    if not exchange:
        raise HTTPException(status_code=404, detail="Exchange not found")
    if exchange["learner_id"] != current_user["id"] and exchange["teacher_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    if exchange["status"] != "accepted":
        raise HTTPException(status_code=400, detail="Exchange must be accepted first")
    
    await db.exchanges.update_one({"id": exchange_id}, {"$set": {"status": "completed"}})
    
    # Update exchange counts
    await db.users.update_one({"id": exchange["learner_id"]}, {"$inc": {"total_exchanges": 1}})
    await db.users.update_one({"id": exchange["teacher_id"]}, {"$inc": {"total_exchanges": 1}})
    
    return {"message": "Exchange completed", "status": "completed"}

@exchanges_router.put("/{exchange_id}/cancel")
async def cancel_exchange(exchange_id: str, current_user: dict = Depends(get_current_user)):
    exchange = await db.exchanges.find_one({"id": exchange_id}, {"_id": 0})
    if not exchange:
        raise HTTPException(status_code=404, detail="Exchange not found")
    if exchange["learner_id"] != current_user["id"] and exchange["teacher_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    if exchange["status"] == "completed":
        raise HTTPException(status_code=400, detail="Cannot cancel completed exchange")
    
    await db.exchanges.update_one({"id": exchange_id}, {"$set": {"status": "cancelled"}})
    return {"message": "Exchange cancelled", "status": "cancelled"}

# ==================== MESSAGES ROUTES ====================

@messages_router.post("/")
async def send_message(message: MessageCreate, current_user: dict = Depends(get_current_user)):
    # Verify exchange exists and user is part of it
    exchange = await db.exchanges.find_one({"id": message.exchange_id}, {"_id": 0})
    if not exchange:
        raise HTTPException(status_code=404, detail="Exchange not found")
    if exchange["learner_id"] != current_user["id"] and exchange["teacher_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    if exchange["status"] not in ["accepted", "completed"]:
        raise HTTPException(status_code=400, detail="Chat only available for accepted exchanges")
    
    message_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    message_doc = {
        "id": message_id,
        "exchange_id": message.exchange_id,
        "sender_id": current_user["id"],
        "sender_name": current_user["name"],
        "content": message.content,
        "is_read": False,
        "created_at": now
    }
    await db.messages.insert_one(message_doc)
    return message_doc

@messages_router.get("/exchange/{exchange_id}")
async def get_exchange_messages(exchange_id: str, current_user: dict = Depends(get_current_user)):
    exchange = await db.exchanges.find_one({"id": exchange_id}, {"_id": 0})
    if not exchange:
        raise HTTPException(status_code=404, detail="Exchange not found")
    if exchange["learner_id"] != current_user["id"] and exchange["teacher_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    messages = await db.messages.find({"exchange_id": exchange_id}, {"_id": 0}).sort("created_at", 1).to_list(500)
    
    # Mark messages as read
    await db.messages.update_many(
        {"exchange_id": exchange_id, "sender_id": {"$ne": current_user["id"]}, "is_read": False},
        {"$set": {"is_read": True}}
    )
    
    return messages

@messages_router.get("/unread-count")
async def get_unread_count(current_user: dict = Depends(get_current_user)):
    # Get all exchanges user is part of
    exchanges = await db.exchanges.find(
        {"$or": [{"learner_id": current_user["id"]}, {"teacher_id": current_user["id"]}]},
        {"_id": 0, "id": 1}
    ).to_list(100)
    exchange_ids = [e["id"] for e in exchanges]
    
    count = await db.messages.count_documents({
        "exchange_id": {"$in": exchange_ids},
        "sender_id": {"$ne": current_user["id"]},
        "is_read": False
    })
    return {"unread_count": count}

# ==================== REVIEWS ROUTES ====================

@reviews_router.post("/")
async def create_review(review: ReviewCreate, current_user: dict = Depends(get_current_user)):
    exchange = await db.exchanges.find_one({"id": review.exchange_id}, {"_id": 0})
    if not exchange:
        raise HTTPException(status_code=404, detail="Exchange not found")
    if exchange["status"] != "completed":
        raise HTTPException(status_code=400, detail="Can only review completed exchanges")
    if exchange["learner_id"] != current_user["id"] and exchange["teacher_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Determine reviewee
    reviewee_id = exchange["teacher_id"] if current_user["id"] == exchange["learner_id"] else exchange["learner_id"]
    reviewee_name = exchange["teacher_name"] if current_user["id"] == exchange["learner_id"] else exchange["learner_name"]
    
    # Check if already reviewed
    existing = await db.reviews.find_one({
        "exchange_id": review.exchange_id,
        "reviewer_id": current_user["id"]
    })
    if existing:
        raise HTTPException(status_code=400, detail="Already reviewed this exchange")
    
    review_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    review_doc = {
        "id": review_id,
        "exchange_id": review.exchange_id,
        "reviewer_id": current_user["id"],
        "reviewer_name": current_user["name"],
        "reviewee_id": reviewee_id,
        "reviewee_name": reviewee_name,
        "skill_name": exchange["skill_name"],
        "rating": min(max(review.rating, 1), 5),
        "comment": review.comment,
        "created_at": now
    }
    await db.reviews.insert_one(review_doc)
    
    # Update user rating
    all_reviews = await db.reviews.find({"reviewee_id": reviewee_id}, {"_id": 0}).to_list(1000)
    avg_rating = sum(r["rating"] for r in all_reviews) / len(all_reviews)
    await db.users.update_one({"id": reviewee_id}, {"$set": {"rating": round(avg_rating, 1)}})
    
    return review_doc

@reviews_router.get("/user/{user_id}")
async def get_user_reviews(user_id: str):
    reviews = await db.reviews.find({"reviewee_id": user_id}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return reviews

@reviews_router.get("/exchange/{exchange_id}")
async def get_exchange_reviews(exchange_id: str):
    reviews = await db.reviews.find({"exchange_id": exchange_id}, {"_id": 0}).to_list(10)
    return reviews

# ==================== TODOS ROUTES ====================

@todos_router.post("/")
async def create_todo(todo: TodoCreate, current_user: dict = Depends(get_current_user)):
    todo_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    todo_doc = {
        "id": todo_id,
        "user_id": current_user["id"],
        "text": todo.text,
        "is_completed": False,
        "created_at": now
    }
    await db.todos.insert_one(todo_doc)
    return todo_doc

@todos_router.get("/")
async def get_todos(current_user: dict = Depends(get_current_user)):
    todos = await db.todos.find({"user_id": current_user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return todos

@todos_router.put("/{todo_id}/toggle")
async def toggle_todo(todo_id: str, current_user: dict = Depends(get_current_user)):
    todo = await db.todos.find_one({"id": todo_id, "user_id": current_user["id"]}, {"_id": 0})
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    
    await db.todos.update_one({"id": todo_id}, {"$set": {"is_completed": not todo["is_completed"]}})
    return {"message": "Todo toggled", "is_completed": not todo["is_completed"]}

@todos_router.delete("/{todo_id}")
async def delete_todo(todo_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.todos.delete_one({"id": todo_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Todo not found")
    return {"message": "Todo deleted"}

# ==================== DASHBOARD STATS ====================

@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    
    # Count skills offered
    skills_offered = await db.skills.count_documents({"user_id": user_id})
    
    # Count skills wanted
    skills_wanted = await db.wanted_skills.count_documents({"user_id": user_id})
    
    # Count exchanges
    total_exchanges = current_user.get("total_exchanges", 0)
    
    # Get rating
    rating = current_user.get("rating", 0)
    
    # Count pending exchanges
    pending = await db.exchanges.count_documents({
        "$or": [{"learner_id": user_id}, {"teacher_id": user_id}],
        "status": "pending"
    })
    
    # Count active exchanges
    active = await db.exchanges.count_documents({
        "$or": [{"learner_id": user_id}, {"teacher_id": user_id}],
        "status": "accepted"
    })
    
    return {
        "skills_offered": skills_offered,
        "skills_wanted": skills_wanted,
        "total_exchanges": total_exchanges,
        "rating": rating,
        "pending_exchanges": pending,
        "active_exchanges": active
    }

# ==================== CATEGORIES ====================

SKILL_CATEGORIES = [
    "Programming", "Design", "Marketing", "Music", "Languages", 
    "Photography", "Writing", "Business", "Cooking", "Fitness",
    "Art", "Finance", "Teaching", "Crafts", "Other"
]

@api_router.get("/categories")
async def get_categories():
    return SKILL_CATEGORIES

# ==================== INCLUDE ROUTERS ====================

api_router.include_router(auth_router)
api_router.include_router(users_router)
api_router.include_router(skills_router)
api_router.include_router(exchanges_router)
api_router.include_router(messages_router)
api_router.include_router(reviews_router)
api_router.include_router(todos_router)

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
