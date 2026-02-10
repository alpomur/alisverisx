from fastapi import FastAPI, APIRouter, HTTPException, Request
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from pydantic import BaseModel
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import json
import re
import asyncio
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Language configurations
SUPPORTED_LANGUAGES = ["tr", "en", "de", "es"]
DEFAULT_LANGUAGE = "tr"

# Language names for prompts
LANGUAGE_NAMES = {
    "tr": "Turkish",
    "en": "English",
    "de": "German",
    "es": "Spanish"
}

# Base UI texts (will be translated)
BASE_UI_TEXTS = {
    "site_title": "AI Shopping Advisor",
    "site_description": "Smart product comparison powered by AI",
    "search_placeholder_product": "Enter product name or search term",
    "search_placeholder_usage": "What will you use it for?",
    "compare_button": "Compare",
    "result_title": "Comparison Results",
    "competitors_title": "Competitor Products",
    "comparison_title": "Comparison Criteria",
    "summary_title": "Final Recommendation",
    "share_whatsapp": "Share on WhatsApp",
    "copy_instagram": "Copy text for Instagram",
    "share_native": "Share",
    "popular_tags": "Popular Searches",
    "recent_searches": "Recent Searches",
    "view_all": "View All",
    "no_results": "No results found",
    "loading": "Analyzing...",
    "error_message": "An error occurred. Please try again.",
    "footer_privacy": "Privacy Policy",
    "footer_about": "About",
    "footer_contact": "Contact",
    "copied_success": "Copied to clipboard!",
    "home": "Home",
    "back": "Back",
    "tags": "Tags"
}

# Data storage paths
DATA_DIR = ROOT_DIR / "data"
PAGES_DIR = DATA_DIR / "pages"
TAGS_DIR = DATA_DIR / "tags"
LANG_DIR = DATA_DIR / "lang"
RATE_LIMIT_DIR = DATA_DIR / "rate_limit"

# Ensure directories exist
for lang in SUPPORTED_LANGUAGES:
    (PAGES_DIR / lang).mkdir(parents=True, exist_ok=True)
    (TAGS_DIR / lang).mkdir(parents=True, exist_ok=True)
    (DATA_DIR / lang).mkdir(parents=True, exist_ok=True)
LANG_DIR.mkdir(parents=True, exist_ok=True)
RATE_LIMIT_DIR.mkdir(parents=True, exist_ok=True)

# Rate limit settings
RATE_LIMIT_REQUESTS = 10
RATE_LIMIT_WINDOW = 60  # seconds
MAX_TAGS_PER_LANG = 100
MAX_RECENT_PER_LANG = 100

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Models
class CompareRequest(BaseModel):
    product: str
    usage: str
    lang: str = "tr"

class CompareResponse(BaseModel):
    id: str
    slug: str
    product: str
    usage: str
    lang: str
    competitors: List[str]
    comparisons: List[dict]
    summary: str
    tags: List[str]
    created_at: str
    share_text: str
    share_url: str

class TagInfo(BaseModel):
    name: str
    slug: str
    count: int

class PageInfo(BaseModel):
    slug: str
    title: str
    product: str
    usage: str
    created_at: str

class LangTexts(BaseModel):
    texts: dict

# Helper functions
def sanitize_input(text: str) -> str:
    """Sanitize user input to prevent XSS"""
    text = re.sub(r'<[^>]+>', '', text)
    text = text.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    text = text.replace('"', '&quot;').replace("'", '&#x27;')
    return text.strip()[:500]

def create_slug(text: str) -> str:
    """Create URL-safe slug from text"""
    text = text.lower()
    # Turkish character replacements
    replacements = {
        'ş': 's', 'ğ': 'g', 'ü': 'u', 'ö': 'o', 'ç': 'c', 'ı': 'i',
        'ä': 'a', 'ß': 'ss', 'ñ': 'n', 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u'
    }
    for old, new in replacements.items():
        text = text.replace(old, new)
    text = re.sub(r'[^a-z0-9\s-]', '', text)
    text = re.sub(r'[\s_]+', '-', text)
    text = re.sub(r'-+', '-', text)
    return text.strip('-')[:100]

def check_rate_limit(ip: str) -> bool:
    """Check if IP is rate limited (file-based)"""
    try:
        rate_file = RATE_LIMIT_DIR / f"{ip.replace('.', '_').replace(':', '_')}.json"
        now = datetime.now(timezone.utc).timestamp()
        
        if rate_file.exists():
            data = json.loads(rate_file.read_text())
            # Clean old entries
            data['requests'] = [t for t in data['requests'] if now - t < RATE_LIMIT_WINDOW]
            
            if len(data['requests']) >= RATE_LIMIT_REQUESTS:
                return False
            
            data['requests'].append(now)
        else:
            data = {'requests': [now]}
        
        rate_file.write_text(json.dumps(data))
        return True
    except Exception as e:
        logger.error(f"Rate limit check error: {e}")
        return True  # Allow on error

