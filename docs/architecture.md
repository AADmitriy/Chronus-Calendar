# 🏗️ Chronus Architecture Overview

<div align="center">

**System architecture and technical design documentation**

</div>

---

## 📋 Table of Contents

- [System Overview](#-system-overview)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Data Flow](#-data-flow)
- [State Management](#-state-management)
- [Authentication Flow](#-authentication-flow)
- [Database Schema](#-database-schema)

---

## 🎯 System Overview

Chronus is a full-stack calendar and event management application built with a modern, scalable architecture.

### Architecture Pattern
- **Frontend**: Single Page Application (SPA) with React
- **Backend**: RESTful API with Express.js
- **Database**: MongoDB (NoSQL document database)
- **Deployment**: Docker containerization

### Key Design Principles
1. **Separation of Concerns** - Clear frontend/backend separation
2. **RESTful API** - Standard HTTP methods and status codes
3. **State Management** - Redux for global state
4. **Component-Based** - Reusable React components
5. **Responsive Design** - Mobile-first approach

---

## 🛠️ Technology Stack

### Frontend
- **React 19.1.1** - UI library
- **Vite 7.1.7** - Build tool and dev server
- **Redux Toolkit 2.9.0** - State management
- **React Router 7.9.3** - Client-side routing
- **Tailwind CSS 3.4.18** - Utility-first CSS
- **CSS Modules** - Component-scoped styles

### Backend
- **Node.js >= 20.9.0** - Runtime
- **Express.js 4.18.2** - Web framework
- **MongoDB 7.0.0** - Database
- **JWT** - Authentication tokens
- **bcrypt** - Password hashing
- **Multer** - File uploads
- **Nodemailer** - Email service
- **node-cron** - Scheduled tasks

### Development Tools
- **Docker** - Containerization
- **ESLint** - Code linting
- **Postman** - API testing

---

## 📁 Project Structure

```
Chronus/
├── front/                    # React frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── store/           # Redux store
│   │   ├── apiSevises/      # API service functions
│   │   ├── hooks/           # Custom React hooks
│   │   └── utils/           # Utility functions
│   ├── public/              # Static assets
│   └── package.json
│
├── API/                     # Node.js backend
│   ├── src/backend/
│   │   ├── controllers/     # Route controllers
│   │   ├── models/          # Data models
│   │   ├── routers/         # Express routers
│   │   ├── middlewares/     # Custom middlewares
│   │   └── cron/            # Scheduled tasks
│   └── package.json
│
├── mongo/                   # Database setup
│   ├── createDB.js          # Database initialization
│   ├── createCollections.js # Collection setup
│   └── seed.js              # Seed data
│
└── docs/                    # Documentation
```

---

## 🔄 Data Flow

### Request Flow

```
User Action
    ↓
React Component
    ↓
Redux Action/Thunk
    ↓
API Service Function
    ↓
HTTP Request (fetch)
    ↓
Express Router
    ↓
Controller
    ↓
Model/Database
    ↓
Response
    ↓
Redux Reducer
    ↓
Component Re-render
```

### Example: Creating an Event

```
1. User clicks calendar grid
   ↓
2. EventCreationPopup component opens
   ↓
3. User fills form and clicks "Save"
   ↓
4. Component dispatches createNewEvent() thunk
   ↓
5. Thunk calls calendar API service
   ↓
6. POST /api/calendar/:id/event
   ↓
7. Backend validates and saves to MongoDB
   ↓
8. Response with new event data
   ↓
9. Redux reducer updates state
   ↓
10. Component re-renders with new event
```

---

## 📊 State Management

### Redux Store Structure

```javascript
{
  auth: {
    token: string,
    user: User,
    isAuthenticated: boolean
  },
  calendar: {
    currentCalendarId: string,
    mainCalendarId: string,
    internalCalendars: [Calendar],
    externalCalendars: [Calendar],
    events: { [calendarId]: [Event] },
    loading: boolean,
    error: string | null
  },
  theme: {
    theme: 'dark' | 'light'
  },
  // ... other slices
}
```

### Redux Slices
- `authSlice` - Authentication state
- `calendarSlice` - Calendar and event state
- `themeSlice` - Theme preferences
- `postsSlice` - Forum posts
- `userSlice` - User profiles

---

## 🔐 Authentication Flow

### Login Flow

```
1. User submits login form
   ↓
2. POST /api/auth/login
   ↓
3. Backend validates credentials
   ↓
4. Backend generates JWT tokens
   ↓
5. Response: { token, refreshToken, user }
   ↓
6. Frontend stores tokens
   ↓
7. Redux updates auth state
   ↓
8. User redirected to home
```

### Token Refresh Flow

```
1. API request with expired token
   ↓
2. Backend returns 401 Unauthorized
   ↓
3. Frontend calls GET /api/auth/refresh
   ↓
4. Backend validates refresh token
   ↓
5. Backend returns new access token
   ↓
6. Frontend retries original request
```

### Protected Routes

- Routes require authentication
- Unauthenticated users redirected to login
- Token checked on each API request
- Automatic token refresh on expiry

---

## 🗄️ Database Schema

### Collections

#### Users
```javascript
{
  _id: ObjectId,
  login: string (unique),
  email: string (unique),
  password: string (hashed),
  full_name: string,
  avatar: string,
  created_at: Date
}
```

#### Calendars
```javascript
{
  _id: ObjectId,
  name: string,
  description: string,
  color: string,
  owner_id: ObjectId,
  editors: { [user_id]: boolean },
  created_at: Date
}
```

#### Events
```javascript
{
  _id: ObjectId,
  calendar_id: ObjectId,
  title: string,
  description: string,
  start_time: Date (ISO 8601),
  end_time: Date (ISO 8601),
  location: string,
  author_id: ObjectId,
  created_at: Date
}
```

#### Posts (Forum)
```javascript
{
  _id: ObjectId,
  title: string,
  content: string,
  author_id: ObjectId,
  categories: [string],
  likes: number,
  views: number,
  created_at: Date
}
```

---

## 🔄 Component Architecture

### Component Hierarchy

```
App
├── Header
│   ├── ThemeToggle
│   └── UserMenu
├── Routes
│   ├── LandingPage
│   ├── Home
│   ├── Calendar
│   │   ├── GoogleCalendarLayout
│   │   │   ├── GoogleCalendarTopBar
│   │   │   ├── GoogleCalendarSidebar
│   │   │   └── DayCalendar / WeekCalendar
│   │   │       └── CalendarEvent
│   │   └── EventPopup / EventEditPopup
│   └── ProfilePage
└── Footer
```

### Component Patterns
- **Container/Presentational** - Smart and dumb components
- **Custom Hooks** - Reusable logic
- **CSS Modules** - Scoped styling
- **Props Validation** - Type checking

---

## 🚀 Deployment Architecture

### Development
- Frontend: Vite dev server (port 5173)
- Backend: Express dev server (port 3001)
- Database: MongoDB Docker container (port 27017)

### Production
- Frontend: Static build served by backend
- Backend: Express server in Docker
- Database: MongoDB in Docker
- All services orchestrated via docker-compose

---

## 🔒 Security Considerations

### Authentication
- JWT tokens with expiration
- Refresh token rotation
- Password hashing with bcrypt
- Secure cookie handling

### API Security
- CORS configuration
- Input validation
- SQL injection prevention (MongoDB)
- XSS protection
- Rate limiting (recommended)

### Data Protection
- Environment variables for secrets
- HTTPS in production
- Secure file uploads
- Data sanitization

---

## 📈 Scalability

### Current Architecture
- Single server deployment
- MongoDB single instance
- In-memory state management

### Future Scalability Options
- Load balancing
- Database replication
- Caching layer (Redis)
- CDN for static assets
- Microservices architecture

---

## 🔗 Related Documentation

- [API Endpoints](./api-endpoints.md) - API reference
- [Calendar Integration](./calendar-integration.md) - Frontend integration
- [Testing Guide](./testing.md) - Testing procedures

---

<div align="center">

**Architecture Documentation**  
*Last Updated: Current*

</div>

