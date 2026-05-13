from dotenv import load_dotenv
from pathlib import Path
import os

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import logging
import re
import uuid
from datetime import datetime, timezone, timedelta
from typing import List, Optional

import bcrypt
import jwt
from fastapi import APIRouter, Depends, FastAPI, HTTPException, Request, Response
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr, Field
from starlette.middleware.cors import CORSMiddleware

# ----------------------------- Setup ------------------------------------
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s - %(message)s")
logger = logging.getLogger("midwest")

mongo_url = os.environ["MONGO_URL"]
db_name = os.environ["DB_NAME"]
client = AsyncIOMotorClient(mongo_url)
db = client[db_name]

JWT_ALGORITHM = "HS256"
JWT_SECRET = os.environ["JWT_SECRET"]
ACCESS_TOKEN_TTL = timedelta(hours=12)

app = FastAPI(title="Midwest AI Growth Copilot API")
api = APIRouter(prefix="/api")


# ----------------------------- Auth -------------------------------------
def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + ACCESS_TOKEN_TTL,
        "type": "access",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: str
    email: EmailStr
    name: str
    role: str


async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            token = auth[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


@api.post("/auth/login")
async def login(payload: LoginIn, response: Response):
    email = payload.email.lower().strip()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(user["id"], user["email"])
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=int(ACCESS_TOKEN_TTL.total_seconds()),
        path="/",
    )
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "email": user["email"],
            "name": user["name"],
            "role": user["role"],
        },
    }


@api.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    return {"ok": True}


@api.get("/auth/me", response_model=UserOut)
async def me(user: dict = Depends(get_current_user)):
    return UserOut(id=user["id"], email=user["email"], name=user["name"], role=user["role"])


# --------------------- Dashboard / Static Data --------------------------
INDUSTRY_COLORS = {
    "Food Manufacturing": "#2563EB",
    "Industrial Processing": "#0F172A",
    "HVAC": "#64748B",
    "Water Treatment": "#EA580C",
    "Packaging": "#0EA5E9",
    "Pharmaceutical": "#10B981",
}

