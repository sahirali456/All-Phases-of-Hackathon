"""
Chat API endpoint using Gemini AI with MCP tools.

This module provides the chat endpoint that uses Gemini to understand
natural language and call appropriate MCP tools.
"""

import os
from fastapi import APIRouter, HTTPException, Depends
from sqlmodel import Session, select
from typing import Optional
import google.generativeai as genai
from dotenv import load_dotenv
import json

from database import get_session
from models import ChatRequest, ChatResponse, Conversation, Message
from mcp_tools import MCPTools
from auth import get_current_user_id

# Load environment variables
load_dotenv()

# Configure Gemini
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

# Create router
router = APIRouter(prefix="/api", tags=["chat"])

# Initialize MCP tools
mcp = MCPTools()


@router.post("/{user_id}/chat", response_model=ChatResponse)
async def chat(
    user_id: str,
    request: ChatRequest,
    session: Session = Depends(get_session),
    current_user_id: str = Depends(get_current_user_id)
):
    """
    Chat endpoint that processes natural language and calls MCP tools.
    
    Args:
        user_id: User ID from path
        request: Chat request with message and optional conversation_id
        session: Database session
        current_user_id: Authenticated user ID from JWT
        
    Returns:
        ChatResponse: AI response with conversation_id and tool calls
    """
    # Verify user access
    if user_id != current_user_id:
        raise HTTPException(status_code=403, detail="Forbidden")
    
    # Get or create conversation
    if request.conversation_id:
        conversation = session.get(Conversation, request.conversation_id)
        if not conversation or conversation.user_id != user_id:
            raise HTTPException(status_code=404, detail="Conversation not found")
    else:
        # Create new conversation
        conversation = Conversation(user_id=user_id)
        session.add(conversation)
        session.commit()
        session.refresh(conversation)
    
    # Store user message
    user_message = Message(
        conversation_id=conversation.id,
        user_id=user_id,
        role="user",
        content=request.message
    )
    session.add(user_message)
    session.commit()
    
    # Get conversation history
    statement = select(Message).where(
        Message.conversation_id == conversation.id
    ).order_by(Message.created_at)
    messages = session.exec(statement).all()
    
    # Build message history for Gemini
    history = []
    for msg in messages[:-1]:  # Exclude the last message (current user message)
        history.append({
            "role": "user" if msg.role == "user" else "model",
            "parts": [msg.content]
        })
    
    # Initialize Gemini model with tools
    model = genai.GenerativeModel(
        'gemini-2.5-flash-lite',  # Correct model name
        tools=[{
            "function_declarations": mcp.get_tool_definitions()
        }]
    )
    
    # Start chat with history
    chat_session = model.start_chat(history=history)
    
    # Send user message
    response = chat_session.send_message(request.message)
    
    # Process tool calls
    tool_calls = []
    assistant_response = ""
    
    if response.candidates[0].content.parts:
        for part in response.candidates[0].content.parts:
            # Check if this part is a function call
            if hasattr(part, 'function_call') and part.function_call:
                func_call = part.function_call
                tool_name = func_call.name
                arguments = dict(func_call.args)
                
                # Add user_id to arguments if not present
                if 'user_id' not in arguments:
                    arguments['user_id'] = user_id
                
                # Execute the tool
                result = mcp.execute_tool(tool_name, arguments)
                tool_calls.append({
                    "tool": tool_name,
                    "parameters": arguments,
                    "result": result
                })
                
                # Send tool result back to Gemini
                response = chat_session.send_message(
                    genai.protos.Content(
                        parts=[genai.protos.Part(
                            function_response=genai.protos.FunctionResponse(
                                name=tool_name,
                                response={"result": result}
                            )
                        )]
                    )
                )
            
            # Get text response
            if hasattr(part, 'text') and part.text:
                assistant_response += part.text
    
    # If no text response yet, get it from the final response
    if not assistant_response and response.candidates[0].content.parts:
        for part in response.candidates[0].content.parts:
            if hasattr(part, 'text') and part.text:
                assistant_response += part.text
    
    # Default response if still empty
    if not assistant_response:
        assistant_response = "I've processed your request."
    
    # Store assistant message
    assistant_message = Message(
        conversation_id=conversation.id,
        user_id=user_id,
        role="assistant",
        content=assistant_response
    )
    session.add(assistant_message)
    session.commit()
    
    return ChatResponse(
        conversation_id=conversation.id,
        response=assistant_response,
        tool_calls=tool_calls
    )


@router.get("/{user_id}/conversations")
async def list_conversations(
    user_id: str,
    session: Session = Depends(get_session),
    current_user_id: str = Depends(get_current_user_id)
):
    """List all conversations for a user."""
    if user_id != current_user_id:
        raise HTTPException(status_code=403, detail="Forbidden")
    
    statement = select(Conversation).where(
        Conversation.user_id == user_id
    ).order_by(Conversation.updated_at.desc())
    
    conversations = session.exec(statement).all()
    
    return [
        {
            "id": conv.id,
            "created_at": conv.created_at.isoformat(),
            "updated_at": conv.updated_at.isoformat()
        }
        for conv in conversations
    ]


@router.get("/{user_id}/conversations/{conversation_id}/messages")
async def get_conversation_messages(
    user_id: str,
    conversation_id: int,
    session: Session = Depends(get_session),
    current_user_id: str = Depends(get_current_user_id)
):
    """Get all messages in a conversation."""
    if user_id != current_user_id:
        raise HTTPException(status_code=403, detail="Forbidden")
    
    # Verify conversation belongs to user
    conversation = session.get(Conversation, conversation_id)
    if not conversation or conversation.user_id != user_id:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    statement = select(Message).where(
        Message.conversation_id == conversation_id
    ).order_by(Message.created_at)
    
    messages = session.exec(statement).all()
    
    return [
        {
            "id": msg.id,
            "role": msg.role,
            "content": msg.content,
            "created_at": msg.created_at.isoformat()
        }
        for msg in messages
    ]
