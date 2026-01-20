# PULSE - API Documentation

## Base URL
```
Production: https://pulse.tec.jfn.ac.lk/api
Development: http://localhost:3000/api
```

## Authentication

All API requests (except auth endpoints) require a valid JWT token.

### Headers
```
Authorization: Bearer <token>
Content-Type: application/json
```

---

## Auth Endpoints

### POST /auth/login
Login and receive access token.

**Request Body:**
```json
{
  "email": "user@tec.jfn.ac.lk",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@tec.jfn.ac.lk",
      "firstName": "John",
      "lastName": "Doe",
      "role": "admin",
      "department": "ITT"
    },
    "accessToken": "jwt-token",
    "expiresIn": 86400
  }
}
```

### POST /auth/logout
Invalidate current session.

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### POST /auth/forgot-password
Request password reset OTP.

**Request Body:**
```json
{
  "email": "user@tec.jfn.ac.lk"
}
```

### POST /auth/reset-password
Reset password with OTP.

**Request Body:**
```json
{
  "email": "user@tec.jfn.ac.lk",
  "otp": "123456",
  "newPassword": "newPassword123"
}
```

---

## User Endpoints

### GET /users
List users (filtered by role permissions).

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| page | number | Page number (default: 1) |
| limit | number | Items per page (default: 20) |
| department | string | Filter by department code |
| role | string | Filter by user role |
| search | string | Search by name/email |
| status | string | active, inactive |

**Response (200):**
```json
{
  "success": true,
  "data": {
    "users": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "pages": 8
    }
  }
}
```

### POST /users
Create new user.

**Request Body:**
```json
{
  "email": "newuser@tec.jfn.ac.lk",
  "firstName": "Jane",
  "lastName": "Doe",
  "role": "lecturer",
  "lecturerType": "senior",
  "departmentId": "dept-uuid",
  "phone": "+94771234567",
  "employeeId": "TEC-2024-001"
}
```

### GET /users/:id
Get user details.

### PUT /users/:id
Update user.

### DELETE /users/:id
Soft delete user (Super Admin only).

---

## Task Endpoints

### GET /tasks
List tasks (filtered by role permissions).

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| page | number | Page number |
| limit | number | Items per page |
| status | string | pending, in_progress, completed, overdue |
| priority | string | low, medium, high, critical |
| category | string | Category code |
| department | string | Department code |
| assignee | string | User ID |
| dueDate | string | ISO date string |

### POST /tasks
Create new task.

**Request Body:**
```json
{
  "title": "Mark Final Exam Papers",
  "description": "Mark ICT 31233 final exam papers",
  "categoryId": "category-uuid",
  "priority": "high",
  "dueDate": "2024-12-31T23:59:59Z",
  "departmentId": "dept-uuid",
  "assignees": ["user-uuid-1", "user-uuid-2"],
  "academicContext": {
    "academicYearId": "year-uuid",
    "semesterId": "sem-uuid",
    "subjectId": "subject-uuid"
  },
  "subtasks": [
    { "title": "Collect answer scripts" },
    { "title": "Mark scripts" },
    { "title": "Enter marks" }
  ]
}
```

### GET /tasks/:id
Get task details with comments and attachments.

### PUT /tasks/:id
Update task.

### DELETE /tasks/:id
Soft delete task (Admin only).

### POST /tasks/:id/assign
Assign or reassign task.

**Request Body:**
```json
{
  "assignees": ["user-uuid-1", "user-uuid-2"],
  "notifyUsers": true
}
```

### POST /tasks/:id/progress
Update task progress.

**Request Body:**
```json
{
  "progress": 75,
  "comment": "Completed marking 3/4 sections"
}
```

### POST /tasks/:id/comments
Add comment to task.

**Request Body:**
```json
{
  "content": "Please review section 3",
  "mentions": ["user-uuid"]
}
```

### POST /tasks/:id/attachments
Upload attachment.

**Request Body (multipart/form-data):**
- file: File
- description: string (optional)

---

## Category Endpoints

### GET /categories
List all task categories.

### POST /categories
Create category (Super Admin only).

### PUT /categories/:id
Update category.

### DELETE /categories/:id
Delete category (if no tasks associated).

### GET /categories/:id/templates
Get templates for category.

### POST /categories/:id/templates
Create template for category.

---

## Department Endpoints

### GET /departments
List all departments.

### GET /departments/:code
Get department details with statistics.

### GET /departments/:code/users
Get users in department.

### GET /departments/:code/tasks
Get tasks in department.

---

## Report Endpoints

### GET /reports/overview
System overview statistics.

**Response:**
```json
{
  "success": true,
  "data": {
    "totalUsers": 150,
    "totalTasks": 500,
    "completedTasks": 350,
    "overdueTasks": 25,
    "tasksByDepartment": {...},
    "tasksByCategory": {...}
  }
}
```

### GET /reports/department/:code
Department-specific report.

### GET /reports/user/:id
User performance report.

---

## Notification Endpoints

### GET /notifications
Get user notifications.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| unreadOnly | boolean | Only unread |
| type | string | notification type |
| limit | number | Items to return |

### PUT /notifications/:id/read
Mark notification as read.

### PUT /notifications/read-all
Mark all notifications as read.

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request data",
    "details": [
      { "field": "email", "message": "Invalid email format" }
    ]
  }
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid or expired token"
  }
}
```

### 403 Forbidden
```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "You don't have permission to perform this action"
  }
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Resource not found"
  }
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "An unexpected error occurred"
  }
}
