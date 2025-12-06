# 🔌 API Endpoints Reference

<div align="center">

**Complete API endpoint documentation for Chronus backend**

</div>

---

## 📋 Table of Contents

- [Authentication](#-authentication)
- [Users](#-users)
- [Calendars](#-calendars)
- [Events](#-events)
- [Posts & Comments](#-posts--comments)
- [Notifications](#-notifications)

---

## 🔐 Authentication

### Register User
```
POST /api/auth/register
Body: {
  login: string,
  email: string,
  password: string,
  full_name: string
}
Response: { success: boolean, message: string }
```

### Confirm Registration
```
POST /api/auth/register/confirm
Body: { token: string }
Response: { success: boolean, message: string }
```

### Login
```
POST /api/auth/login
Body: { login: string, password: string }
Response: { 
  success: boolean, 
  token: string,
  refreshToken: string,
  user: { id, login, email, full_name }
}
```

### Refresh Token
```
GET /api/auth/refresh
Headers: { Cookie: refreshToken }
Response: { success: boolean, token: string }
```

### Logout
```
POST /api/auth/logout
Headers: { Cookie: refreshToken }
Response: { success: boolean }
```

### Password Reset Request
```
POST /api/auth/password-reset
Body: { email: string }
Response: { success: boolean, message: string }
```

### Password Reset Confirm
```
POST /api/auth/password-reset/confirm
Body: { token: string, newPassword: string }
Response: { success: boolean, message: string }
```

### Check Login Availability
```
GET /api/auth/check-login?login=string
Response: { available: boolean }
```

### Check Email Availability
```
GET /api/auth/check-email?email=string
Response: { available: boolean }
```

---

## 👥 Users

### Get User by ID
```
GET /api/users/:id
Headers: { Authorization: Bearer <token> }
Response: { 
  success: boolean,
  user: { id, login, email, full_name, avatar }
}
```

### Update Current User
```
PATCH /api/users
Headers: { Authorization: Bearer <token> }
Body: { full_name?: string, email?: string }
Response: { success: boolean, user: {...} }
```

### Upload Avatar
```
PATCH /api/users/avatar
Headers: { Authorization: Bearer <token> }
Body: FormData (file)
Response: { success: boolean, avatar: string }
```

### Get Avatar Image
```
GET /api/upload/:filename
Response: Image file
```

### Search Users by Email
```
GET /api/users?mail=string
Headers: { Authorization: Bearer <token> }
Response: { 
  success: boolean,
  users: [{ id, email, full_name, avatar }]
}
```

### Get Calendar Users
```
GET /api/users/calendar/:calendar_id
Headers: { Authorization: Bearer <token> }
Response: {
  success: boolean,
  role: "owner" | "editor" | "reader",
  users: [{ id, email, full_name, role, approved }]
}
```

---

## 📅 Calendars

### Create Calendar
```
POST /api/calendar/
Headers: { Authorization: Bearer <token> }
Body: {
  name: string,
  description?: string,
  color?: string
}
Response: { success: boolean, calendar: {...} }
```

### Get Calendar by ID
```
GET /api/calendar/:calendar_id/calendar
Headers: { Authorization: Bearer <token> }
Response: { success: boolean, calendar: {...} }
```

### Get User's Calendars
```
GET /api/calendar/user
Headers: { Authorization: Bearer <token> }
Response: {
  success: boolean,
  main_calendar: string,
  internal: [Calendar],
  external: [Calendar]
}
```

### Update Calendar
```
PATCH /api/calendar/:calendar_id
Headers: { Authorization: Bearer <token> }
Body: { name?: string, description?: string, color?: string }
Response: { success: boolean, updated_fields: {...} }
```

### Delete Calendar
```
DELETE /api/calendar/:calendar_id
Headers: { Authorization: Bearer <token> }
Response: { success: boolean }
```

### Share Calendar
```
PUT /api/calendar/share
Headers: { Authorization: Bearer <token> }
Body: {
  calendar_id: string,
  editors: { [user_id]: boolean }  // true = editor, false = reader
}
Response: { success: boolean, message: string }
```

### Unshare Calendar
```
PUT /api/calendar/unshare
Headers: { Authorization: Bearer <token> }
Body: {
  calendar_id: string,
  editors: { [user_id]: boolean }
}
Response: { success: boolean, message: string }
```

### Leave Shared Calendar
```
DELETE /api/calendar/:calendar_id/leave
Headers: { Authorization: Bearer <token> }
Response: { success: boolean }
```

---

## 📆 Events

### Create Event
```
POST /api/calendar/:calendar_id/event
Headers: { Authorization: Bearer <token> }
Body: {
  title: string,
  description?: string,
  start_time: string (ISO 8601),
  end_time: string (ISO 8601),
  location?: string
}
Response: { success: boolean, event: {...} }
```

### Get Events
```
GET /api/calendar/:calendar_id/event
GET /api/calendar/:calendar_id/event?id=:event_id  // Single event
Headers: { Authorization: Bearer <token> }
Response: {
  success: boolean,
  calendar: [Event],  // Note: property is "calendar" not "events"
  role: "owner" | "editor" | "reader"
}
```

### Update Event
```
PATCH /api/calendar/:calendar_id/:event_id
Headers: { Authorization: Bearer <token> }
Body: {
  title?: string,
  description?: string,
  start_time?: string,
  end_time?: string,
  location?: string
}
Response: { success: boolean, updated_fields: {...} }
```

### Delete Event
```
DELETE /api/calendar/:calendar_id/:event_id
Headers: { Authorization: Bearer <token> }
Response: { success: boolean }
```

---

## 💬 Posts & Comments

### Get Posts
```
GET /api/posts
Query: ?page=number&limit=number&sort=string
Response: { success: boolean, posts: [...], total: number }
```

### Create Post
```
POST /api/posts
Headers: { Authorization: Bearer <token> }
Body: {
  title: string,
  content: string,
  categories: [string]
}
Response: { success: boolean, post: {...} }
```

### Get Post by ID
```
GET /api/posts/:id
Response: { success: boolean, post: {...} }
```

### Update Post
```
PATCH /api/posts/:id
Headers: { Authorization: Bearer <token> }
Body: { title?: string, content?: string }
Response: { success: boolean, post: {...} }
```

### Delete Post
```
DELETE /api/posts/:id
Headers: { Authorization: Bearer <token> }
Response: { success: boolean }
```

### Get Comments
```
GET /api/comments/:postId
Response: { success: boolean, comments: [...] }
```

### Create Comment
```
POST /api/comments
Headers: { Authorization: Bearer <token> }
Body: { post_id: string, content: string, parent_id?: string }
Response: { success: boolean, comment: {...} }
```

---

## 🔔 Notifications

### Get Notifications
```
GET /api/notifications
Headers: { Authorization: Bearer <token> }
Response: { success: boolean, notifications: [...] }
```

### Mark Notification as Read
```
PUT /api/notifications/:id/read
Headers: { Authorization: Bearer <token> }
Response: { success: boolean }
```

### Delete Notification
```
DELETE /api/notifications/:id
Headers: { Authorization: Bearer <token> }
Response: { success: boolean }
```

---

## 🔒 Authentication Requirements

Most endpoints require authentication via:
- **Cookie-based**: `credentials: "include"` in fetch requests
- **Bearer Token**: `Authorization: Bearer <token>` header

### Token Refresh Flow
1. Access token expires (401 response)
2. Frontend calls `GET /api/auth/refresh`
3. Backend returns new access token
4. Frontend retries original request with new token

---

## 📝 Response Format

### Success Response
```json
{
  "success": true,
  "data": {...},
  "message": "Optional message"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "Error code (optional)"
}
```

### HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

---

## 🔗 Related Documentation

- [Calendar Integration](./calendar-integration.md) - Frontend integration details
- [Implementation Status](./implementation-status.md) - Current implementation status
- [Testing Guide](./testing.md) - API testing procedures

---

<div align="center">

**API Endpoints Reference**  
*Last Updated: Current*

</div>