LEADS = [
    {
        "id": "L-1042",
        "company": "FreshPure Foods",
        "contact": "Megan Holbrook",
        "industry": "Food Manufacturing",
        "inquiry_type": "Product Recommendation",
        "estimated_fit": "Strong",
        "urgency": "High",
        "score": 92,
        "recommended_action": "Schedule discovery call within 24h",
        "status": "New",
        "value": "$48,000",
        "received": "2026-02-10",
        "reasoning": [
            "High-volume liquid filtration matches Midwest's MF-Series product line",
            "Buyer mentions specific volume and timeline — purchase intent signal",
            "Food manufacturing vertical has 38% close rate this quarter",
            "Account has no prior contact — fresh opportunity worth $40K+",
        ],
        "follow_up": [
            "What is the current daily throughput (gallons/min)?",
            "Are you replacing existing media or building a new line?",
            "What contaminants are you primarily filtering?",
            "Decision timeline — pilot before EOQ?",
        ],
        "segment": "Food & Beverage – Mid-Market",
        "draft_email": (
            "Hi Megan,\n\n"
            "Thanks for reaching out about high-volume liquid filtration for FreshPure Foods. "
            "Based on what you described, our MF-Series sintered media is purpose-built for "
            "food-grade liquid streams above 200 GPM and consistently delivers a 30–40% "
            "extension in changeout intervals versus standard pleated media.\n\n"
            "I'd love to set up a 20-minute discovery call this week to confirm fit, share "
            "two similar food manufacturing case studies, and outline what a 30-day pilot "
            "could look like. Would Wednesday or Thursday work?\n\n"
            "Best,\nSarah Reynolds\nMidwest Filtration"
        ),
    },
    {
        "id": "L-1041",
        "company": "Great Lakes Processing",
        "contact": "Daniel Brewer",
        "industry": "Industrial Processing",
        "inquiry_type": "Quote Request",
        "estimated_fit": "Strong",
        "urgency": "High",
        "score": 88,
        "recommended_action": "Send formal quote + technical datasheet",
        "status": "Qualified",
        "value": "$62,500",
        "received": "2026-02-09",
        "reasoning": [
            "Existing customer requesting larger volume — expansion opportunity",
            "Defined budget signal in the inquiry text",
            "Strong technical fit with HP-Industrial cartridge line",
        ],
        "follow_up": [
            "Confirm shipping address and PO contact",
            "Is freight included or customer-arranged?",
            "Preferred delivery date?",
        ],
        "segment": "Industrial – Expansion",
        "draft_email": (
            "Hi Daniel,\n\n"
            "Great to hear from you again. I'll have the formal quote for the HP-Industrial "
            "expansion order ready by EOD with current lead times and volume pricing.\n\n"
            "Best,\nSarah"
        ),
    },
    {
        "id": "L-1039",
        "company": "Cincinnati HVAC Supply",
        "contact": "Priya Natarajan",
        "industry": "HVAC",
        "inquiry_type": "Sample Request",
        "estimated_fit": "Medium",
        "urgency": "Medium",
        "score": 64,
        "recommended_action": "Ship sample kit, schedule 2-week follow-up",
        "status": "Nurture",
        "value": "$12,000",
        "received": "2026-02-08",
        "reasoning": [
            "Sample requests convert at 22% within 60 days",
            "Mid-tier deal size; nurture rather than rush",
            "HVAC vertical has steady but not urgent demand",
        ],
        "follow_up": [
            "Which models will the sample be tested against?",
            "Volume forecast for next 12 months?",
        ],
        "segment": "HVAC – SMB",
        "draft_email": (
            "Hi Priya,\n\nHappy to send a sample kit of our HVAC-Grade AF-12 media. "
            "It will ship today and I'll follow up in two weeks to hear how testing went.\n\nBest,\nSarah"
        ),
    },
    {
        "id": "L-1037",
        "company": "Ohio Industrial Coatings",
        "contact": "Marcus Whitfield",
        "industry": "Industrial Processing",
        "inquiry_type": "Technical Question",
        "estimated_fit": "Medium",
        "urgency": "Low",
        "score": 51,
        "recommended_action": "Reply with technical answer + relevant whitepaper",
        "status": "New",
        "value": "$8,500",
        "received": "2026-02-06",
        "reasoning": [
            "Information-gathering stage, not active buying signal",
            "Engineer (not buyer) is contact — long sales cycle likely",
            "Add to nurture campaign and route to technical sales",
        ],
        "follow_up": [
            "Is there an active project, or research only?",
            "Who handles procurement on this project?",
        ],
        "segment": "Industrial – Long Cycle",
        "draft_email": (
            "Hi Marcus,\n\nGood question on solvent-resistance ratings. The short answer: "
            "our PTFE-laminated media holds rated efficiency in solvents up to 60 °C. I've "
            "attached our chemical compatibility guide for reference — let me know if you'd "
            "like to dig into a specific application.\n\nBest,\nSarah"
        ),
    },
    {
        "id": "L-1036",
        "company": "Riverbend Manufacturing",
        "contact": "Linda Park",
        "industry": "Manufacturing",
        "inquiry_type": "Follow-up Request",
        "estimated_fit": "Strong",
        "urgency": "High",
        "score": 81,
        "recommended_action": "Call within 24h — quote expiring",
        "status": "Qualified",
        "value": "$34,000",
        "received": "2026-02-10",
        "reasoning": [
            "Customer following up on existing quote — active intent",
            "Quote expires Friday — high urgency",
            "Past purchase history with Midwest worth $120K LTV",
        ],
        "follow_up": [
            "Are there any blockers to issuing the PO?",
            "Need updated lead time?",
        ],
        "segment": "Manufacturing – Existing Account",
        "draft_email": (
            "Hi Linda,\n\nFollowing up on quote Q-2026-117 — happy to extend pricing through "
            "end of month if helpful. Quick call tomorrow to wrap this up?\n\nBest,\nSarah"
        ),
    },
    {
        "id": "L-1034",
        "company": "Lakeshore Water Works",
        "contact": "Anthony Choi",
        "industry": "Water Treatment",
        "inquiry_type": "Product Recommendation",
        "estimated_fit": "Strong",
        "urgency": "Medium",
        "score": 76,
        "recommended_action": "Send tailored product brief + book demo",
        "status": "New",
        "value": "$22,000",
        "received": "2026-02-05",
        "reasoning": [
            "Municipal water customer — multi-year contract potential",
            "Specific contaminant mentioned (PFAS) — narrow product match",
            "Decision committee implied; longer cycle but high LTV",
        ],
        "follow_up": [
            "Current PFAS removal target (ppt)?",
            "Existing media supplier?",
        ],
        "segment": "Water Treatment – Public Sector",
        "draft_email": (
            "Hi Anthony,\n\nThanks for the note about PFAS removal. Our WT-Pure GAC blend "
            "consistently hits sub-4 ppt in municipal pilots. I'd love to share a brief "
            "and book a 30-min demo with our water-treatment specialist.\n\nBest,\nSarah"
        ),
    },
]

