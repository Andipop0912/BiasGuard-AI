"""
SQLite database module for user authentication.
Completely isolated — does not touch any existing backend logic.
"""

import sqlite3
import os

# Database file lives next to this module
DB_PATH = os.path.join(os.path.dirname(__file__), "users.db")


def get_connection() -> sqlite3.Connection:
    """Return a new SQLite connection with row-factory enabled."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Create the users table if it doesn't exist."""
    conn = get_connection()
    try:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id    INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT    UNIQUE NOT NULL,
                password TEXT NOT NULL
            )
            """
        )
        conn.commit()
    finally:
        conn.close()


# Auto-initialize when the module is first imported
init_db()
