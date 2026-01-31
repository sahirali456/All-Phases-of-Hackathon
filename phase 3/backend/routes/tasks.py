"""
Task API routes.

This module implements all REST API endpoints for task management.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List
from datetime import datetime

from models import Task, TaskCreate, TaskUpdate
from database import get_session
from auth import get_current_user_id, verify_user_access

router = APIRouter(prefix="/api/{user_id}/tasks", tags=["tasks"])


@router.get("", response_model=List[Task])
async def list_tasks(
    user_id: str,
    current_user_id: str = Depends(get_current_user_id),
    session: Session = Depends(get_session)
):
    """
    List all tasks for the authenticated user.
    
    Args:
        user_id: User ID from URL path
        current_user_id: Authenticated user ID from JWT token
        session: Database session
    
    Returns:
        List of tasks belonging to the user
    
    Raises:
        HTTPException: 403 if user_id doesn't match authenticated user
    """
    # Verify user has access to this resource
    verify_user_access(user_id, current_user_id)
    
    # Query tasks for this user
    statement = select(Task).where(Task.user_id == user_id)
    tasks = session.exec(statement).all()
    
    return tasks


@router.post("", response_model=Task, status_code=status.HTTP_201_CREATED)
async def create_task(
    user_id: str,
    task_data: TaskCreate,
    current_user_id: str = Depends(get_current_user_id),
    session: Session = Depends(get_session)
):
    """
    Create a new task for the authenticated user.
    
    Args:
        user_id: User ID from URL path
        task_data: Task creation data
        current_user_id: Authenticated user ID from JWT token
        session: Database session
    
    Returns:
        Created task object
    
    Raises:
        HTTPException: 403 if user_id doesn't match authenticated user
    """
    # Verify user has access
    verify_user_access(user_id, current_user_id)
    
    # Create task
    task = Task(
        user_id=user_id,
        title=task_data.title,
        description=task_data.description,
        completed=False,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )
    
    session.add(task)
    session.commit()
    session.refresh(task)
    
    return task


@router.get("/{task_id}", response_model=Task)
async def get_task(
    user_id: str,
    task_id: int,
    current_user_id: str = Depends(get_current_user_id),
    session: Session = Depends(get_session)
):
    """
    Get a specific task by ID.
    
    Args:
        user_id: User ID from URL path
        task_id: Task ID to retrieve
        current_user_id: Authenticated user ID from JWT token
        session: Database session
    
    Returns:
        Task object
    
    Raises:
        HTTPException: 403 if user_id doesn't match authenticated user
        HTTPException: 404 if task not found
    """
    # Verify user has access
    verify_user_access(user_id, current_user_id)
    
    # Get task
    task = session.get(Task, task_id)
    
    if not task or task.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task {task_id} not found"
        )
    
    return task


@router.put("/{task_id}", response_model=Task)
async def update_task(
    user_id: str,
    task_id: int,
    task_data: TaskUpdate,
    current_user_id: str = Depends(get_current_user_id),
    session: Session = Depends(get_session)
):
    """
    Update an existing task.
    
    Args:
        user_id: User ID from URL path
        task_id: Task ID to update
        task_data: Updated task data
        current_user_id: Authenticated user ID from JWT token
        session: Database session
    
    Returns:
        Updated task object
    
    Raises:
        HTTPException: 403 if user_id doesn't match authenticated user
        HTTPException: 404 if task not found
    """
    # Verify user has access
    verify_user_access(user_id, current_user_id)
    
    # Get task
    task = session.get(Task, task_id)
    
    if not task or task.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task {task_id} not found"
        )
    
    # Update task
    task.title = task_data.title
    task.description = task_data.description
    task.updated_at = datetime.utcnow()
    
    session.add(task)
    session.commit()
    session.refresh(task)
    
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    user_id: str,
    task_id: int,
    current_user_id: str = Depends(get_current_user_id),
    session: Session = Depends(get_session)
):
    """
    Delete a task.
    
    Args:
        user_id: User ID from URL path
        task_id: Task ID to delete
        current_user_id: Authenticated user ID from JWT token
        session: Database session
    
    Raises:
        HTTPException: 403 if user_id doesn't match authenticated user
        HTTPException: 404 if task not found
    """
    # Verify user has access
    verify_user_access(user_id, current_user_id)
    
    # Get task
    task = session.get(Task, task_id)
    
    if not task or task.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task {task_id} not found"
        )
    
    # Delete task
    session.delete(task)
    session.commit()
    
    return None


@router.patch("/{task_id}/complete", response_model=Task)
async def toggle_completion(
    user_id: str,
    task_id: int,
    current_user_id: str = Depends(get_current_user_id),
    session: Session = Depends(get_session)
):
    """
    Toggle task completion status.
    
    Args:
        user_id: User ID from URL path
        task_id: Task ID to toggle
        current_user_id: Authenticated user ID from JWT token
        session: Database session
    
    Returns:
        Updated task object
    
    Raises:
        HTTPException: 403 if user_id doesn't match authenticated user
        HTTPException: 404 if task not found
    """
    # Verify user has access
    verify_user_access(user_id, current_user_id)
    
    # Get task
    task = session.get(Task, task_id)
    
    if not task or task.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task {task_id} not found"
        )
    
    # Toggle completion
    task.completed = not task.completed
    task.updated_at = datetime.utcnow()
    
    session.add(task)
    session.commit()
    session.refresh(task)
    
    return task