PROMPTS = [
    {
        "id": "p1",
        "category": "Customer Response",
        "title": "Triage Inbound Customer Inquiry",
        "use_case": "Quickly classify an inbound customer email and draft a first response.",
        "prompt": (
            "You are a B2B sales engineer at Midwest Filtration. Read the customer inquiry "
            "below and return: (1) industry, (2) inquiry category, (3) urgency level, "
            "(4) recommended product family, (5) a 4-sentence reply draft, (6) three "
            "qualifying follow-up questions.\n\nInquiry: {{inquiry_text}}"
        ),
        "example": "Industry: Food Manufacturing\nUrgency: High\nReply draft: Hi Megan, ...",
    },
    {
        "id": "p2",
        "category": "Product Description",
        "title": "Industrial Product Spec to Buyer Copy",
        "use_case": "Convert a technical datasheet into buyer-friendly product copy.",
        "prompt": (
            "Rewrite the technical specification below as a product description aimed at a "
            "{{audience}}. Keep it under 120 words, lead with the business outcome, and end "
            "with one quantified benefit.\n\nSpec: {{spec_text}}"
        ),
        "example": "Cut filter changeouts by 38% while holding NSF-rated performance...",
    },
    {
        "id": "p3",
        "category": "Campaign Planning",
        "title": "Industry-Specific Email Sequence",
        "use_case": "Plan a 4-email nurture sequence for a target industry.",
        "prompt": (
            "Design a 4-email nurture sequence for {{industry}} prospects evaluating "
            "industrial filtration media. For each email provide: subject, key message, "
            "primary CTA, and the buyer pain point it addresses."
        ),
        "example": "Email 1: Why your changeouts are costing you 22% more than they should...",
    },
    {
        "id": "p4",
        "category": "Competitor Research",
        "title": "Competitor Positioning Brief",
        "use_case": "Summarize how a competitor positions a similar product line.",
        "prompt": (
            "Analyze {{competitor}}'s positioning for {{product_category}}. Identify: "
            "(1) headline value prop, (2) target buyer, (3) proof points used, "
            "(4) pricing posture, (5) three weaknesses Midwest can lead with."
        ),
        "example": "Headline value prop: \"Lowest installed cost\" — but ignores TCO...",
    },
    {
        "id": "p5",
        "category": "Lead Qualification",
        "title": "BANT Lead Scoring",
        "use_case": "Score a lead using BANT criteria with reasoning.",
        "prompt": (
            "Score this lead on Budget, Authority, Need, and Timeline (0–10 each). Provide "
            "one sentence of evidence per dimension and a final priority (High/Med/Low).\n\n"
            "Lead context: {{lead_text}}"
        ),
        "example": "B: 7 — explicit budget range mentioned. A: 4 — engineer, not buyer...",
    },
    {
        "id": "p6",
        "category": "Blog & Social",
        "title": "LinkedIn Post for a Filtration Win",
        "use_case": "Draft a 150-word LinkedIn post about a customer outcome.",
        "prompt": (
            "Write a LinkedIn post (max 150 words, no hashtags in body) about how Midwest "
            "Filtration helped a {{industry}} customer achieve {{outcome}}. Open with a "
            "concrete number, keep tone professional and confident."
        ),
        "example": "38% fewer filter changeouts. That was the result for a Midwest food...",
    },
    {
        "id": "p7",
        "category": "Sales Follow-up",
        "title": "Quote Follow-up Email",
        "use_case": "Polite, value-led follow-up on a quote that's gone quiet.",
        "prompt": (
            "Draft a follow-up email for quote {{quote_id}} sent {{days_ago}} days ago. "
            "Don't be pushy — reaffirm one specific value point, offer to answer one open "
            "question, and propose a 15-minute call. 80 words max."
        ),
        "example": "Hi {{name}}, circling back on Q-2026-117 — happy to extend pricing...",
    },
    {
        "id": "p8",
        "category": "Customer Response",
        "title": "Technical Question Response",
        "use_case": "Answer a technical buyer question with confidence and a next step.",
        "prompt": (
            "Answer the technical question below in 3 short paragraphs: (1) direct answer, "
            "(2) one supporting detail with a number, (3) a suggested next step. Audience: "
            "{{audience}}.\n\nQuestion: {{question}}"
        ),
        "example": "Direct answer: Yes — our PTFE media holds rated efficiency to 60 °C...",
    },
    {
        "id": "p9",
        "category": "Blog & Social",
        "title": "Blog Outline: Choosing Filtration Media",
        "use_case": "Generate a structured blog outline for educational SEO content.",
        "prompt": (
            "Create a blog outline (H2/H3 only) titled 'How {{industry}} Plants Choose "
            "Filtration Media in 2026'. Cover: cost-per-changeout, regulatory drift, "
            "supplier consolidation, and one customer-story callout."
        ),
        "example": "H2 1. The hidden cost of cheap media\n  H3 1.1 Cost-per-changeout math...",
    },
]

