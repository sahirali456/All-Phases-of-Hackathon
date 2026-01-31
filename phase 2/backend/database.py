"""
Database configuration and session management.

This module handles the connection to Neon PostgreSQL database.
"""

import os
from sqlmodel import SQLModel, create_engine, Session
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Get database URL from environment
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL environment variable is not set")

# Create engine
engine = create_engine(
    DATABASE_URL,
    echo=True,  # Set to False in production
    pool_pre_ping=True,  # Verify connections before using
)


def create_db_and_tables():
    """Create all database tables."""
    SQLModel.metadata.create_all(engine)


def get_session():
    """
    Get a database session.
    
    Yields:
        Session: SQLModel database session
    
    Example:
        with get_session() as session:
            tasks = session.query(Task).all()
    """
    with Session(engine) as session:
        yield session
