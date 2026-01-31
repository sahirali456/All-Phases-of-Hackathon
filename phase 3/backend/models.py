"""
SQLModel database models for the Todo API.

This module defines the database schema using SQLModel.
"""

from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional


class Task(SQLModel, table=True):
    """
    Task model representing a todo item in the database.
    
    Attributes:
        id: Auto-generated primary key
        user_id: Foreign key to users table (managed by Better Auth)
        title: Task title (required, max 200 chars)
        description: Task description (optional)
        completed: Completion status (default: False)
        created_at: Creation timestamp (auto-set)
        updated_at: Last update timestamp (auto-managed)
    """
    __tablename__ = "tasks"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str
    title: str
    description: str = ""
    completed: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class TaskCreate(SQLModel):
    """Schema for creating a new task."""
    title: str
    description: str = ""


class TaskUpdate(SQLModel):
    """Schema for updating an existing task."""
    title: str
    description: str = ""


# Phase III: Conversation Models

class Conversation(SQLModel, table=True):
    """
    Conversation model for storing chat sessions.
    
    Attributes:
        id: Auto-generated primary key
        user_id: User who owns this conversation
        created_at: When conversation started
        updated_at: Last message timestamp
    """
    __tablename__ = "conversations"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class Message(SQLModel, table=True):
    """
    Message model for storing chat history.
    
    Attributes:
        id: Auto-generated primary key
        conversation_id: Foreign key to conversations table
        user_id: User who owns this message
        role: 'user' or 'assistant'
        content: Message text
        created_at: When message was sent
    """
    __tablename__ = "messages"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    conversation_id: int
    user_id: str
    role: str  # 'user' or 'assistant'
    content: str
    created_at: datetime = Field(default_factory=datetime.utcnow)


class ChatRequest(SQLModel):
    """Schema for chat API requests."""
    conversation_id: Optional[int] = None
    message: str


class ChatResponse(SQLModel):
    """Schema for chat API responses."""
    conversation_id: int
    response: str
    tool_calls: list = []