RECOMMENDATIONS = [
    {
        "id": "r1",
        "title": "Improve response speed for food manufacturing leads",
        "problem": "Average first-response time for food manufacturing inquiries is 26 hours, well above the 4-hour benchmark for the segment.",
        "solution": "Deploy AI inquiry triage to draft a tailored reply in under 60 seconds, reviewed and sent by sales rep.",
        "impact": "Projected +18% qualified-lead conversion. Est. $420K incremental ARR in 12 months.",
        "next_step": "Pilot with 2 reps on food manufacturing inbox for 30 days; track time-to-first-reply.",
        "difficulty": "Low",
    },
    {
        "id": "r2",
        "title": "Create industry-specific email campaigns",
        "problem": "Current marketing emails are generic across 6 verticals; click-through sits at 1.4% vs. 3.8% industry benchmark.",
        "solution": "Use AI content assistant to generate vertical-specific copy and subject lines tied to each industry's top 3 pain points.",
        "impact": "Projected CTR lift to 3.2% (+128%). Est. +110 MQLs/quarter.",
        "next_step": "Generate first 4-email sequence for Food Manufacturing this sprint; A/B against control.",
        "difficulty": "Low",
    },
    {
        "id": "r3",
        "title": "Build a product FAQ knowledge base",
        "problem": "Reps answer the same 40 technical questions repeatedly, costing ~6 hours/week per rep.",
        "solution": "Aggregate top 100 customer questions, generate validated answers, and embed an AI Q&A search across CRM + website.",
        "impact": "Save 24 rep-hours/week. Faster response to technical buyers (+11% reply rate).",
        "next_step": "Mine last 12 months of support and sales tickets; cluster into 100 question groups.",
        "difficulty": "Medium",
    },
    {
        "id": "r4",
        "title": "Standardize brand voice across sales emails",
        "problem": "Brand voice audit found only 47% of outbound emails align with Midwest's professional-technical tone.",
        "solution": "Run all outbound copy through the Brand Voice Checker before send; add a one-click 'Improve' action in Gmail.",
        "impact": "Projected lift in brand consistency score from 73 → 91. Reduces buyer confusion in multi-touch deals.",
        "next_step": "Roll out browser extension to sales team; weekly score reporting to marketing.",
        "difficulty": "Medium",
    },
    {
        "id": "r5",
        "title": "Use AI lead scoring to prioritize high-value inquiries",
        "problem": "Sales team spends equal time on $5K and $80K opportunities — high-value leads slip.",
        "solution": "Score every new inquiry on industry, urgency, fit, and deal size signal; auto-flag top 20% for same-day call.",
        "impact": "Reps focus on the ~$1.2M of pipeline that drives 70% of closed-won.",
        "next_step": "Backfill 6 months of leads, validate scores against closed-won data, then go live.",
        "difficulty": "Medium",
    },
    {
        "id": "r6",
        "title": "Launch a customer-story content engine",
        "problem": "Midwest has 40+ great customer outcomes documented internally but published only 2 case studies last year.",
        "solution": "Use AI to convert win-call notes into LinkedIn posts, one-pagers, and short case studies in <30 minutes.",
        "impact": "Publish 2 stories/month. Projected +24% organic social engagement.",
        "next_step": "Pilot with last quarter's 5 strongest wins; build template library.",
        "difficulty": "Low",
    },
]

WORKFLOW = [
    {"step": 1, "title": "Customer Inquiry", "desc": "Email, web form, or RFQ arrives in shared inbox.", "icon": "Inbox"},
    {"step": 2, "title": "AI Classification", "desc": "Industry, category, and urgency tagged automatically.", "icon": "Tags"},
    {"step": 3, "title": "Lead Scoring", "desc": "BANT score generated; high-priority leads flagged.", "icon": "Gauge"},
    {"step": 4, "title": "Suggested Response", "desc": "AI drafts tailored reply + follow-up questions.", "icon": "MessageSquare"},
    {"step": 5, "title": "Sales Follow-up", "desc": "Rep reviews, personalizes, sends in under 60 seconds.", "icon": "Send"},
    {"step": 6, "title": "Campaign Insight", "desc": "Inquiry feeds segmentation and content roadmap.", "icon": "BarChart3"},
    {"step": 7, "title": "Leadership Report", "desc": "Trends, win rates, and AI-time-saved roll up weekly.", "icon": "FileText"},
]


