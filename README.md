# 📅 Chronus - Calendar & Event Management Platform

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D20.9.0-green.svg)
![React](https://img.shields.io/badge/react-19.1.1-blue.svg)
![License](https://img.shields.io/badge/license-Private-red.svg)

**A modern, full-featured calendar and event management application with Q&A forum integration**

[Features](#-features) • [Quick Start](#-quick-start) • [Architecture](#-architecture) • [Documentation](#-documentation)

</div>

---

## 🎯 Overview

**Chronus** is a comprehensive calendar and event management platform that combines powerful scheduling capabilities with a community-driven Q&A forum. Built with modern web technologies, it offers an intuitive interface for managing events, calendars, and engaging with a community of users.

### Key Highlights

- 📅 **Multi-view Calendar** - Day, Week, Month, and Year views
- 🎨 **Theme System** - Beautiful dark/light mode support
- 👥 **User Management** - Authentication, profiles, and permissions
- 💬 **Q&A Forum** - Community-driven question and answer system
- 📱 **Responsive Design** - Works seamlessly on all devices
- ⚡ **Real-time Updates** - Live notifications and event synchronization

---

## ✨ Features

### Calendar Features
- **Multiple Calendar Views**: Day, Week, Month, and Year perspectives
- **Event Management**: Create, edit, delete, and share events
- **Calendar Sharing**: Share calendars with other users
- **Event Categories**: Organize events with custom categories
- **Time Management**: Time slots, reminders, and deadlines
- **Guest Management**: Invite guests to events
- **Google Calendar-like UI**: Familiar and intuitive interface

### User Features
- **Authentication**: Secure login and registration
- **Profile Management**: Customizable user profiles
- **Password Recovery**: Email-based password reset
- **Notifications**: Real-time event and forum notifications

### Forum Features
- **Q&A System**: Ask and answer questions
- **Comments & Discussions**: Engage with community posts
- **Categories & Tags**: Organize content efficiently
- **Search Functionality**: Find questions and answers quickly

### UI/UX Features
- **Dark/Light Theme**: Toggle between themes with persistent preferences
- **Snow Effect**: Optional festive snow animation
- **Responsive Design**: Mobile-first approach
- **Smooth Animations**: Polished user experience

---

## 🏗️ Architecture

```
Chronus/
├── front/          # React frontend (Vite + Redux)
├── API/            # Node.js/Express backend
├── mongo/          # MongoDB database setup
└── docs/           # Additional documentation
```

### Tech Stack

**Frontend:**
- React 19.1.1
- Redux Toolkit
- React Router
- Vite
- Tailwind CSS
- CSS Modules

**Backend:**
- Node.js (>=20.9.0)
- Express.js
- MongoDB
- JWT Authentication
- Multer (file uploads)
- Nodemailer (email)
- Node-cron (scheduled tasks)

**Database:**
- MongoDB
- Docker containerization

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 20.9.0
- **Docker** and **Docker Compose**
- **npm** or **yarn**

### Installation & Setup

#### 1️⃣ Start MongoDB Database

```bash
npm run start:db_server
```

This command will:
- Build and start the MongoDB container
- Create necessary volumes for data persistence

#### 2️⃣ Create Database and Collections

```bash
npm run create:db_collections
```

This will:
- Install MongoDB dependencies
- Create the database
- Set up all required collections

#### 3️⃣ Build Frontend for Production

```bash
npm run build:react
```

This will:
- Install frontend dependencies
- Build the React application for production

#### 4️⃣ Start Production Environment

```bash
npm run start:prod
```

This will:
- Build the production Docker image
- Start all services using docker-compose
- Make the application available at the configured port

### Environment Variables

Make sure you have the following environment files configured:

- `.env.prod` - Production environment variables
- `.env.dev` - Development environment variables (for local dev)

Required variables typically include:
- `BACK_PORT` - Backend server port
- Database connection strings
- JWT secrets
- Email service credentials

---

## 📖 Documentation

### Main Documentation
- **[API Documentation](./API/README.md)** - Backend API setup and development
- **[Frontend Documentation](./front/README.md)** - Frontend development guide
- **[Database Documentation](./mongo/README.md)** - MongoDB setup and configuration
- **[Theme System Guide](./front/README_THEME_SYSTEM.md)** - Complete theme system documentation

### Additional Guides
- `docs/CALENDAR_BACKEND_INTEGRATION.md` - Calendar API integration
- `docs/CALENDAR_CREATION_FEATURE.md` - Calendar creation workflow
- `docs/CALENDAR_RESPONSIVE_DESIGN.md` - Responsive design implementation
- `docs/TESTING_GUIDE.md` - Testing procedures

---

## 🛠️ Development

### Running in Development Mode

#### Frontend Development
```bash
cd front
npm install
npm run dev
```
Frontend will be available at `http://localhost:5173`

#### Backend Development
```bash
cd API
npm install
npm run dev
```
Backend will run on the port specified in `.env.dev`

See individual README files in `front/` and `API/` directories for detailed development instructions.

---

## 📦 Project Structure

```
.
├── front/                 # React frontend application
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/        # Page components
│   │   ├── store/        # Redux store and slices
│   │   ├── apiSevises/   # API service functions
│   │   └── utils/        # Utility functions
│   └── package.json
├── API/                   # Node.js backend
│   ├── src/backend/
│   │   ├── controllers/  # Route controllers
│   │   ├── models/       # Data models
│   │   ├── routers/      # Express routers
│   │   ├── middlewares/  # Custom middlewares
│   │   └── cron/         # Scheduled tasks
│   └── package.json
├── mongo/                 # Database setup
│   ├── createDB.js       # Database initialization
│   ├── createCollections.js  # Collection setup
│   └── seed.js           # Seed data (optional)
└── docker-compose.yml     # Production orchestration
```

---

## 🧪 Testing

For testing guidelines and procedures, see:
- `docs/TESTING_GUIDE.md`

---

## 🤝 Contributing

This is a private project. For contribution guidelines, please contact the project maintainers.

---

## 📝 License

This project is private and proprietary.

---

## 🆘 Support

For issues, questions, or support:
1. Check the documentation in the `docs/` directory
2. Review component-specific README files
3. Contact the development team

---

## 🎉 Acknowledgments

Built with ❤️ using modern web technologies.

---

<div align="center">

**Made with React, Node.js, and MongoDB**

[⬆ Back to Top](#-chronus---calendar--event-management-platform)

</div>
