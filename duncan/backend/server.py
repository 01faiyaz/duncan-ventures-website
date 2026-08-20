from fastapi import FastAPI, APIRouter
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os, json, logging, re, asyncio, random, smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid, httpx
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ─── Models ───
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class InquiryCreate(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = ""
    message: str

class Inquiry(InquiryCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatRequest(BaseModel):
    session_id: str
    message: str

# ─── Basic routes ───
@api_router.get("/")
async def root():
    return {"message": "Duncan Ventures API"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    obj = StatusCheck(**input.model_dump())
    doc = obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.status_checks.insert_one(doc)
    return obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    docs = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for d in docs:
        if isinstance(d['timestamp'], str): d['timestamp'] = datetime.fromisoformat(d['timestamp'])
    return docs

RECIPIENT_EMAILS = ["info@duncanven.com", "info.duncanven@gmail.com"]

SMTP_HOST = os.environ.get("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.environ.get("SMTP_PORT", "587"))
SMTP_USER = os.environ.get("SMTP_USER", "").strip()
SMTP_PASSWORD = os.environ.get("SMTP_PASSWORD", "").strip()


def _send_inquiry_email_sync(inquiry: "Inquiry"):
    """Blocking SMTP send, run in a thread so it doesn't block the event loop."""
    subject = f"New website inquiry from {inquiry.name}"
    body = (
        f"New inquiry submitted through the Duncan Ventures website.\n\n"
        f"Name: {inquiry.name}\n"
        f"Email: {inquiry.email}\n"
        f"Phone: {inquiry.phone or 'Not provided'}\n"
        f"Submitted: {inquiry.timestamp.strftime('%B %d, %Y at %I:%M %p UTC')}\n\n"
        f"Message:\n{inquiry.message}\n"
    )

    msg = MIMEMultipart()
    msg["From"] = SMTP_USER
    msg["To"] = ", ".join(RECIPIENT_EMAILS)
    msg["Subject"] = subject
    msg["Reply-To"] = inquiry.email
    msg.attach(MIMEText(body, "plain"))

    with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=15) as server:
        server.starttls()
        server.login(SMTP_USER, SMTP_PASSWORD)
        server.sendmail(SMTP_USER, RECIPIENT_EMAILS, msg.as_string())


async def send_inquiry_email(inquiry: "Inquiry"):
    if not SMTP_USER or not SMTP_PASSWORD:
        logger.warning(
            "SMTP_USER / SMTP_PASSWORD not set in backend/.env — inquiry saved to "
            "database but no email was sent. See README for setup."
        )
        return
    try:
        await asyncio.to_thread(_send_inquiry_email_sync, inquiry)
        logger.info(f"Inquiry email sent to {RECIPIENT_EMAILS} for {inquiry.email}")
    except Exception as e:
        logger.error(f"Failed to send inquiry email: {e}")


@api_router.post("/inquiries", response_model=Inquiry)
async def create_inquiry(payload: InquiryCreate):
    inquiry = Inquiry(**payload.model_dump())
    doc = inquiry.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.inquiries.insert_one(doc)
    logger.info(f"New inquiry from {inquiry.email}")
    await send_inquiry_email(inquiry)
    return inquiry

@api_router.get("/inquiries", response_model=List[Inquiry])
async def list_inquiries():
    docs = await db.inquiries.find({}, {"_id": 0}).sort("timestamp", -1).to_list(500)
    for d in docs:
        if isinstance(d.get('timestamp'), str): d['timestamp'] = datetime.fromisoformat(d['timestamp'])
    return docs

# ═══════════════════════════════════════════════════════════════════
#  SMART LOCAL CHATBOT — Works immediately, no API required.
#  Pattern-matches user intent to well-crafted responses.
# ═══════════════════════════════════════════════════════════════════

CONTACT_LINE = "info@duncanven.com or 888-672-8891"

RESPONSES = {
    "greeting": [
        "Hi there. I'm the Duncan Ventures concierge. We acquire, manage and sell commercial and residential property directly. Are you looking to sell to us, buy from our portfolio, or have a building managed?",
        "Hello. Thanks for reaching out to Duncan Ventures. We buy, manage and sell real estate ourselves. I can answer questions about that, or help connect you with our team. What would you like to know?",
    ],
    "services": [
        "Duncan Ventures covers the full lifecycle of a property. We acquire commercial, retail, mixed use and residential real estate directly, manage and improve it, and sell when the time is right. We also manage properties for outside owners: day to day operations, maintenance, tenant relations, reporting. Which area is most relevant to you?",
    ],
    "property_management": [
        "Our property management service handles the full operational side of a building: routine maintenance, vendor oversight, tenant communications, financial reporting and inspections. We treat every property like our name is on it. What kind of property are you looking to have managed?",
    ],
    "buy_side": [
        "We periodically have commercial, retail, mixed use and residential properties available as we complete our acquisition and repositioning cycle. Tell us the property type, size and location you're interested in and we'll let you know what's currently available or coming soon.",
    ],
    "sell_side": [
        "If you're considering selling, Duncan Ventures may be interested in acquiring your property directly. We handle the offer, underwriting and closing ourselves, so there's no need to list or market it. Tell us a bit about the property, location, size and condition, and our team will follow up with next steps.",
    ],
    "residential": [
        "We acquire and manage residential and multifamily properties directly, and also manage residential portfolios for outside owners. Are you looking to sell a residential property to us, buy one from our portfolio, or have your building managed?",
    ],
    "owner": [
        f"Great. As an owner, you'd want to speak with our team about your goals for the property, whether that's selling it to us, having us manage it, or both. The best next step is to send us the property details through the contact form, or reach out at {CONTACT_LINE}. Would you like to share a bit about it here?",
    ],
    "contact": [
        "You can reach the Duncan Ventures team at info@duncanven.com or info.duncanven@gmail.com. By phone: 888-672-8891 (business) or 818-442-8944 (mobile). Our office is at 6356 Van Nuys Blvd, Suite 209, Van Nuys, CA 91401. Or use the contact form on this site and someone will get back to you within one business day.",
    ],
    "pricing": [
        f"Pricing depends on whether we're talking acquisition, disposition or ongoing management, and the size and type of property involved. Rather than a one-size-fits-all fee, we structure engagements around what each client actually needs. Reach out at {CONTACT_LINE} with some details and we'll put together a proposal.",
    ],
    "location": [
        "Duncan Ventures is headquartered at 6356 Van Nuys Blvd, Suite 209, Van Nuys, CA 91401. We work across a range of markets, so reach out to see if we cover yours.",
    ],
    "about": [
        "Duncan Ventures Inc is a full-service real estate company built around the full life of a property. We acquire, manage and sell commercial and residential real estate ourselves, handled with precision, care and accountability from start to finish. We also manage properties for outside owners. Learn more on our About page.",
    ],
    "cap_rate": [
        f"Cap rate (capitalization rate) is the ratio of a property's net operating income to its market value, used as a quick measure of yield. It's one of the key numbers we look at on both the buy side and sell side. Want to discuss a specific asset? Reach out at {CONTACT_LINE}.",
    ],
    "noi": [
        "NOI (Net Operating Income) is a property's gross income minus its operating expenses, before debt service and taxes. It's the core metric for evaluating a property's performance, whether you're buying, selling or holding. If you're evaluating a specific asset, our team can help you analyze it.",
    ],
    "how_started": [
        f"Duncan Ventures operates as a full-service real estate firm covering acquisitions, sales and management. To learn more or discuss working with us, reach out to {CONTACT_LINE}.",
    ],
    "thanks": [
        f"You're welcome. If anything else comes up, feel free to ask, or reach our team directly at {CONTACT_LINE}.",
        f"Happy to help. Let me know if you have other questions, or reach out anytime at {CONTACT_LINE}.",
    ],
    "default": [
        f"That's a great question. For anything specific to your situation, the best next step is to reach out to our team at {CONTACT_LINE} so they can give you a proper answer. Is there something more general about buying, selling or managing property I can help with?",
        f"I'd want to make sure you get an accurate answer on that. Please email info@duncanven.com or use the contact form, and someone from the team will follow up within one business day. In the meantime, anything else I can help with?",
    ],
}

INTENTS = [
    ("greeting", [r"^(hi|hello|hey|good morning|good afternoon|good evening|howdy|yo|sup|greetings)"]),
    ("thanks", [r"\b(thank|thanks|appreciate|thx)\b"]),
    ("services", [r"\b(services|offer|what.*do|what.*you.*provide|help with)\b"]),
    ("property_management", [r"\b(property manage|manage.*property|management.*service|maintain.*building|run.*building)\b"]),
    ("buy_side", [r"\b(buy|buying|purchase|purchasing|acquir|looking for.*(property|building|space))\b"]),
    ("sell_side", [r"\b(sell|selling|sale|list.*(property|building)|dispos)\b"]),
    ("residential", [r"\b(residential|apartment|apartments|condo|residence|multifamily|multi.family|tenant.*apartment)\b"]),
    ("owner", [r"\b(i own|i have.*(building|property)|my building|my property|owner|landlord)\b"]),
    ("contact", [r"\b(contact|reach.*(you|team)|email|phone|call|get.*hold|talk to)\b"]),
    ("pricing", [r"\b(price|pricing|cost|fee|rate|how much|charge|expensive|commission)\b"]),
    ("location", [r"\b(location|where.*located|address|office|based)\b"]),
    ("about", [r"\b(about|who are you|tell me about|company|firm|duncan)\b"]),
    ("cap_rate", [r"\b(cap rate|capitalization rate)\b"]),
    ("noi", [r"\bnoi\b|\bnet operating income\b"]),
    ("how_started", [r"\b(when.*(start|found|establish)|how long|history|founded|years in business)\b"]),
]

def classify_intent(message: str) -> str:
    msg = message.lower().strip()
    for intent, patterns in INTENTS:
        for pattern in patterns:
            if re.search(pattern, msg, re.IGNORECASE):
                return intent
    return "default"

def get_local_response(message: str) -> str:
    intent = classify_intent(message)
    options = RESPONSES.get(intent, RESPONSES["default"])
    return random.choice(options)

# ═══════════════════════════════════════════════════════════════════
#  Chatbot streaming endpoint.
#  Tries Gemini API first (if key works). Falls back to smart local
#  responses that handle real queries intelligently.
# ═══════════════════════════════════════════════════════════════════

SYSTEM_PROMPT = """You are the Duncan Ventures concierge, a professional AI assistant for Duncan Ventures Inc, a real estate company that buys, manages and sells commercial and residential property directly, as a principal, not as a broker or advisor helping others complete their own transactions.

Services: direct acquisitions and dispositions (Duncan Ventures is the buyer when acquiring, and the seller when disposing), property management for both owned and outside-owned properties (day to day operations, maintenance, tenant relations, reporting).
Contact: info@duncanven.com, 888-672-8891 (business), 818-442-8944 (mobile), 6356 Van Nuys Blvd, Suite 209, Van Nuys, CA 91401.

Rules:
- Keep responses to 2-4 sentences. Professional but warm.
- Never invent specific properties, financials, or case studies.
- For specific inquiries, direct them to the contact form or email/phone above.
- Use contractions naturally. No emojis. No corporate filler. Do not use em-dashes.
- Never say Duncan Ventures "helps" people buy or sell. Duncan Ventures IS the buyer or seller in its own transactions. Someone wanting to sell is selling TO Duncan Ventures. Someone wanting to buy is buying FROM Duncan Ventures' portfolio."""

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()

async def stream_words(text: str, delay: float = 0.025):
    """Stream a response word-by-word for a natural typing feel."""
    words = text.split(" ")
    for i, word in enumerate(words):
        chunk = word + (" " if i < len(words) - 1 else "")
        yield chunk
        await asyncio.sleep(delay)

async def try_gemini(contents: list) -> Optional[str]:
    """Try Gemini API. Return response text or None if it fails."""
    if not GEMINI_API_KEY:
        return None
    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={GEMINI_API_KEY}"
        payload = {
            "contents": contents,
            "systemInstruction": {"parts": [{"text": SYSTEM_PROMPT}]},
            "generationConfig": {"maxOutputTokens": 300, "temperature": 0.7},
        }
        async with httpx.AsyncClient(timeout=15.0) as http_client:
            resp = await http_client.post(url, json=payload)
            if resp.status_code == 200:
                data = resp.json()
                text = (data.get("candidates", [{}])[0]
                        .get("content", {})
                        .get("parts", [{}])[0]
                        .get("text", ""))
                return text.strip() if text else None
            else:
                logger.info(f"Gemini returned {resp.status_code} — using local response")
                return None
    except Exception as e:
        logger.info(f"Gemini call failed ({e}) — using local response")
        return None

async def stream_chat_response(session_id: str, user_message: str):
    await db.chat_messages.insert_one({
        "session_id": session_id, "role": "user",
        "content": user_message, "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    history_docs = await db.chat_messages.find(
        {"session_id": session_id}, {"_id": 0}
    ).sort("timestamp", 1).to_list(12)
    contents = [{"role": "user" if d["role"] == "user" else "model",
                 "parts": [{"text": d["content"]}]} for d in history_docs]

    gemini_response = await try_gemini(contents)
    final_response = gemini_response if gemini_response else get_local_response(user_message)

    async for chunk in stream_words(final_response):
        yield chunk

    await db.chat_messages.insert_one({
        "session_id": session_id, "role": "assistant",
        "content": final_response, "timestamp": datetime.now(timezone.utc).isoformat(),
    })

@api_router.post("/chat")
async def chat(payload: ChatRequest):
    return StreamingResponse(
        stream_chat_response(payload.session_id, payload.message),
        media_type="text/plain",
    )

# ─── Wire up ───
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