@api.get("/dashboard/metrics")
async def dashboard_metrics(user: dict = Depends(get_current_user)):
    return {
        "kpis": [
            {"label": "New inquiries this week", "value": 47, "delta": "+12%", "trend": "up"},
            {"label": "High-priority leads", "value": 9, "delta": "+3", "trend": "up"},
            {"label": "Avg response time saved", "value": "21h", "delta": "-78% vs. last qtr", "trend": "down"},
            {"label": "Content pieces generated", "value": 32, "delta": "+8 this week", "trend": "up"},
            {"label": "Brand consistency score", "value": "87 / 100", "delta": "+6 pts", "trend": "up"},
            {"label": "Top customer industry", "value": "Food Mfg.", "delta": "31% of pipeline", "trend": "flat"},
        ],
        "leads_by_industry": [
            {"industry": "Food Mfg.", "leads": 38},
            {"industry": "Industrial", "leads": 27},
            {"industry": "HVAC", "leads": 19},
            {"industry": "Water Tx.", "leads": 14},
            {"industry": "Packaging", "leads": 9},
            {"industry": "Pharma", "leads": 6},
        ],
        "inquiry_volume": [
            {"week": "W-7", "inquiries": 28},
            {"week": "W-6", "inquiries": 31},
            {"week": "W-5", "inquiries": 34},
            {"week": "W-4", "inquiries": 30},
            {"week": "W-3", "inquiries": 39},
            {"week": "W-2", "inquiries": 42},
            {"week": "W-1", "inquiries": 47},
        ],
        "campaign_performance": [
            {"campaign": "Food Mfg Email", "opens": 41, "clicks": 12},
            {"campaign": "HVAC Webinar", "opens": 28, "clicks": 9},
            {"campaign": "Industrial Blog", "opens": 36, "clicks": 7},
            {"campaign": "Water Tx Series", "opens": 22, "clicks": 6},
            {"campaign": "Brand Refresh", "opens": 33, "clicks": 11},
        ],
        "engagement": [
            {"month": "Sep", "score": 62},
            {"month": "Oct", "score": 65},
            {"month": "Nov", "score": 68},
            {"month": "Dec", "score": 72},
            {"month": "Jan", "score": 78},
            {"month": "Feb", "score": 84},
        ],
    }


@api.get("/leads")
async def get_leads(user: dict = Depends(get_current_user)):
    return LEADS


@api.get("/leads/{lead_id}")
async def get_lead(lead_id: str, user: dict = Depends(get_current_user)):
    for lead in LEADS:
        if lead["id"] == lead_id:
            return lead
    raise HTTPException(status_code=404, detail="Lead not found")


@api.get("/prompts")
async def get_prompts(user: dict = Depends(get_current_user)):
    return PROMPTS


@api.get("/recommendations")
async def get_recommendations(user: dict = Depends(get_current_user)):
    return RECOMMENDATIONS


@api.get("/workflow")
async def get_workflow(user: dict = Depends(get_current_user)):
    return WORKFLOW


# ----------------------------- Mock AI ----------------------------------
class InquiryIn(BaseModel):
    text: str


def _detect_industry(text: str) -> str:
    t = text.lower()
    if any(w in t for w in ["food", "beverage", "dairy", "edible", "fresh"]):
        return "Food Manufacturing"
    if any(w in t for w in ["hvac", "air handler", "rooftop", "duct"]):
        return "HVAC"
    if any(w in t for w in ["water", "pfas", "municipal", "wastewater"]):
        return "Water Treatment"
    if any(w in t for w in ["packaging", "bottling"]):
        return "Packaging"
    if any(w in t for w in ["pharma", "biotech", "sterile"]):
        return "Pharmaceutical"
    return "Industrial Processing"


def _detect_category(text: str) -> str:
    t = text.lower()
    if any(w in t for w in ["quote", "pricing", "price", "rfq"]):
        return "Quote Request"
    if any(w in t for w in ["sample", "send a sample", "test"]):
        return "Sample Request"
    if any(w in t for w in ["recommend", "options", "looking for", "suggest"]):
        return "Product Recommendation"
    if any(w in t for w in ["spec", "technical", "rating", "compatible"]):
        return "Technical Question"
    if "follow" in t:
        return "Follow-up Request"
    return "General Information"


def _urgency(text: str) -> str:
    t = text.lower()
    if any(w in t for w in ["asap", "urgent", "immediately", "this week", "today"]):
        return "High"
    if any(w in t for w in ["next month", "no rush", "researching"]):
        return "Low"
    return "Medium"


