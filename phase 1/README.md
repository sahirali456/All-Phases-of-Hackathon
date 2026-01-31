# Todo Console App - Phase I

[![Python](https://img.shields.io/badge/Python-3.13+-blue.svg)](https://www.python.org/)
[![UV](https://img.shields.io/badge/UV-Package%20Manager-green.svg)](https://github.com/astral-sh/uv)
[![Spec-Driven](https://img.shields.io/badge/Development-Spec--Driven-orange.svg)](./specs/)

A command-line todo application built using **spec-driven development** with Claude Code and Spec-Kit Plus. This is Phase I of the Hackathon II "Evolution of Todo" project.

## Features

✅ **Add Task** - Create new todo items with title and description  
✅ **View Tasks** - Display all tasks with status indicators  
✅ **Update Task** - Modify task details  
✅ **Delete Task** - Remove tasks from the list  
✅ **Mark Complete** - Toggle task completion status

## Prerequisites

- **Python 3.13+** - [Download Python](https://www.python.org/downloads/)
- **UV** (Optional but recommended) - [Install UV](https://github.com/astral-sh/uv)

## Installation

### Option 1: Using UV (Recommended)

```bash
# Clone the repository
git clone https://github.com/yourusername/hackathon-todo.git
cd hackathon-todo

# Run directly with UV (no installation needed)
uv run python src/main.py
```

### Option 2: Using Standard Python

```bash
# Clone the repository
git clone https://github.com/yourusername/hackathon-todo.git
cd hackathon-todo

# Run with Python
python src/main.py
```

## Usage

### Running the Application

```bash
# With UV
uv run python src/main.py

# With standard Python
python src/main.py
```

### Main Menu

```
=== Todo App ===
1. Add Task
2. View All Tasks
3. Update Task
4. Delete Task
5. Mark Task Complete/Incomplete
6. Exit

Enter your choice:
```

### Example Workflow

1. **Add a task**:
   - Select option `1`
   - Enter title: `Buy groceries`
   - Enter description: `Milk, eggs, bread`

2. **View all tasks**:
   - Select option `2`
   - See all tasks with their details

3. **Mark task complete**:
   - Select option `5`
   - Enter task ID: `1`
   - Task is marked as completed

4. **Update a task**:
   - Select option `3`
   - Enter task ID: `1`
   - Update title or description

5. **Delete a task**:
   - Select option `4`
   - Enter task ID: `1`
   - Confirm deletion

## Project Structure

```
d:\Hackathon\
├── constitution.md          # Project principles and standards
├── specs/                   # Specifications (spec-driven development)
│   ├── overview.md          # Project overview
│   ├── features/
│   │   └── task-crud.md     # Feature specifications
│   └── data-model.md        # Data model specification
├── src/                     # Source code
│   ├── models/              # Data models
│   │   ├── task.py          # Task dataclass
│   │   └── exceptions.py    # Custom exceptions
│   ├── storage/             # Storage layer
│   │   └── memory_store.py  # In-memory storage
│   ├── services/            # Business logic
│   │   └── task_service.py  # Task service
│   ├── ui/                  # User interface
│   │   └── console_ui.py    # Console interface
│   └── main.py              # Application entry point
├── README.md                # This file
├── CLAUDE.md                # Claude Code instructions
├── AGENTS.md                # Agent behavior guide
├── pyproject.toml           # UV configuration
└── .gitignore               # Git ignore patterns
```

## Architecture

The application follows a **layered architecture** with clear separation of concerns:

```
┌─────────────────────────────────────┐
│         Console UI Layer            │
│    (User interaction & display)     │
└─────────────┬───────────────────────┘
              │
┌─────────────▼───────────────────────┐
│        Service Layer                │
│   (Business logic & validation)     │
└─────────────┬───────────────────────┘
              │
┌─────────────▼───────────────────────┐
│        Storage Layer                │
│     (In-memory data management)     │
└─────────────┬───────────────────────┘
              │
┌─────────────▼───────────────────────┐
│         Model Layer                 │
│      (Data structures)              │
└─────────────────────────────────────┘
```

## Data Model

### Task

```python
@dataclass
class Task:
    id: int                    # Auto-generated unique identifier
    title: str                 # Task title (required, 1-200 chars)
    description: str           # Task description (optional, max 1000 chars)
    completed: bool            # Completion status (default: False)
    created_at: datetime       # Creation timestamp (auto-set)
    updated_at: datetime       # Last update timestamp (auto-managed)
```

## Validation Rules

- **Title**: Required, 1-200 characters, non-empty after stripping whitespace
- **Description**: Optional, max 1000 characters
- **ID**: Auto-generated, positive integer, unique

## Error Handling

The application handles errors gracefully:

- ✅ Empty title validation
- ✅ Title/description length validation
- ✅ Task not found errors
- ✅ Invalid input handling
- ✅ User-friendly error messages

## Spec-Driven Development

This project was built using **spec-driven development**:

1. **Specifications** written first (in `/specs`)
2. **Constitution** defines principles (in `constitution.md`)
3. **Code generated** by Claude Code from specifications
4. **No manual coding** - all code generated from specs

### Key Documents

- [Constitution](constitution.md) - Project principles and standards
- [Overview](specs/overview.md) - Project overview
- [Data Model](specs/data-model.md) - Task structure and storage
- [Features](specs/features/task-crud.md) - All 5 features
- [Agent Guide](AGENTS.md) - Agent behavior rules

## Testing

Phase I uses **manual testing**:

1. Run the application
2. Test each feature with various inputs
3. Verify edge cases (empty inputs, invalid IDs, etc.)
4. Confirm against acceptance criteria in specifications

### Test Checklist

- ✅ Add task with valid data
- ✅ Add task with empty title (should fail)
- ✅ View empty task list
- ✅ View populated task list
- ✅ Update existing task
- ✅ Update non-existent task (should fail)
- ✅ Delete existing task
- ✅ Delete non-existent task (should fail)
- ✅ Mark task complete/incomplete
- ✅ Toggle completion multiple times

## Limitations (Phase I)

- ⚠️ **In-memory storage**: Data is lost when application exits
- ⚠️ **Single-user**: No authentication or multi-user support
- ⚠️ **No persistence**: No database or file storage
- ⚠️ **Basic features only**: No priorities, tags, search, or filters

These limitations will be addressed in future phases (II-V).

## Future Phases

- **Phase II**: Full-stack web app (Next.js + FastAPI + PostgreSQL)
- **Phase III**: AI chatbot (OpenAI Agents SDK + MCP)
- **Phase IV**: Local Kubernetes (Minikube + Helm)
- **Phase V**: Cloud deployment (DigitalOcean + Kafka + Dapr)

## Contributing

This is a hackathon project following strict spec-driven development rules. All changes must:

1. Update specifications first
2. Follow constitution principles
3. Be generated via Claude Code (no manual coding)

## License

This project is part of Hackathon II and is for educational purposes.

## Acknowledgments

- **Panaversity** - For organizing Hackathon II
- **Claude Code** - AI coding assistant
- **Spec-Kit Plus** - Specification management

---

**Built with ❤️ using Spec-Driven Development**
