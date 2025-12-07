# 🗄️ Chronus MongoDB Database

<div align="center">

![MongoDB](https://img.shields.io/badge/mongodb-7.0.0-green.svg)
![Docker](https://img.shields.io/badge/docker-ready-blue.svg)

**Database setup and initialization scripts for Chronus platform**

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Quick Start](#-quick-start)
- [Docker Setup](#-docker-setup)
- [Manual Setup](#-manual-setup)
- [Database Initialization](#-database-initialization)
- [Collections](#-collections)
- [Configuration](#-configuration)
- [Seeding Data](#-seeding-data)

---

## 🎯 Overview

This directory contains scripts and configuration for setting up the MongoDB database for the Chronus application. The database stores:

- **Users** - User accounts, profiles, and authentication data
- **Calendars** - User calendars and sharing permissions
- **Events** - Calendar events with details, guests, and reminders
- **Posts** - Forum questions and discussions
- **Comments** - Comments on posts and events
- **Notifications** - User notifications and alerts

---

## 🚀 Quick Start

### Using Docker (Recommended)

The easiest way to set up MongoDB is using Docker:

```bash
# From the root directory
npm run start:db_server
```


# Then create database and collections
```bash
npm run create:db_collections
```

This will:
1. Build and start the MongoDB container
2. Create the database
3. Initialize all required collections with schemas

---

## 🐳 Docker Setup

### First Time Setup

#### 1. Build the Docker Image

```bash
cd mongo
docker build -t chronus-db .
```

#### 2. Create and Run the Container

```bash
docker run -d --name chronus-db -p 27017:27017 -v mongo_data:/data/db chronus-db
```

This command:
- Creates a container named `chronus-db`
- Maps port `27017` (MongoDB default port)
- Creates a volume `mongo_data` for data persistence
- Runs in detached mode (`-d`)

#### 3. Initialize Database

```bash
# Install dependencies (if not already done)
npm install

# Create the database
node createDB.js

# Create collections with schemas
node createCollections.js
```

#### 4. (Optional) Seed with Sample Data

```bash
node seed.js
```

### Managing the Container

```bash
# Start the container
docker start chronus-db

# Stop the container
docker stop chronus-db

# View logs
docker logs chronus-db

# Remove the container (data persists in volume)
docker rm chronus-db

# Remove container and volume (⚠️ deletes all data)
docker rm -v chronus-db
```

### Accessing MongoDB

Once the container is running, you can connect to MongoDB:

```bash
# Using MongoDB shell (if installed locally)
mongosh mongodb://localhost:27017

# Or using Docker exec
docker exec -it chronus-db mongosh
```

---

## 💻 Manual Setup

If you prefer to run MongoDB locally without Docker:

### Prerequisites

- MongoDB installed locally (version 5.0+)
- Node.js >= 20.9.0

### Steps

1. **Start MongoDB service**
   ```bash
   # Windows (if installed as service)
   net start MongoDB
   
   # Linux/Mac
   sudo systemctl start mongod
   # or
   mongod
   ```

2. **Update configuration**
   - Edit `config.json` to match your MongoDB connection string
   - Default: `mongodb://localhost:27017`

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Initialize database**
   ```bash
   node createDB.js
   node createCollections.js
   ```

---

## 🗃️ Database Initialization

### Scripts Overview

#### `createDB.js`
- Connects to MongoDB
- Creates the database (if it doesn't exist)
- Verifies database is ready

#### `createCollections.js`
- Creates all required collections
- Sets up collection schemas and validators
- Creates indexes for performance
- Drops existing collections if they exist (⚠️ data loss)

#### `seed.js` (Optional)
- Populates database with sample data
- Useful for development and testing
- Can be run multiple times (may create duplicates)

### Running Initialization

```bash
# From the mongo directory
npm install
node createDB.js
node createCollections.js

# Optional: Add sample data
node seed.js
```

---

## 📊 Collections

The database includes the following collections:

### `users`
- User accounts and authentication
- Profile information
- Unique indexes on `email` and `login`

### `calendars`
- User calendars
- Sharing permissions
- Calendar metadata

### `events`
- Calendar events
- Event details (title, description, time, location)
- Guest lists
- Reminders and notifications

### `posts`
- Forum questions and posts
- Categories and tags
- User interactions (likes, views)

### `comments`
- Comments on posts and events
- Nested comment support
- User attribution

### `notifications`
- User notifications
- Event reminders
- System alerts

### Additional Collections
- May include other collections as needed by the application

---

## ⚙️ Configuration

### `config.json`

The database configuration is stored in `config.json`:

```json
{
  "url": "mongodb://localhost:27017",
  "dbName": "chronus"
}
```

**Configuration Options:**
- `url` - MongoDB connection string
- `dbName` - Database name

### Environment Variables

For production, consider using environment variables:

```javascript
const url = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const dbName = process.env.DB_NAME || 'chronus';
```

---

## 🌱 Seeding Data

The `seed.js` script can populate the database with sample data for development and testing.

### Running Seed Script

```bash
node seed.js
```

### What Gets Seeded

- Sample users (with hashed passwords)
- Example calendars
- Test events
- Sample posts and comments

> ⚠️ **Warning**: Running seed multiple times may create duplicate data. The script may include logic to prevent duplicates, but check the implementation.

### Customizing Seed Data

Edit `seed.js` to:
- Add more sample data
- Change data values
- Add relationships between entities

---

## 🔧 Troubleshooting

### Connection Issues

**Cannot connect to MongoDB:**
```bash
# Check if MongoDB is running
docker ps  # For Docker
# or
mongosh mongodb://localhost:27017  # For local MongoDB

# Check port is not blocked
netstat -ano | findstr :27017  # Windows
lsof -i :27017                 # Linux/Mac
```

**Authentication errors:**
- Verify connection string in `config.json`
- Check MongoDB credentials if using authentication
- Ensure MongoDB allows connections from your IP

### Collection Creation Issues

**Collections already exist:**
- The `createCollections.js` script drops existing collections
- Backup data before running if needed
- Check script output for errors

**Schema validation errors:**
- Review collection schemas in `createCollections.js`
- Ensure data matches schema requirements
- Check MongoDB logs for detailed error messages

### Docker Issues

**Container won't start:**
```bash
# Check Docker is running
docker ps

# Check container logs
docker logs chronus-db

# Remove and recreate container
docker rm chronus-db
docker run -d --name chronus-db -p 27017:27017 -v mongo_data:/data/db chronus-db
```

**Data persistence:**
- Data is stored in Docker volume `mongo_data`
- Volume persists even if container is removed
- To start fresh: `docker volume rm mongo_data`

---

## 📝 Scripts Reference

### Available Scripts

```bash
# Create database
node createDB.js

# Create collections
node createCollections.js

# Seed sample data
node seed.js
```

### Using from Root Directory

From the project root, you can use npm scripts:

```bash
# Start database server
npm run start:db_server

# Create database and collections
npm run create:db_collections
```

---

## 🔐 Security Considerations

### Production Setup

For production environments:

1. **Enable Authentication**
   - Set up MongoDB users and roles
   - Use connection string with credentials
   - Update `config.json` with authenticated connection

2. **Network Security**
   - Restrict MongoDB access to application servers
   - Use firewall rules
   - Consider MongoDB Atlas for managed hosting

3. **Data Backup**
   - Set up regular backups
   - Test restore procedures
   - Store backups securely

4. **Environment Variables**
   - Don't commit credentials to version control
   - Use environment variables for sensitive data
   - Rotate credentials regularly

---

## 📚 Additional Resources

- [MongoDB Documentation](https://www.mongodb.com/docs/)
- [MongoDB Node.js Driver](https://www.mongodb.com/docs/drivers/node/current/)
- [Docker MongoDB Guide](https://hub.docker.com/_/mongo)
- [MongoDB Best Practices](https://www.mongodb.com/docs/manual/administration/production-notes/)

---

## 🎯 Next Steps

After setting up the database:

1. ✅ Verify collections are created
2. ✅ Check indexes are in place
3. ✅ Test connection from backend API
4. ✅ Run seed script (optional, for development)
5. ✅ Start backend server and test endpoints

---

<div align="center">

**Database Setup for Chronus Platform**

[⬆ Back to Top](#️-chronus-mongodb-database)

</div>