@api.post("/inquiry/analyze")
async def analyze_inquiry(payload: InquiryIn, user: dict = Depends(get_current_user)):
    text = payload.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Inquiry text is required")
    industry = _detect_industry(text)
    category = _detect_category(text)
    urgency = _urgency(text)
    base_score = {"High": 85, "Medium": 65, "Low": 42}[urgency]
    if category in ("Quote Request", "Product Recommendation"):
        base_score += 6
    score = min(98, base_score)
    owner_map = {
        "Food Manufacturing": "Sarah Reynolds — Food & Bev Lead",
        "HVAC": "Marcus Doyle — HVAC Accounts",
        "Water Treatment": "Anita Rao — Water Specialist",
        "Industrial Processing": "Jeff Lindquist — Industrial",
        "Packaging": "Jeff Lindquist — Industrial",
        "Pharmaceutical": "Anita Rao — Regulated Markets",
    }
    snippet = re.sub(r"\s+", " ", text)[:120]
    result = {
        "industry": industry,
        "category": category,
        "urgency": urgency,
        "lead_score": score,
        "priority": "High" if score >= 80 else "Medium" if score >= 55 else "Low",
        "next_action": (
            "Reply within 4 hours with tailored product brief and book a 20-min call"
            if score >= 80
            else "Send relevant datasheet and add to 2-week nurture sequence"
        ),
        "draft_email": (
            f"Hi there,\n\nThanks for reaching out to Midwest Filtration. Based on what "
            f"you described — \"{snippet}...\" — our team has handled similar {industry.lower()} "
            f"requirements many times, and I'd like to share two product options that fit the "
            f"volume and contaminant profile you mentioned.\n\nWould a 20-minute call this week "
            f"work to walk through the options and answer technical questions? I can also send "
            f"a one-page brief in advance.\n\nBest,\nSarah Reynolds\nMidwest Filtration"
        ),
        "follow_up_questions": [
            "What is the current daily throughput or flow rate?",
            "Are you replacing existing media or starting a new line?",
            "What contaminants or particulate sizes are most important to capture?",
            "What's the target timeline for evaluation and rollout?",
        ],
        "owner": owner_map.get(industry, "Sarah Reynolds — Sales"),
    }
    run = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "input_text": text,
        "preview": snippet,
        "result": result,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.inquiry_runs.insert_one(run)
    run.pop("_id", None)
    return {**result, "run_id": run["id"]}


class ContentIn(BaseModel):
    content_type: str
    audience: str
    tone: str
    goal: str
    key_points: Optional[str] = ""


@api.post("/content/generate")
async def generate_content(payload: ContentIn, user: dict = Depends(get_current_user)):
    ct = payload.content_type
    aud = payload.audience
    tone = payload.tone.lower()

    body_templates = {
        "Email campaign": (
            f"Hi {{first_name}},\n\nIf your {aud.lower()} team is spending more on filter "
            f"changeouts this year than last, you're not alone — three of our customers told "
            f"us the same thing in January.\n\nMidwest's MF-Series media has cut changeout "
            f"frequency by 30–40% for plants running similar volumes. We've documented two "
            f"recent cases at food-grade and industrial-grade flow rates that I'd love to "
            f"share.\n\nWould a quick 15-minute call this week work to see if it's a fit?\n\n"
            f"Best,\nSarah\nMidwest Filtration"
        ),
        "LinkedIn post": (
            f"38% fewer filter changeouts.\n\nThat's what one {aud.lower()} customer saw after "
            f"switching to Midwest's MF-Series media — without changing flow rate, footprint, "
            f"or operator workload.\n\nThe lesson: cheapest media per unit is rarely cheapest "
            f"per year. Total cost of ownership is the metric that matters.\n\nIf your team "
            f"is benchmarking media this quarter, happy to share the case study."
        ),
        "Blog outline": (
            f"How {aud} Plants Choose Filtration Media in 2026\n\n"
            f"H2 1. The hidden cost of \"cheap\" media\n"
            f"  H3 1.1 Cost-per-changeout vs. cost-per-unit\n"
            f"  H3 1.2 Labor and downtime accounting\n\n"
            f"H2 2. Regulatory drift — what's coming in 2026\n"
            f"  H3 2.1 NSF and FDA updates that matter\n"
            f"  H3 2.2 PFAS reporting requirements\n\n"
            f"H2 3. Supplier consolidation: risk or opportunity?\n\n"
            f"H2 4. A real-world {aud.lower()} case: 38% changeout reduction\n\n"
            f"H2 5. A 5-question buyer's checklist"
        ),
        "Product description": (
            f"MF-Series Liquid Filtration Media — built for {aud.lower()} environments where "
            f"throughput, food-safety compliance, and changeout intervals all matter.\n\n"
            f"• Holds rated efficiency at flow rates up to 220 GPM\n"
            f"• 30–40% longer changeout intervals vs. standard pleated media\n"
            f"• NSF-61 compliant and FDA food-contact rated\n"
            f"• Drop-in compatible with most existing housings\n\n"
            f"Result: plants typically recover the media-cost premium within 90 days "
            f"through reduced labor and downtime."
        ),
        "Website copy": (
            f"Filtration that keeps your line running.\n\nFor {aud.lower()} teams, every "
            f"unplanned changeout means downtime, scrap, and missed schedule. Midwest's "
            f"engineered media is built to extend run-time, hold rated efficiency, and "
            f"integrate with the equipment you already own. Talk to an engineer today."
        ),
    }
    body = body_templates.get(ct, body_templates["Email campaign"])

    subject_lines = [
        f"How {aud} plants cut filter changeouts by 38%",
        f"A 90-day ROI story for your {aud.lower()} line",
        "Quick question about your filtration spend",
    ] if ct == "Email campaign" else []

    ctas = [
        "Book a 15-minute discovery call",
        "Download the {aud} case study".replace("{aud}", aud),
        "Request a sample for your line",
    ]

    voice_score = 78 if tone in ("technical", "professional") else 71
    result = {
        "content": body,
        "subject_lines": subject_lines,
        "ctas": ctas,
        "brand_voice_score": voice_score,
        "suggestions": [
            "Lead with a specific number, not a generic benefit",
            "Replace 'industry-leading' with a measured claim",
            "Add one named customer or case study reference",
            f"Tighten to a {tone} register — cut adjectives by 30%",
        ],
    }
    run = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "input": payload.model_dump(),
        "result": result,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.content_runs.insert_one(run)
    return {**result, "run_id": run["id"]}


