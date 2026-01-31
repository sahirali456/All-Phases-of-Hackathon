"""
MCP Server for Todo Application with Gemini AI.

This module provides MCP tools that allow the AI agent to manage tasks.
"""

import os
from typing import Optional
from sqlmodel import Session, select
from database import engine
from models import Task
from datetime import datetime


class MCPTools:
    """MCP Tools for task management."""
    
    def __init__(self):
        """Initialize MCP tools."""
        pass
    
    def add_task(self, user_id: str, title: str, description: str = "") -> dict:
        """
        Create a new task.
        
        Args:
            user_id: User ID who owns the task
            title: Task title (required)
            description: Task description (optional)
            
        Returns:
            dict: Created task information
        """
        with Session(engine) as session:
            task = Task(
                user_id=user_id,
                title=title,
                description=description,
                completed=False
            )
            session.add(task)
            session.commit()
            session.refresh(task)
            
            return {
                "task_id": task.id,
                "status": "created",
                "title": task.title,
                "description": task.description
            }
    
    def list_tasks(self, user_id: str, status: str = "all") -> list:
        """
        List tasks for a user.
        
        Args:
            user_id: User ID
            status: Filter by status ("all", "pending", "completed")
            
        Returns:
            list: List of tasks
        """
        with Session(engine) as session:
            statement = select(Task).where(Task.user_id == user_id)
            
            if status == "pending":
                statement = statement.where(Task.completed == False)
            elif status == "completed":
                statement = statement.where(Task.completed == True)
            
            tasks = session.exec(statement).all()
            
            return [
                {
                    "id": task.id,
                    "title": task.title,
                    "description": task.description,
                    "completed": task.completed,
                    "created_at": task.created_at.isoformat()
                }
                for task in tasks
            ]
    
    def complete_task(self, user_id: str, task_id: int) -> dict:
        """
        Mark a task as complete.
        
        Args:
            user_id: User ID
            task_id: Task ID to complete
            
        Returns:
            dict: Updated task information
        """
        with Session(engine) as session:
            statement = select(Task).where(
                Task.id == task_id,
                Task.user_id == user_id
            )
            task = session.exec(statement).first()
            
            if not task:
                return {
                    "error": "Task not found",
                    "task_id": task_id
                }
            
            task.completed = True
            task.updated_at = datetime.utcnow()
            session.add(task)
            session.commit()
            
            return {
                "task_id": task.id,
                "status": "completed",
                "title": task.title
            }
    
    def delete_task(self, user_id: str, task_id: int) -> dict:
        """
        Delete a task.
        
        Args:
            user_id: User ID
            task_id: Task ID to delete
            
        Returns:
            dict: Deletion confirmation
        """
        with Session(engine) as session:
            statement = select(Task).where(
                Task.id == task_id,
                Task.user_id == user_id
            )
            task = session.exec(statement).first()
            
            if not task:
                return {
                    "error": "Task not found",
                    "task_id": task_id
                }
            
            title = task.title
            session.delete(task)
            session.commit()
            
            return {
                "task_id": task_id,
                "status": "deleted",
                "title": title
            }
    
    def update_task(
        self,
        user_id: str,
        task_id: int,
        title: Optional[str] = None,
        description: Optional[str] = None
    ) -> dict:
        """
        Update a task.
        
        Args:
            user_id: User ID
            task_id: Task ID to update
            title: New title (optional)
            description: New description (optional)
            
        Returns:
            dict: Updated task information
        """
        with Session(engine) as session:
            statement = select(Task).where(
                Task.id == task_id,
                Task.user_id == user_id
            )
            task = session.exec(statement).first()
            
            if not task:
                return {
                    "error": "Task not found",
                    "task_id": task_id
                }
            
            if title is not None:
                task.title = title
            if description is not None:
                task.description = description
            
            task.updated_at = datetime.utcnow()
            session.add(task)
            session.commit()
            
            return {
                "task_id": task.id,
                "status": "updated",
                "title": task.title,
                "description": task.description
            }
    
    def get_tool_definitions(self) -> list:
        """
        Get tool definitions for Gemini function calling.
        
        Returns:
            list: Tool definitions in Gemini format
        """
        return [
            {
                "name": "add_task",
                "description": "Create a new task for the user",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "user_id": {
                            "type": "string",
                            "description": "User ID who owns the task"
                        },
                        "title": {
                            "type": "string",
                            "description": "Task title"
                        },
                        "description": {
                            "type": "string",
                            "description": "Task description (optional)"
                        }
                    },
                    "required": ["title"]
                }
            },
            {
                "name": "list_tasks",
                "description": "List all tasks for the user, optionally filtered by status",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "user_id": {
                            "type": "string",
                            "description": "User ID"
                        },
                        "status": {
                            "type": "string",
                            "description": "Filter by status: 'all', 'pending', or 'completed'",
                            "enum": ["all", "pending", "completed"]
                        }
                    },
                    "required": []
                }
            },
            {
                "name": "complete_task",
                "description": "Mark a task as complete",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "user_id": {
                            "type": "string",
                            "description": "User ID"
                        },
                        "task_id": {
                            "type": "integer",
                            "description": "ID of the task to complete"
                        }
                    },
                    "required": ["task_id"]
                }
            },
            {
                "name": "delete_task",
                "description": "Delete a task",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "user_id": {
                            "type": "string",
                            "description": "User ID"
                        },
                        "task_id": {
                            "type": "integer",
                            "description": "ID of the task to delete"
                        }
                    },
                    "required": ["task_id"]
                }
            },
            {
                "name": "update_task",
                "description": "Update a task's title or description",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "user_id": {
                            "type": "string",
                            "description": "User ID"
                        },
                        "task_id": {
                            "type": "integer",
                            "description": "ID of the task to update"
                        },
                        "title": {
                            "type": "string",
                            "description": "New task title (optional)"
                        },
                        "description": {
                            "type": "string",
                            "description": "New task description (optional)"
                        }
                    },
                    "required": ["task_id"]
                }
            }
        ]
    
    def execute_tool(self, tool_name: str, arguments: dict) -> dict:
        """
        Execute a tool by name with given arguments.
        
        Args:
            tool_name: Name of the tool to execute
            arguments: Tool arguments
            
        Returns:
            dict: Tool execution result
        """
        if tool_name == "add_task":
            return self.add_task(**arguments)
        elif tool_name == "list_tasks":
            return self.list_tasks(**arguments)
        elif tool_name == "complete_task":
            return self.complete_task(**arguments)
        elif tool_name == "delete_task":
            return self.delete_task(**arguments)
        elif tool_name == "update_task":
            return self.update_task(**arguments)
        else:
            return {"error": f"Unknown tool: {tool_name}"}
