"""
Database migration script for Phase III.

Creates the conversations and messages tables.
"""

from sqlmodel import SQLModel
from database import engine
from models import Conversation, Message

def migrate():
    """Create Phase III tables."""
    print("Creating Phase III tables...")
    
    # This will create all tables defined in models.py
    SQLModel.metadata.create_all(engine)
    
    print("✅ Tables created successfully!")
    print("  - conversations")
    print("  - messages")

if __name__ == "__main__":
    migrate()