class ImproveIn(BaseModel):
    text: str


@api.post("/content/improve")
async def improve_content(payload: ImproveIn, user: dict = Depends(get_current_user)):
    text = payload.text.strip()
    improved = text
    replacements = [
        ("industry-leading", "measured in 30+ customer deployments"),
        ("best-in-class", "field-validated"),
        ("cutting-edge", "purpose-built"),
        ("solutions", "products"),
        ("a lot of", "many"),
        ("very", ""),
        ("really ", ""),
    ]
    for old, new in replacements:
        improved = re.sub(rf"\b{re.escape(old)}\b", new, improved, flags=re.IGNORECASE)
    if not improved.endswith((".", "!", "?")):
        improved += "."
    improved += "\n\n— Polished for Midwest Filtration brand voice (professional, technical, customer-focused)."
    return {"original": text, "improved": improved, "brand_voice_score": 92}


class BrandVoiceIn(BaseModel):
    text: str


@api.post("/brand-voice/check")
async def brand_voice_check(payload: BrandVoiceIn, user: dict = Depends(get_current_user)):
    text = payload.text.strip()
    word_count = len(text.split())
    has_number = bool(re.search(r"\d", text))
    has_cta = any(w in text.lower() for w in ["call", "demo", "schedule", "sample", "quote"])
    buzzwords = sum(1 for w in ["leading", "best-in-class", "cutting-edge", "synergy", "world-class"] if w in text.lower())

    clarity = max(40, min(95, 90 - (word_count // 40) * 5))
    professional = max(50, 92 - buzzwords * 12)
    customer_focus = 88 if has_cta else 64
    technical = 82 if has_number else 60
    consistency = round((clarity + professional + customer_focus + technical) / 4)

    improved = text
    fixes = [
        ("industry-leading", "field-tested"),
        ("best-in-class", "purpose-built"),
        ("cutting-edge", "engineered"),
        ("world-class", "rigorously validated"),
        ("synergy", "alignment"),
    ]
    for old, new in fixes:
        improved = re.sub(rf"\b{re.escape(old)}\b", new, improved, flags=re.IGNORECASE)
    if not has_cta:
        improved += "\n\nReady to evaluate? Book a 15-minute call with our engineering team."

    return {
        "scores": {
            "clarity": clarity,
            "professional_tone": professional,
            "customer_focus": customer_focus,
            "technical_accuracy": technical,
            "brand_consistency": consistency,
        },
        "suggestions": [
            "Replace marketing buzzwords with measured, specific claims",
            "Add one concrete number or customer outcome",
            "Close with a low-friction next step (15-min call, sample, quote)",
            "Cut sentence length — aim for under 22 words per sentence",
        ],
        "before": text,
        "after": improved,
    }


class ResearchIn(BaseModel):
    industry: str
    competitor: str
    product_category: str
    goal: str


# ----------------------------- History ----------------------------------
@api.get("/history/inquiry")
async def list_inquiry_history(user: dict = Depends(get_current_user)):
    runs = await db.inquiry_runs.find(
        {"user_id": user["id"]}, {"_id": 0}
    ).sort("created_at", -1).limit(25).to_list(25)
    return [
        {
            "id": r["id"],
            "preview": r["preview"],
            "industry": r["result"]["industry"],
            "category": r["result"]["category"],
            "urgency": r["result"]["urgency"],
            "lead_score": r["result"]["lead_score"],
            "created_at": r["created_at"],
        }
        for r in runs
    ]


@api.get("/history/inquiry/{run_id}")
async def get_inquiry_run(run_id: str, user: dict = Depends(get_current_user)):
    run = await db.inquiry_runs.find_one(
        {"id": run_id, "user_id": user["id"]}, {"_id": 0}
    )
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")
    return run


@api.get("/history/content")
async def list_content_history(user: dict = Depends(get_current_user)):
    runs = await db.content_runs.find(
        {"user_id": user["id"]}, {"_id": 0}
    ).sort("created_at", -1).limit(25).to_list(25)
    return [
        {
            "id": r["id"],
            "content_type": r["input"].get("content_type"),
            "audience": r["input"].get("audience"),
            "tone": r["input"].get("tone"),
            "goal": r["input"].get("goal"),
            "brand_voice_score": r["result"]["brand_voice_score"],
            "created_at": r["created_at"],
        }
        for r in runs
    ]


@api.get("/history/content/{run_id}")
async def get_content_run(run_id: str, user: dict = Depends(get_current_user)):
    run = await db.content_runs.find_one(
        {"id": run_id, "user_id": user["id"]}, {"_id": 0}
    )
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")
    return run


@api.post("/research/run")
async def run_research(payload: ResearchIn, user: dict = Depends(get_current_user)):
    return {
        "summary": (
            f"The {payload.industry.lower()} segment is consolidating around three suppliers, "
            f"with {payload.competitor} leading on price perception but losing ground on "
            f"total cost of ownership conversations. {payload.product_category} buyers are "
            f"increasingly evaluating media on changeout frequency and regulatory readiness "
            f"rather than headline unit price."
        ),
        "pain_points": [
            f"Rising labor cost per changeout (avg. +14% YoY in {payload.industry.lower()})",
            "Tightening regulatory compliance — PFAS reporting and NSF updates",
            "Supplier consolidation reducing perceived choice and increasing price risk",
            "Difficulty justifying premium media to procurement without TCO data",
        ],
        "messaging_opportunities": [
            f"Position Midwest as the TCO leader for {payload.industry.lower()} — own the math",
            f"Lead with regulatory readiness vs. {payload.competitor}'s price-only narrative",
            "Customer-outcome stories with named numbers (38%, 90-day ROI) beat feature lists",
        ],
        "campaign_angles": [
            f"\"The Real Cost of Cheap Media\" — a TCO calculator + benchmark report for {payload.industry}",
            f"\"PFAS-Ready in 2026\" — regulatory readiness webinar series for {payload.industry.lower()}",
            f"\"Switch in 30 Days\" — a pilot offer aimed directly at {payload.competitor} accounts",
        ],
        "content_ideas": [
            f"Case study: 38% changeout reduction at a Midwest {payload.industry.lower()} plant",
            f"Comparison brief: Midwest vs. {payload.competitor} — beyond unit price",
            f"Buyer's checklist: 7 questions every {payload.industry.lower()} plant should ask their media supplier",
            f"LinkedIn thought-leadership: \"What 2026 regulation means for {payload.industry.lower()}\"",
        ],
        "goal": payload.goal,
    }


# ----------------------------- Bootstrap --------------------------------
app.include_router(api)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup():
    await db.users.create_index("email", unique=True)
    await db.inquiry_runs.create_index([("user_id", 1), ("created_at", -1)])
    await db.content_runs.create_index([("user_id", 1), ("created_at", -1)])
    admin_email = os.environ["ADMIN_EMAIL"].lower().strip()
    admin_password = os.environ["ADMIN_PASSWORD"]
    admin_name = os.environ.get("ADMIN_NAME", "Demo User")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "name": admin_name,
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info("Seeded demo user %s", admin_email)
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(admin_password), "name": admin_name}},
        )
        logger.info("Updated demo user password for %s", admin_email)


@app.on_event("shutdown")
async def on_shutdown():
    client.close()
