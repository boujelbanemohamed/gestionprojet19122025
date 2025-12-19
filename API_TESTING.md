# API Testing Guide

## Authentication

### Register
```bash
curl -X POST http://localhost:6000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Password123!",
    "first_name": "Test",
    "last_name": "User"
  }'
```

### Login
```bash
curl -X POST http://localhost:6000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Password123!"
  }'
```

Response example:
```json
{
  "message": "Login successful",
  "user": {...},
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

Save the token for subsequent requests!

### Get Current User
```bash
curl -X GET http://localhost:6000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Projects

### Get All Projects
```bash
curl -X GET http://localhost:6000/api/projects \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Create Project
```bash
curl -X POST http://localhost:6000/api/projects \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mon Nouveau Projet",
    "description": "Description du projet",
    "start_date": "2024-01-01",
    "end_date": "2024-12-31",
    "budget": 100000
  }'
```

### Get Project by ID
```bash
curl -X GET http://localhost:6000/api/projects/PROJECT_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Update Project
```bash
curl -X PUT http://localhost:6000/api/projects/PROJECT_ID \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Projet Modifié",
    "status": "active"
  }'
```

### Get Project Members
```bash
curl -X GET http://localhost:6000/api/projects/PROJECT_ID/members \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Add Member to Project
```bash
curl -X POST http://localhost:6000/api/projects/PROJECT_ID/members \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "USER_ID",
    "role": "member"
  }'
```

## Tasks

### Get All Tasks
```bash
curl -X GET "http://localhost:6000/api/tasks?status=todo&priority=high" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Create Task
```bash
curl -X POST http://localhost:6000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "project_id": "PROJECT_ID",
    "title": "Ma nouvelle tâche",
    "description": "Description de la tâche",
    "status": "todo",
    "priority": "high",
    "assigned_to": "USER_ID",
    "due_date": "2024-12-31"
  }'
```

### Update Task
```bash
curl -X PUT http://localhost:6000/api/tasks/TASK_ID \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "in_progress"
  }'
```

### Get Task Comments
```bash
curl -X GET http://localhost:6000/api/tasks/TASK_ID/comments \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Comments

### Create Comment
```bash
curl -X POST http://localhost:6000/api/comments \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "task_id": "TASK_ID",
    "content": "Mon commentaire sur cette tâche"
  }'
```

## Notifications

### Get Notifications
```bash
curl -X GET http://localhost:6000/api/notifications \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Mark Notification as Read
```bash
curl -X PUT http://localhost:6000/api/notifications/NOTIF_ID/read \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Mark All Notifications as Read
```bash
curl -X PUT http://localhost:6000/api/notifications/mark-all-read \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Dashboard

### Get Dashboard Stats
```bash
curl -X GET http://localhost:6000/api/dashboard/stats \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Projects Performance
```bash
curl -X GET http://localhost:6000/api/dashboard/projects/performance \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Users

### Get All Users
```bash
curl -X GET http://localhost:6000/api/users \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get User by ID
```bash
curl -X GET http://localhost:6000/api/users/USER_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Update User
```bash
curl -X PUT http://localhost:6000/api/users/USER_ID \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Nouveau",
    "last_name": "Nom"
  }'
```

## Query Parameters

### Pagination
```bash
?page=1&limit=20
```

### Filtering
```bash
?status=active&priority=high&assigned_to=USER_ID
```

### Search
```bash
?search=keyword
```

## Response Formats

### Success
```json
{
  "data": {...},
  "message": "Success"
}
```

### Error
```json
{
  "message": "Error description",
  "errors": [...]
}
```

### Paginated
```json
{
  "data": [...],
  "pagination": {
    "total": 100,
    "page": 1,
    "pages": 10
  }
}
```

## Status Codes

- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Internal Server Error