def save_page(lang: str, slug: str, data: dict):
    """Save page data to file"""
    page_file = PAGES_DIR / lang / f"{slug}.json"
    page_file.write_text(json.dumps(data, ensure_ascii=False, indent=2))

def get_page(lang: str, slug: str) -> Optional[dict]:
    """Get page data from file"""
    page_file = PAGES_DIR / lang / f"{slug}.json"
    if page_file.exists():
        return json.loads(page_file.read_text())
    return None

def save_tags(lang: str, tags: List[str], page_slug: str):
    """Save tags and maintain 100 tag limit per language"""
    tags_path = TAGS_DIR / lang
    
    for tag in tags:
        tag_slug = create_slug(tag)
        if not tag_slug:
            continue
            
        tag_file = tags_path / f"{tag_slug}.json"
        
        if tag_file.exists():
            tag_data = json.loads(tag_file.read_text())
            if page_slug not in tag_data['pages']:
                tag_data['pages'].append(page_slug)
            tag_data['updated_at'] = datetime.now(timezone.utc).isoformat()
        else:
            # Check tag limit before creating new
            existing_tags = list(tags_path.glob("*.json"))
            if len(existing_tags) >= MAX_TAGS_PER_LANG:
                # Delete oldest tag
                oldest = min(existing_tags, key=lambda f: f.stat().st_mtime)
                oldest.unlink()
            
            tag_data = {
                'name': tag,
                'slug': tag_slug,
                'pages': [page_slug],
                'created_at': datetime.now(timezone.utc).isoformat(),
                'updated_at': datetime.now(timezone.utc).isoformat()
            }
        
        tag_file.write_text(json.dumps(tag_data, ensure_ascii=False, indent=2))

def get_popular_tags(lang: str, limit: int = 20) -> List[TagInfo]:
    """Get popular tags for a language"""
    tags_path = TAGS_DIR / lang
    tags = []
    
    for tag_file in tags_path.glob("*.json"):
        try:
            data = json.loads(tag_file.read_text())
            tags.append(TagInfo(
                name=data['name'],
                slug=data['slug'],
                count=len(data.get('pages', []))
            ))
        except Exception:
            continue
    
    # Sort by count and recency
    tags.sort(key=lambda t: t.count, reverse=True)
    return tags[:limit]

def add_to_recent(lang: str, page_slug: str):
    """Add page to recent searches"""
    recent_file = DATA_DIR / lang / "recent.json"
    
    if recent_file.exists():
        recent = json.loads(recent_file.read_text())
    else:
        recent = []
    
    # Remove if exists and add to front
    recent = [r for r in recent if r != page_slug]
    recent.insert(0, page_slug)
    recent = recent[:MAX_RECENT_PER_LANG]
    
    recent_file.write_text(json.dumps(recent, ensure_ascii=False))

def get_recent_pages(lang: str, limit: int = 100) -> List[PageInfo]:
    """Get recent pages for a language"""
    recent_file = DATA_DIR / lang / "recent.json"
    pages = []
    
    if not recent_file.exists():
        return pages
    
    recent = json.loads(recent_file.read_text())
    
    for slug in recent[:limit]:
        page_data = get_page(lang, slug)
        if page_data:
            pages.append(PageInfo(
                slug=page_data['slug'],
                title=page_data.get('title', ''),
                product=page_data['product'],
                usage=page_data['usage'],
                created_at=page_data['created_at']
            ))
    
    return pages

