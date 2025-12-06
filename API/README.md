# 🔧 Chronus Backend API

<div align="center">

![Node.js](https://img.shields.io/badge/node-%3E%3D20.9.0-green.svg)
![Express](https://img.shields.io/badge/express-4.18.2-blue.svg)
![MongoDB](https://img.shields.io/badge/mongodb-7.0.0-green.svg)

**RESTful API backend for Chronus calendar and event management platform**

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Development Setup](#-development-setup)
- [API Endpoints](#-api-endpoints)
- [Project Structure](#-project-structure)
- [Environment Variables](#-environment-variables)
- [Docker Development](#-docker-development)

---

## 🎯 Overview

The Chronus backend API provides a robust RESTful interface for:
- **User Management** - Authentication, registration, profiles
- **Calendar Operations** - Create, read, update, delete calendars
- **Event Management** - Full CRUD operations for events
- **Notifications** - Real-time and scheduled notifications
- **File Uploads** - Handle user avatars and event attachments
- **Email Services** - Password recovery and notifications

---

## 🛠️ Tech Stack

- **Runtime**: Node.js >= 20.9.0
- **Framework**: Express.js 4.18.2
- **Database**: MongoDB 7.0.0
- **Authentication**: JWT (jsonwebtoken)
- **Security**: bcrypt for password hashing
- **File Uploads**: Multer 2.0.2
- **Email**: Nodemailer 7.0.6
- **Scheduling**: node-cron 3.0.2
- **Date Handling**: date-fns 4.1.0

---

## 🚀 Getting Started

### Prerequisites

- Node.js >= 20.9.0
- MongoDB (or Docker for MongoDB)
- npm or yarn

### Installation

```bash
# Navigate to API directory
cd API

# Install dependencies
npm install
```

### Running the Server

#### Development Mode (with auto-reload)
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

The server will start on the port specified in your environment variables (default: 3001).

---

## 💻 Development Setup

### Local Development (without Docker)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   - Create `.env.dev` file in the root directory
   - Add required variables (see [Environment Variables](#-environment-variables))

3. **Start MongoDB**
   - Ensure MongoDB is running locally or via Docker
   - Default connection: `mongodb://localhost:27017`

4. **Run development server**
   ```bash
   npm run dev
   ```

### Docker Development

#### First Time Setup

1. **Build the Docker image**
   ```bash
   docker build -t back-dev -f Dockerfile.dev .
   ```

2. **Run the container with volume mounting**
   
   **Windows (absolute path):**
   ```bash
   docker run -it -p 3001:3001 -v C:\JS_study\vzaplitnyi-6620\API:/app -v node_mod:/app/node_modules --env-file ../.env.dev back-dev
   ```
   
   **Relative path (recommended):**
   ```bash
   docker run -it -p 3001:3001 -v .:/app -v node_mod:/app/node_modules --env-file ../.env.dev back-dev
   ```
   
   > ⚠️ **Important**: Replace `3001:3001` with your actual port from `.env.dev` if different

3. **Subsequent runs**
   ```bash
   # Start existing container
   docker start -ai <container_id_or_name>
   ```

#### Managing Dependencies in Docker

To add new dependencies while the container is running:

1. **Open a new terminal**
2. **Enter the running container**
   ```bash
   docker exec -it <container_id_or_name> sh
   ```
3. **Install the package**
   ```bash
   npm install <package-name>
   ```
4. The package will be saved in the `node_mod` volume

---

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/password-reset` - Request password reset
- `POST /api/auth/password-reset/confirm` - Confirm password reset

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile
- `GET /api/users` - List users (with pagination)

### Calendars
- `GET /api/calendars` - List user calendars
- `POST /api/calendars` - Create new calendar
- `GET /api/calendars/:id` - Get calendar details
- `PUT /api/calendars/:id` - Update calendar
- `DELETE /api/calendars/:id` - Delete calendar
- `POST /api/calendars/:id/share` - Share calendar

### Events
- `GET /api/events` - List events (with filters)
- `POST /api/events` - Create new event
- `GET /api/events/:id` - Get event details
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark notification as read
- `DELETE /api/notifications/:id` - Delete notification

### Posts & Questions (Forum)
- `GET /api/posts` - List posts/questions
- `POST /api/posts` - Create new post
- `GET /api/posts/:id` - Get post details
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post

### Comments
- `GET /api/comments/:postId` - Get comments for a post
- `POST /api/comments` - Create comment
- `PUT /api/comments/:id` - Update comment
- `DELETE /api/comments/:id` - Delete comment

> 📚 For detailed API documentation, see the Postman collection: `docs/collections/chronus.postman_collection.json`

---

## 📁 Project Structure

```
API/
├── src/
│   └── backend/
│       ├── controllers/      # Route controllers
│       │   ├── authController.js
│       │   ├── calendarController.js
│       │   ├── userController.js
│       │   └── notificationsController.js
│       ├── models/           # Data models
│       │   ├── User.js
│       │   ├── Calendar.js
│       │   ├── Event.js
│       │   └── ...
│       ├── routers/          # Express routers
│       │   ├── authRouter.js
│       │   ├── calendarRouter.js
│       │   └── ...
│       ├── middlewares/      # Custom middlewares
│       │   ├── auth.js       # JWT authentication
│       │   ├── errorHandler.js
│       │   └── ...
│       ├── cron/             # Scheduled tasks
│       │   └── notifications.js
│       └── upload/           # File upload directory
├── main.js                   # Production entry point
├── prod.js                   # Production configuration
├── Dockerfile.dev            # Development Dockerfile
├── package.json
└── README.md
```

---

## 🔐 Environment Variables

Create a `.env.dev` file in the root directory with the following variables:

```env
# Server Configuration
BACK_PORT=3001
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/chronus

# JWT
JWT_SECRET=your-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret-here
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=noreply@chronus.com

# File Upload
UPLOAD_DIR=./src/backend/upload
MAX_FILE_SIZE=5242880

# CORS
CORS_ORIGIN=http://localhost:5173
```

---

## 🐳 Docker Development

### Benefits of Docker Development

- ✅ Consistent environment across team members
- ✅ Isolated dependencies (no conflicts with system packages)
- ✅ Easy cleanup and reset
- ✅ Matches production environment

### Common Docker Commands

```bash
# List running containers
docker ps

# List all containers (including stopped)
docker ps -a

# Stop a container
docker stop <container_id_or_name>

# Remove a container
docker rm <container_id_or_name>

# View container logs
docker logs <container_id_or_name>

# Execute command in running container
docker exec -it <container_id_or_name> sh
```

### Troubleshooting

**Port already in use:**
```bash
# Find process using the port
netstat -ano | findstr :3001  # Windows
lsof -i :3001                 # Linux/Mac

# Kill the process or change the port in .env.dev
```

**Container won't start:**
- Check Docker is running
- Verify `.env.dev` file exists and is properly formatted
- Check port conflicts
- Review container logs: `docker logs <container_id>`

**Volume mounting issues:**
- Ensure paths are correct (use absolute paths on Windows)
- Check file permissions
- Verify Docker has access to the directory

---

## 📝 Scripts

- `npm start` - Run production server
- `npm run dev` - Run development server with auto-reload (nodemon)

---

## 🔍 Testing

API endpoints can be tested using:
- Postman collection: `docs/collections/chronus.postman_collection.json`
- cURL commands
- Frontend application

---

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Node.js Driver](https://www.mongodb.com/docs/drivers/node/current/)
- [JWT Best Practices](https://datatracker.ietf.org/doc/html/rfc8725)

---

<div align="center">

**Backend API for Chronus Platform**

[⬆ Back to Top](#-chronus-backend-api)

</div>
