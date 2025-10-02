from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, File, UploadFile
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext
import secrets
import shutil
import aiofiles

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Import database configuration
from config import DatabaseConfig

# MongoDB connection using configuration
mongo_url = DatabaseConfig.get_mongo_url()
db_name = DatabaseConfig.get_db_name()
client = AsyncIOMotorClient(mongo_url)
db = client[db_name]

# Security
SECRET_KEY = os.environ.get('SECRET_KEY', secrets.token_hex(32))
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440  # 24 hours

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Create uploads directory
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

# Create the main app without a prefix
app = FastAPI(title="AgendaMe API", version="1.0.0")

# Mount static files for uploads
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# === MODELS ===

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    phone: Optional[str] = None

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    phone: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_active: bool = True

class UserLogin(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user_id: str

class ServiceCreate(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    duration_minutes: int
    image_url: Optional[str] = None

class ServiceUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    duration_minutes: Optional[int] = None
    image_url: Optional[str] = None

class Service(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: Optional[str] = None
    price: float
    duration_minutes: int
    image_url: Optional[str] = None
    user_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProfessionalCreate(BaseModel):
    name: str
    photo_url: Optional[str] = None
    bio: Optional[str] = None
    working_days: List[int]  # 0=Sunday, 1=Monday, etc.
    working_hours_start: str  # "09:00"
    working_hours_end: str    # "18:00"
    service_ids: List[str]

class ProfessionalUpdate(BaseModel):
    name: Optional[str] = None
    photo_url: Optional[str] = None
    bio: Optional[str] = None
    working_days: Optional[List[int]] = None
    working_hours_start: Optional[str] = None
    working_hours_end: Optional[str] = None
    service_ids: Optional[List[str]] = None

class Professional(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    photo_url: Optional[str] = None
    bio: Optional[str] = None
    working_days: List[int]
    working_hours_start: str
    working_hours_end: str
    service_ids: List[str]
    user_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AppointmentCreate(BaseModel):
    professional_id: str
    service_id: str
    client_name: str
    client_phone: str
    client_email: Optional[str] = None
    appointment_date: str  # "2024-01-15"
    appointment_time: str  # "14:00"
    notes: Optional[str] = None

class Appointment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    professional_id: str
    service_id: str
    client_name: str
    client_phone: str
    client_email: Optional[str] = None
    appointment_date: str
    appointment_time: str
    notes: Optional[str] = None
    status: str = "pending"  # pending, confirmed, cancelled
    user_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BusinessProfile(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    business_name: str
    description: Optional[str] = None
    logo_url: Optional[str] = None
    banner_url: Optional[str] = None
    instagram: Optional[str] = None
    whatsapp: Optional[str] = None
    address: Optional[str] = None
    color_scheme: Dict[str, str] = Field(default_factory=lambda: {
        "primary": "#3b82f6",
        "secondary": "#1e40af",
        "accent": "#f59e0b"
    })
    slug: str = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BusinessProfileUpdate(BaseModel):
    business_name: Optional[str] = None
    description: Optional[str] = None
    logo_url: Optional[str] = None
    banner_url: Optional[str] = None
    instagram: Optional[str] = None
    whatsapp: Optional[str] = None
    address: Optional[str] = None
    color_scheme: Optional[Dict[str, str]] = None
    custom_slug: Optional[str] = None

# === UTILITY FUNCTIONS ===

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except jwt.PyJWTError:
        raise credentials_exception
    
    user = await db.users.find_one({"id": user_id})
    if user is None:
        raise credentials_exception
    return User(**user)

def prepare_for_mongo(data):
    """Convert non-serializable objects for MongoDB storage"""
    if isinstance(data, dict):
        for key, value in data.items():
            if isinstance(value, datetime):
                data[key] = value.isoformat()
    return data

# === ROUTES ===

@api_router.get("/")
async def root():
    return {
        "message": "AgendaMe API is running!",
        "database": DatabaseConfig.get_connection_info()
    }

@api_router.get("/database-info")
async def get_database_info():
    """Endpoint para verificar informações do banco de dados"""
    return {
        "connection_info": DatabaseConfig.get_connection_info(),
        "collections": ["users", "business_profiles", "professionals", "services", "appointments"],
        "environment": os.environ.get('ENVIRONMENT', 'development')
    }

# File Upload Routes
@api_router.post("/upload")
async def upload_file(file: UploadFile = File(...), current_user: User = Depends(get_current_user)):
    # Validate file type
    allowed_types = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Tipo de arquivo não permitido. Use apenas imagens (JPG, PNG, WebP, GIF)")
    
    # Validate file size (max 5MB)
    file_size = 0
    content = await file.read()
    file_size = len(content)
    
    if file_size > 5 * 1024 * 1024:  # 5MB
        raise HTTPException(status_code=400, detail="Arquivo muito grande. Tamanho máximo: 5MB")
    
    # Generate unique filename
    file_extension = file.filename.split('.')[-1] if '.' in file.filename else 'jpg'
    unique_filename = f"{current_user.id}_{uuid.uuid4().hex[:8]}.{file_extension}"
    file_path = UPLOAD_DIR / unique_filename
    
    # Save file
    try:
        async with aiofiles.open(file_path, 'wb') as f:
            await f.write(content)
        
        # Return the file URL
        file_url = f"/uploads/{unique_filename}"
        return {"file_url": file_url, "filename": unique_filename}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao salvar arquivo: {str(e)}")

@api_router.delete("/upload/{filename}")
async def delete_file(filename: str, current_user: User = Depends(get_current_user)):
    # Check if file belongs to user (filename should start with user_id)
    if not filename.startswith(current_user.id):
        raise HTTPException(status_code=403, detail="Acesso negado ao arquivo")
    
    file_path = UPLOAD_DIR / filename
    if file_path.exists():
        file_path.unlink()
        return {"message": "Arquivo deletado com sucesso"}
    else:
        raise HTTPException(status_code=404, detail="Arquivo não encontrado")

# Auth Routes
@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    hashed_password = get_password_hash(user_data.password)
    user_dict = user_data.dict()
    user_dict.pop("password")
    user = User(**user_dict)
    
    # Store user
    user_for_db = prepare_for_mongo(user.dict())
    user_for_db["hashed_password"] = hashed_password
    await db.users.insert_one(user_for_db)
    
    # Create default business profile
    business_profile = BusinessProfile(user_id=user.id, business_name=user.name + "'s Business")
    await db.business_profiles.insert_one(prepare_for_mongo(business_profile.dict()))
    
    # Create token
    access_token = create_access_token(data={"sub": user.id})
    return Token(access_token=access_token, token_type="bearer", user_id=user.id)

@api_router.post("/auth/login", response_model=Token)
async def login(login_data: UserLogin):
    user = await db.users.find_one({"email": login_data.email})
    if not user or not verify_password(login_data.password, user["hashed_password"]):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    
    access_token = create_access_token(data={"sub": user["id"]})
    return Token(access_token=access_token, token_type="bearer", user_id=user["id"])

# Services Routes
@api_router.post("/services", response_model=Service)
async def create_service(service_data: ServiceCreate, current_user: User = Depends(get_current_user)):
    service = Service(**service_data.dict(), user_id=current_user.id)
    await db.services.insert_one(prepare_for_mongo(service.dict()))
    return service

@api_router.get("/services", response_model=List[Service])
async def get_services(current_user: User = Depends(get_current_user)):
    services = await db.services.find({"user_id": current_user.id}).to_list(100)
    return [Service(**service) for service in services]

@api_router.put("/services/{service_id}")
async def update_service(service_id: str, service_data: ServiceUpdate, current_user: User = Depends(get_current_user)):
    update_data = {k: v for k, v in service_data.dict().items() if v is not None}
    
    result = await db.services.update_one(
        {"id": service_id, "user_id": current_user.id},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Service not found")
    
    updated_service = await db.services.find_one({"id": service_id})
    return Service(**updated_service)

@api_router.delete("/services/{service_id}")
async def delete_service(service_id: str, current_user: User = Depends(get_current_user)):
    result = await db.services.delete_one({"id": service_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Service not found")
    return {"message": "Service deleted"}

# Professionals Routes
@api_router.post("/professionals", response_model=Professional)
async def create_professional(prof_data: ProfessionalCreate, current_user: User = Depends(get_current_user)):
    professional = Professional(**prof_data.dict(), user_id=current_user.id)
    await db.professionals.insert_one(prepare_for_mongo(professional.dict()))
    return professional

@api_router.get("/professionals", response_model=List[Professional])
async def get_professionals(current_user: User = Depends(get_current_user)):
    professionals = await db.professionals.find({"user_id": current_user.id}).to_list(100)
    return [Professional(**prof) for prof in professionals]

@api_router.put("/professionals/{prof_id}", response_model=Professional)
async def update_professional(prof_id: str, prof_data: ProfessionalCreate, current_user: User = Depends(get_current_user)):
    result = await db.professionals.update_one(
        {"id": prof_id, "user_id": current_user.id},
        {"$set": prof_data.dict()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Professional not found")
    
    updated_prof = await db.professionals.find_one({"id": prof_id})
    return Professional(**updated_prof)

@api_router.delete("/professionals/{prof_id}")
async def delete_professional(prof_id: str, current_user: User = Depends(get_current_user)):
    result = await db.professionals.delete_one({"id": prof_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Professional not found")
    return {"message": "Professional deleted"}

# Appointments Routes
@api_router.post("/appointments", response_model=Appointment)
async def create_appointment(appt_data: AppointmentCreate):
    # Find professional and user_id
    professional = await db.professionals.find_one({"id": appt_data.professional_id})
    if not professional:
        raise HTTPException(status_code=404, detail="Professional not found")
    
    appointment = Appointment(**appt_data.dict(), user_id=professional["user_id"])
    await db.appointments.insert_one(prepare_for_mongo(appointment.dict()))
    return appointment

@api_router.get("/appointments", response_model=List[Appointment])
async def get_appointments(current_user: User = Depends(get_current_user)):
    appointments = await db.appointments.find({"user_id": current_user.id}).to_list(100)
    return [Appointment(**appt) for appt in appointments]

@api_router.put("/appointments/{appt_id}/status")
async def update_appointment_status(appt_id: str, status: str, current_user: User = Depends(get_current_user)):
    if status not in ["pending", "confirmed", "cancelled"]:
        raise HTTPException(status_code=400, detail="Invalid status")
    
    result = await db.appointments.update_one(
        {"id": appt_id, "user_id": current_user.id},
        {"$set": {"status": status}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return {"message": "Status updated"}

# Business Profile Routes
@api_router.get("/business-profile", response_model=BusinessProfile)
async def get_business_profile(current_user: User = Depends(get_current_user)):
    profile = await db.business_profiles.find_one({"user_id": current_user.id})
    if not profile:
        # Create default profile if doesn't exist
        profile = BusinessProfile(user_id=current_user.id, business_name=current_user.name + "'s Business")
        await db.business_profiles.insert_one(prepare_for_mongo(profile.dict()))
    return BusinessProfile(**profile)

@api_router.put("/business-profile", response_model=BusinessProfile)
async def update_business_profile(profile_data: BusinessProfileUpdate, current_user: User = Depends(get_current_user)):
    update_data = {k: v for k, v in profile_data.dict().items() if v is not None}
    
    # Check if custom_slug is unique (if provided)
    if 'custom_slug' in update_data and update_data['custom_slug']:
        slug = update_data['custom_slug'].lower().replace(' ', '-').replace('_', '-')
        # Remove special characters and keep only alphanumeric and hyphens
        import re
        slug = re.sub(r'[^a-z0-9-]', '', slug)
        
        if len(slug) < 3:
            raise HTTPException(status_code=400, detail="URL personalizada deve ter pelo menos 3 caracteres")
        
        existing = await db.business_profiles.find_one({
            "slug": slug, 
            "user_id": {"$ne": current_user.id}
        })
        if existing:
            raise HTTPException(status_code=400, detail="Esta URL já está em uso. Escolha outra.")
        
        update_data['slug'] = slug
        del update_data['custom_slug']
    
    result = await db.business_profiles.update_one(
        {"user_id": current_user.id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Business profile not found")
    
    updated_profile = await db.business_profiles.find_one({"user_id": current_user.id})
    return BusinessProfile(**updated_profile)

# Public Routes (for client booking)
@api_router.get("/public/business/{slug}")
async def get_public_business(slug: str):
    profile = await db.business_profiles.find_one({"slug": slug})
    if not profile:
        raise HTTPException(status_code=404, detail="Business not found")
    
    # Get professionals and services
    professionals = await db.professionals.find({"user_id": profile["user_id"]}).to_list(100)
    services = await db.services.find({"user_id": profile["user_id"]}).to_list(100)
    
    return {
        "profile": BusinessProfile(**profile),
        "professionals": [Professional(**prof) for prof in professionals],
        "services": [Service(**service) for service in services]
    }

@api_router.get("/public/professionals/{prof_id}/availability")
async def get_professional_availability(prof_id: str, date: str):
    professional = await db.professionals.find_one({"id": prof_id})
    if not professional:
        raise HTTPException(status_code=404, detail="Professional not found")
    
    # Get existing appointments for that date
    appointments = await db.appointments.find({
        "professional_id": prof_id,
        "appointment_date": date,
        "status": {"$in": ["pending", "confirmed"]}
    }).to_list(100)
    
    # Generate available slots (simplified - you can enhance this)
    booked_times = [appt["appointment_time"] for appt in appointments]
    
    # Create slots from working hours
    start_hour = int(professional["working_hours_start"].split(":")[0])
    end_hour = int(professional["working_hours_end"].split(":")[0])
    
    available_slots = []
    for hour in range(start_hour, end_hour):
        for minute in [0, 30]:  # 30-minute slots
            time_slot = f"{hour:02d}:{minute:02d}"
            if time_slot not in booked_times:
                available_slots.append(time_slot)
    
    return {"available_slots": available_slots}

# Dashboard stats
@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: User = Depends(get_current_user)):
    # Count appointments today
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    today_appointments = await db.appointments.count_documents({
        "user_id": current_user.id,
        "appointment_date": today,
        "status": {"$in": ["confirmed", "pending"]}
    })
    
    # Count total appointments this month
    current_month = datetime.now(timezone.utc).strftime("%Y-%m")
    month_appointments = await db.appointments.count_documents({
        "user_id": current_user.id,
        "appointment_date": {"$regex": f"^{current_month}"}
    })
    
    # Count total clients (unique)
    total_clients = len(await db.appointments.distinct("client_phone", {"user_id": current_user.id}))
    
    # Recent appointments
    recent_appointments = await db.appointments.find({
        "user_id": current_user.id
    }).sort("created_at", -1).limit(5).to_list(5)
    
    return {
        "today_appointments": today_appointments,
        "month_appointments": month_appointments,
        "total_clients": total_clients,
        "recent_appointments": [Appointment(**appt) for appt in recent_appointments]
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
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