async def get_or_create_lang_texts(lang: str) -> dict:
    """Get or create language texts using AI translation"""
    lang_file = LANG_DIR / f"{lang}.json"
    
    if lang_file.exists():
        return json.loads(lang_file.read_text())
    
    if lang == "en":
        lang_file.write_text(json.dumps(BASE_UI_TEXTS, ensure_ascii=False, indent=2))
        return BASE_UI_TEXTS
    
    # Generate translation using AI
    try:
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        if not api_key:
            return BASE_UI_TEXTS
        
        chat = LlmChat(
            api_key=api_key,
            session_id=f"translate-{lang}-{uuid.uuid4()}",
            system_message="You are a localization assistant. Translate interface texts accurately."
        ).with_model("openai", "gpt-4o-mini")
        
        prompt = f"""Translate the following website interface texts into {LANGUAGE_NAMES.get(lang, 'English')}.
Return ONLY valid JSON with the same keys. No explanations.

{json.dumps(BASE_UI_TEXTS, indent=2)}"""
        
        message = UserMessage(text=prompt)
        response = await chat.send_message(message)
        
        # Parse JSON from response
        json_match = re.search(r'\{[^{}]*\}', response, re.DOTALL)
        if json_match:
            translated = json.loads(json_match.group())
            lang_file.write_text(json.dumps(translated, ensure_ascii=False, indent=2))
            return translated
    except Exception as e:
        logger.error(f"Translation error for {lang}: {e}")
    
    return BASE_UI_TEXTS

