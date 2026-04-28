"""
Authentication routes — completely isolated from the main API.
Provides /signup and /login endpoints under the /auth prefix.
"""

import hashlib
import sqlite3

from fastapi import APIRouter
from pydantic import BaseModel

from .database import get_connection

auth_router = APIRouter()


# ==================== MODELS ====================

class AuthRequest(BaseModel):
    email: str
    password: str


# ==================== HELPERS ====================

def _hash_password(password: str) -> str:
    """Simple SHA-256 hash. Good enough for a demo — not production-grade."""
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


# ==================== ROUTES ====================

@auth_router.post("/signup")
async def signup(req: AuthRequest):
    """Register a new user."""
    hashed = _hash_password(req.password)
    conn = get_connection()
    try:
        conn.execute(
            "INSERT INTO users (email, password) VALUES (?, ?)",
            (req.email, hashed),
        )
        conn.commit()
        return {
            "status": "success",
            "message": "Account created successfully",
        }
    except sqlite3.IntegrityError:
        return {
            "status": "error",
            "message": "Email already registered",
        }
    finally:
        conn.close()


@auth_router.post("/login")
async def login(req: AuthRequest):
    """Authenticate an existing user."""
    hashed = _hash_password(req.password)
    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT * FROM users WHERE email = ? AND password = ?",
            (req.email, hashed),
        ).fetchone()

        if row:
            return {
                "status": "success",
                "message": "Login successful",
            }
        else:
            return {
                "status": "error",
                "message": "Invalid email or password",
            }
    finally:
        conn.close()
