# API Specification

## Base URL
```
Development: http://localhost:8000
Production: TBD
```

## Authentication

All authenticated endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

## Endpoints

### Authentication

#### POST /auth/signup
Create a new user account.

**Request Body:**
```json
{
  "email": "string (required, valid email)",
  "password": "string (required, min 6 characters)",
  "name": "string (required)"
}
```

**Response (200):**
```json
{
  "access_token": "string",
  "token_type": "bearer",
  "user": {
    "id": "uuid",
    "email": "string",
    "name": "string",
    "created_at": "datetime"
  }
}
```

**Errors:**
- 400: Invalid input data
- 409: Email already exists

---

#### POST /auth/signin
Authenticate an existing user.

**Request Body:**
```json
{
  "email": "string (required)",
  "password": "string (required)"
}
```

**Response (200):**
```json
{
  "access_token": "string",
  "token_type": "bearer",
  "user": {
    "id": "uuid",
    "email": "string",
    "name": "string"
  }
}
```

**Errors:**
- 400: Invalid credentials
- 404: User not found

---

### Tasks

#### GET /tasks/{user_id}
Get all tasks for a user.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
[
  {
    "id": "integer",
    "user_id": "uuid",
    "title": "string",
    "description": "string | null",
    "completed": "boolean",
    "created_at": "datetime",
    "updated_at": "datetime"
  }
]
```

---

#### POST /tasks/{user_id}
Create a new task.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "title": "string (required)",
  "description": "string (optional)"
}
```

**Response (201):**
```json
{
  "id": "integer",
  "user_id": "uuid",
  "title": "string",
  "description": "string | null",
  "completed": false,
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

---

#### PUT /tasks/{user_id}/{task_id}
Update an existing task.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "title": "string (optional)",
  "description": "string (optional)"
}
```

**Response (200):**
```json
{
  "id": "integer",
  "user_id": "uuid",
  "title": "string",
  "description": "string | null",
  "completed": "boolean",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

---

#### DELETE /tasks/{user_id}/{task_id}
Delete a task.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Task deleted successfully"
}
```

---

#### POST /tasks/{user_id}/{task_id}/toggle
Toggle task completion status.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "id": "integer",
  "user_id": "uuid",
  "title": "string",
  "description": "string | null",
  "completed": "boolean",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

---

### Chat

#### POST /chat/{user_id}/chat
Send a message to the AI assistant.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "message": "string (required)",
  "conversation_id": "integer (optional)"
}
```

**Response (200):**
```json
{
  "response": "string",
  "conversation_id": "integer"
}
```

---

#### GET /chat/{user_id}/conversations
Get all conversations for a user.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
[
  {
    "id": "integer",
    "user_id": "uuid",
    "messages": "json",
    "created_at": "datetime",
    "updated_at": "datetime"
  }
]
```

---

#### DELETE /chat/{user_id}/conversations/{conversation_id}
Delete a conversation.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Conversation deleted successfully"
}
```

---

## Error Responses

All error responses follow this format:
```json
{
  "detail": "Error message description"
}
```

### Common HTTP Status Codes
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 409: Conflict
- 500: Internal Server Error

## Rate Limiting
Currently no rate limiting implemented. May be added in production.

## Versioning
API Version: v1 (implicit, no version prefix required)