async def generate_comparison(product: str, usage: str, lang: str) -> dict:
    """Generate AI comparison using OpenAI gpt-4o-mini"""
    api_key = os.environ.get('EMERGENT_LLM_KEY')
    if not api_key:
        raise HTTPException(status_code=500, detail="API key not configured")
    
    lang_name = LANGUAGE_NAMES.get(lang, "English")
    
    prompt = f"""You are an AI shopping decision assistant.

The user provided:
Product or search term: "{product}"
Usage purpose: "{usage}"

Language of the answer must be: {lang_name}

TASK:
1) If the user entered a specific product model, compare it with 3-5 close competitors.
   If the user entered a general term (like "best action camera"), suggest the most suitable 3-5 models for that usage.

2) Choose the most important comparison criteria based on the usage context.

3) For each criterion, write ONE SHORT LINE in this format:
   Criterion — Why the main product (or best option) is strong — Competitor brand & model and what it does better

4) After listing all criteria, write a short 2-sentence conclusion that helps the user decide.

5) At the end, write:
   Tags: tag1, tag2, tag3, tag4, tag5

IMPORTANT: Format your response EXACTLY like this:
COMPETITORS: Product1, Product2, Product3, Product4
COMPARISONS:
- Criterion1 — Main advantage — Competitor advantage
- Criterion2 — Main advantage — Competitor advantage
- Criterion3 — Main advantage — Competitor advantage
- Criterion4 — Main advantage — Competitor advantage
- Criterion5 — Main advantage — Competitor advantage
SUMMARY: Two sentence conclusion here.
TAGS: tag1, tag2, tag3, tag4, tag5"""

    try:
        chat = LlmChat(
            api_key=api_key,
            session_id=f"compare-{uuid.uuid4()}",
            system_message="You are an AI shopping decision assistant. Be objective, clear, and helpful."
        ).with_model("openai", "gpt-4o-mini")
        
        message = UserMessage(text=prompt)
        response = await chat.send_message(message)
        
        # Parse the response
        result = parse_ai_response(response)
        return result
    except Exception as e:
        logger.error(f"AI comparison error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

def parse_ai_response(response: str) -> dict:
    """Parse AI response into structured data"""
    result = {
        'competitors': [],
        'comparisons': [],
        'summary': '',
        'tags': []
    }
    
    lines = response.strip().split('\n')
    current_section = None
    
    for line in lines:
        line = line.strip()
        if not line:
            continue
        
        if line.upper().startswith('COMPETITORS:'):
            current_section = 'competitors'
            competitors_text = line.split(':', 1)[1].strip()
            result['competitors'] = [c.strip() for c in competitors_text.split(',') if c.strip()]
        elif line.upper().startswith('COMPARISONS:'):
            current_section = 'comparisons'
        elif line.upper().startswith('SUMMARY:'):
            current_section = 'summary'
            result['summary'] = line.split(':', 1)[1].strip()
        elif line.upper().startswith('TAGS:'):
            current_section = 'tags'
            tags_text = line.split(':', 1)[1].strip()
            result['tags'] = [t.strip() for t in tags_text.split(',') if t.strip()][:8]
        elif current_section == 'comparisons' and line.startswith('-'):
            parts = line[1:].strip().split('—')
            if len(parts) >= 2:
                result['comparisons'].append({
                    'criterion': parts[0].strip(),
                    'main_advantage': parts[1].strip() if len(parts) > 1 else '',
                    'competitor_advantage': parts[2].strip() if len(parts) > 2 else ''
                })
        elif current_section == 'summary' and not line.upper().startswith(('TAGS:', 'COMPETITORS:', 'COMPARISONS:')):
            result['summary'] += ' ' + line
    
    result['summary'] = result['summary'].strip()
    return result

# API Routes
@api_router.get("/")
async def root():
    return {"message": "AlisverisX API", "version": "1.0"}

@api_router.get("/health")
async def health():
    return {"status": "healthy"}

@api_router.get("/languages")
async def get_languages():
    """Get supported languages"""
    return {
        "supported": SUPPORTED_LANGUAGES,
        "default": DEFAULT_LANGUAGE
    }

@api_router.get("/lang/{lang}")
async def get_lang_texts(lang: str):
    """Get UI texts for a language"""
    if lang not in SUPPORTED_LANGUAGES:
        lang = DEFAULT_LANGUAGE
    
    texts = await get_or_create_lang_texts(lang)
    return {"lang": lang, "texts": texts}

@api_router.post("/compare", response_model=CompareResponse)
async def compare_products(request: Request, data: CompareRequest):
    """Compare products using AI"""
    # Rate limiting
    client_ip = request.client.host if request.client else "unknown"
    if not check_rate_limit(client_ip):
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Please wait.")
    
    # Validate language
    lang = data.lang if data.lang in SUPPORTED_LANGUAGES else DEFAULT_LANGUAGE
    
    # Sanitize inputs
    product = sanitize_input(data.product)
    usage = sanitize_input(data.usage)
    
    if not product or not usage:
        raise HTTPException(status_code=400, detail="Product and usage are required")
    
    # Generate comparison
    ai_result = await generate_comparison(product, usage, lang)
    
    # Create slug and ID
    slug = create_slug(f"{product}-{usage}")
    page_id = str(uuid.uuid4())
    created_at = datetime.now(timezone.utc).isoformat()
    
    # Create page title
    title = f"{product} — {usage}"
    
    # Create share text
    base_url = "https://www.alisverisx.com"
    share_url = f"{base_url}/{lang}/{slug}"
    share_text = f"{title}\n\n{ai_result['summary']}\n\nDetaylar: {share_url}"
    
    # Save page data
    page_data = {
        'id': page_id,
        'slug': slug,
        'product': product,
        'usage': usage,
        'lang': lang,
        'title': title,
        'competitors': ai_result['competitors'],
        'comparisons': ai_result['comparisons'],
        'summary': ai_result['summary'],
        'tags': ai_result['tags'],
        'created_at': created_at,
        'share_text': share_text,
        'share_url': share_url
    }
    
    save_page(lang, slug, page_data)
    save_tags(lang, ai_result['tags'], slug)
    add_to_recent(lang, slug)
    
    return CompareResponse(**page_data)

@api_router.get("/page/{lang}/{slug}")
async def get_page_data(lang: str, slug: str):
    """Get a specific page"""
    if lang not in SUPPORTED_LANGUAGES:
        lang = DEFAULT_LANGUAGE
    
    page = get_page(lang, slug)
    if not page:
        raise HTTPException(status_code=404, detail="Page not found")
    
    return page

@api_router.get("/tags/{lang}")
async def get_tags(lang: str, limit: int = 20):
    """Get popular tags for a language"""
    if lang not in SUPPORTED_LANGUAGES:
        lang = DEFAULT_LANGUAGE
    
    tags = get_popular_tags(lang, limit)
    return {"lang": lang, "tags": [t.model_dump() for t in tags]}

@api_router.get("/tag/{lang}/{tag_slug}")
async def get_tag_pages(lang: str, tag_slug: str):
    """Get pages for a specific tag"""
    if lang not in SUPPORTED_LANGUAGES:
        lang = DEFAULT_LANGUAGE
    
    tag_file = TAGS_DIR / lang / f"{tag_slug}.json"
    if not tag_file.exists():
        raise HTTPException(status_code=404, detail="Tag not found")
    
    tag_data = json.loads(tag_file.read_text())
    pages = []
    
    for page_slug in tag_data.get('pages', []):
        page = get_page(lang, page_slug)
        if page:
            pages.append(PageInfo(
                slug=page['slug'],
                title=page.get('title', ''),
                product=page['product'],
                usage=page['usage'],
                created_at=page['created_at']
            ))
    
    return {
        "tag": tag_data['name'],
        "slug": tag_slug,
        "lang": lang,
        "pages": [p.model_dump() for p in pages]
    }

@api_router.get("/recent/{lang}")
async def get_recent(lang: str, limit: int = 100):
    """Get recent searches for a language"""
    if lang not in SUPPORTED_LANGUAGES:
        lang = DEFAULT_LANGUAGE
    
    pages = get_recent_pages(lang, limit)
    return {"lang": lang, "pages": [p.model_dump() for p in pages]}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown():
    logger.info("Application shutting down")
