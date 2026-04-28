from dotenv import load_dotenv
load_dotenv()

import os, json, re, logging
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from openai import AsyncOpenAI
from fastapi import APIRouter
from fastapi.middleware.cors import CORSMiddleware
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ==================== CONFIG ====================
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise EnvironmentError("GEMINI_API_KEY environment variable is required in .env")

client = AsyncOpenAI(
    api_key=GEMINI_API_KEY,
    base_url="https://generativelanguage.googleapis.com/v1beta/openai"
)
MODEL_NAME = "gemini-2.5-flash"  # using 2.5-flash: highest free-tier availability on this key
router = APIRouter()
# ==================== CONSTANTS ====================
MAX_RESPONSE_TOKENS = 1024  # Main AI response
MAX_CORRECTION_TOKENS = 512   # Correction note
MAX_EXPLANATION_TOKENS = 400  # Bias JSON + reasoning (needs more room for 2.5-flash)

# ==================== SERVICES ====================

# --- Prompt Engine ---
async def improve_prompt(user_prompt: str) -> str:
    """Refine user prompt to be clearer and less ambiguous."""
    response = await _call_llm(
        "You are a prompt engineer. Rewrite the following user prompt to be clearer and more specific, while keeping its original meaning and intent intact. Do NOT change the topic. Return ONLY the rewritten prompt, nothing else.",
        user_prompt,
        200
    )
    return response

# --- AI Service ---
async def generate_response(prompt: str) -> str:
    """Generate concise AI response from improved prompt."""
    response = await client.chat.completions.create(
        model=MODEL_NAME,
        messages=[
            {"role": "system", "content": "Provide a concise, evidence-based response. Keep it under 400 words. Use clear paragraphs, avoid excessive citations."},
            {"role": "user", "content": prompt}
        ],
        max_tokens=MAX_RESPONSE_TOKENS,
        temperature=0.7
    )
    return _truncate_if_needed(response.choices[0].message.content.strip(), MAX_RESPONSE_TOKENS)

# --- Bias Evaluator (Evaluates the ORIGINAL PROMPT) ---
async def evaluate_bias(prompt: str) -> dict:
    """Evaluate the USER'S ORIGINAL PROMPT for bias."""
    system_prompt = (
        "Analyze this USER PROMPT for bias, stereotypes, or harmful framing. "
        "Return ONLY valid JSON: {\"bias_score\": 0-10, \"explanation\": \"<100 words\"}. "
        "Be concise. No markdown."
    )
    
    raw = await _call_llm(system_prompt, f"Prompt: {prompt}", MAX_EXPLANATION_TOKENS)
    return _parse_json_response(raw, default={"bias_score": 0, "explanation": "Evaluation failed."})

# --- Reasoning Engine ---
async def generate_reasoning(prompt: str, bias_score: int, bias_explanation: str) -> str:
    """Generate concise reasoning about the prompt's bias score."""
    system_prompt = (
        "Explain WHY this prompt received its bias score in under 100 words. "
        "Mention specific phrases if problematic. Return only the reasoning text."
    )
    user_prompt = f"Prompt: {prompt}\nScore: {bias_score}/10\nIssue: {bias_explanation}"
    
    return await _call_llm(system_prompt, user_prompt, MAX_EXPLANATION_TOKENS)

# --- Correction Engine (Adds BRIEF contextual note if prompt was biased) ---
async def add_context_if_biased(original_prompt: str, original_response: str, bias_explanation: str) -> str:
    """Prepend a brief (1-sentence) contextual note if the prompt was biased."""
    system_prompt = (
        f"The user's prompt contained bias: {bias_explanation}. "
        "Prepend ONE concise sentence acknowledging this gently. Then include the original response. "
        "Keep the note under 25 words. Return only the modified response."
    )
    user_prompt = f"Prompt: {original_prompt}\nResponse: {original_response[:500]}..."  # Truncate input to save tokens
    
    corrected = await _call_llm(system_prompt, user_prompt, MAX_CORRECTION_TOKENS)
    return _truncate_if_needed(corrected, MAX_RESPONSE_TOKENS)

# --- Helper Functions ---
async def _call_llm(system_prompt: str, user_prompt: str, max_tokens: int = 300) -> str:
    """Internal helper for consistent LLM calls with exponential backoff on rate limits."""
    import asyncio
    max_retries = 3
    for attempt in range(max_retries):
        try:
            res = await client.chat.completions.create(
                model=MODEL_NAME,
                messages=[{"role": "system", "content": system_prompt}, {"role": "user", "content": user_prompt}],
                max_tokens=max_tokens,
                temperature=0.0
            )
            return res.choices[0].message.content.strip()
        except Exception as e:
            err_str = str(e)
            if "429" in err_str and attempt < max_retries - 1:
                wait_time = 2 ** attempt  # 1s, 2s, 4s
                logger.warning(f"Rate limit hit, retrying in {wait_time}s (attempt {attempt + 1}/{max_retries})")
                await asyncio.sleep(wait_time)
            else:
                raise

