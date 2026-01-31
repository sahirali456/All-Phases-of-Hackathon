"""
JWT authentication middleware for Better Auth integration.

This module handles JWT token verification and user extraction.
"""

import os
import json
import base64
from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# HTTP Bearer token scheme
security = HTTPBearer()


def verify_mock_jwt_token(token: str) -> dict:
    """
    Verify mock JWT token and extract payload.
    
    For demo purposes, we're using a simple JWT-like format.
    In production, use proper JWT verification with python-jose.
    
    Args:
        token: JWT token string (format: header.payload.signature)
    
    Returns:
        dict: Token payload containing user information
    
    Raises:
        HTTPException: If token is invalid
    """
    try:
        # Split token into parts
        parts = token.split('.')
        if len(parts) != 3:
            raise ValueError("Invalid token format")
        
        # Decode payload (middle part)
        payload_b64 = parts[1]
        # Add padding if needed
        padding = 4 - len(payload_b64) % 4
        if padding != 4:
            payload_b64 += '=' * padding
        
        payload_json = base64.b64decode(payload_b64).decode('utf-8')
        payload = json.loads(payload_json)
        
        return payload
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid authentication credentials: {str(e)}",
            headers={"WWW-Authenticate": "Bearer"},
        )


def get_current_user_id(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> str:
    """
    Extract user ID from JWT token.
    
    This dependency can be used in route handlers to get the authenticated user's ID.
    
    Args:
        credentials: HTTP Bearer credentials from request header
    
    Returns:
        str: User ID from token
    
    Raises:
        HTTPException: If token is invalid or user_id not found
    
    Example:
        @app.get("/api/{user_id}/tasks")
        async def get_tasks(
            user_id: str,
            current_user_id: str = Depends(get_current_user_id)
        ):
            if user_id != current_user_id:
                raise HTTPException(403, "Forbidden")
            # ... rest of handler
    """
    token = credentials.credentials
    payload = verify_mock_jwt_token(token)
    
    # Extract user ID from payload
    user_id = payload.get("sub")
    
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User ID not found in token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    return user_id


def verify_user_access(path_user_id: str, token_user_id: str) -> None:
    """
    Verify that the user in the path matches the authenticated user.
    
    Args:
        path_user_id: User ID from the URL path
        token_user_id: User ID from the JWT token
    
    Raises:
        HTTPException: If user IDs don't match (403 Forbidden)
    """
    if path_user_id != token_user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to access this resource"
        )