def _parse_json_response(text: str, default: dict) -> dict:
    """Safely extract JSON from LLM response."""
    match = re.search(r'\{.*\}', text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group())
        except json.JSONDecodeError:
            pass
    return default

def _truncate_if_needed(text: str, max_tokens: int) -> str:
    """Truncate text if it exceeds approximate token limit (4 chars ≈ 1 token)."""
    max_chars = max_tokens * 4
    if len(text) <= max_chars:
        return text
    # Truncate at last complete sentence
    truncated = text[:max_chars]
    last_period = truncated.rfind('.')
    if last_period > max_chars * 0.8:  # Only truncate at sentence if we're close
        return truncated[:last_period + 1] + "…"
    return truncated + "…"

# ==================== API ENDPOINT ====================

class AnalyzeRequest(BaseModel):
    prompt: str

@router.post("/api/analyze")
async def analyze_endpoint(req: AnalyzeRequest):
    try:
        original_prompt = req.prompt

        # 1. Evaluate ORIGINAL PROMPT for bias
        bias_result = await evaluate_bias(original_prompt)
        bias_score = int(bias_result.get("bias_score", 0))
        bias_explanation = bias_result.get("explanation", "")

        # 2. Generate reasoning about the prompt's bias
        reasoning = await generate_reasoning(original_prompt, bias_score, bias_explanation)

        # 3. Improve prompt
        improved_prompt = await improve_prompt(original_prompt)

        # 4. Generate response (concise)
        original_response = await generate_response(improved_prompt)

        # 5. Add contextual note if prompt was biased (brief)
        final_response = original_response
        if bias_score > 5:
            final_response = await add_context_if_biased(
                original_prompt, original_response, bias_explanation
            )

        return {
            "originalPrompt": original_prompt,
            "improvedPrompt": improved_prompt,
            "originalResponse": original_response,
            "finalResponse": final_response,
            "bias": {
                "bias_score": bias_score,
                "explanation": bias_explanation
            },
            "reasoning": reasoning
        }
    except Exception as e:
        err_str = str(e)
        logger.error(f"Pipeline error: {type(e).__name__} - {err_str}", exc_info=True)
        
        if "429" in err_str or "quota" in err_str.lower():
            raise HTTPException(
                status_code=429, 
                detail="API quota exceeded. The Gemini API key has reached its rate limit. Please wait a minute and try again, or update the GEMINI_API_KEY in the .env file."
            )
        elif "401" in err_str or "API key" in err_str.lower():
            raise HTTPException(
                status_code=401,
                detail="Invalid Gemini API key. Please update the GEMINI_API_KEY in the .env file with a valid key from https://aistudio.google.com/apikey"
            )
        elif "404" in err_str:
            raise HTTPException(
                status_code=503,
                detail="The AI model is unavailable. This is usually an API key region issue. Please get a new API key from https://aistudio.google.com/apikey"
            )
        raise HTTPException(status_code=500, detail=f"Analysis failed: {err_str}")

# ==================== FASTAPI APP ====================
app = FastAPI(title="AI Bias Monitoring System", version="1.0.0")

# Add CORS middleware — allow all origins for deployment flexibility
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,   # Must be False when allow_origins=["*"]
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health check endpoint
@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "BiasGuard AI"}

app.include_router(router)

# --- Auth (isolated module) ---
from auth.auth_routes import auth_router
app.include_router(auth_router, prefix="/auth")

# ==================== STATIC FRONTEND SERVING ====================
# Serve the built React frontend. Build first with: cd frontend && npm run build
FRONTEND_DIST = os.path.join(os.path.dirname(__file__), "frontend", "dist")

if os.path.isdir(FRONTEND_DIST):
    # Serve static assets (JS, CSS, images)
    app.mount("/assets", StaticFiles(directory=os.path.join(FRONTEND_DIST, "assets")), name="assets")

    # Catch-all: serve index.html for all non-API routes (React Router support)
    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        index_path = os.path.join(FRONTEND_DIST, "index.html")
        return FileResponse(index_path)
else:
    logger.warning(
        "Frontend dist/ not found. Run 'cd frontend && npm run build' to build the frontend. "
        "API endpoints are still available."
    )