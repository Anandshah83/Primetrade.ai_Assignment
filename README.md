# TaskFlow — Scalable REST API with JWT Auth, RBAC & MongoDB

A production-ready backend API built with Node.js, Express, MongoDB (Mongoose), and a React.js frontend. Built as Backend Developer Intern assignment for Primetrade.ai.

---

##  Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Backend    | Node.js, Express.js                     |
| Database   | **MongoDB** (via Mongoose ODM)          |
| Auth       | JWT (Access + Refresh tokens)           |
| Validation | express-validator                       |
| Security   | bcryptjs, helmet, CORS, rate-limit      |
| API Docs   | Swagger / OpenAPI 3.0                   |
| Logging    | Winston                                 |
| Frontend   | React.js, React Router v6, Axios        |

---

##  Project Structure

```
taskflow/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js      ← MongoDB/Mongoose connection
│   │   │   └── swagger.js       ← OpenAPI spec config
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── taskController.js
│   │   │   └── userController.js
│   │   ├── middleware/
│   │   │   ├── auth.js          ← JWT verify + RBAC
│   │   │   ├── errorHandler.js  ← Global error + Mongoose errors
│   │   │   └── validators.js    ← express-validator rules
│   │   ├── models/
│   │   │   ├── User.js          ← Mongoose User schema
│   │   │   └── Task.js          ← Mongoose Task schema
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── tasks.js
│   │   │   └── users.js
│   │   ├── utils/
│   │   │   ├── jwt.js
│   │   │   ├── logger.js
│   │   │   └── response.js
│   │   ├── app.js               ← Express app
│   │   └── server.js            ← Entry point + MongoDB connect + seed
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── context/AuthContext.js
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Tasks.js         ← Full CRUD UI
│   │   │   └── AdminUsers.js    ← Admin panel
│   │   ├── components/Layout.js
│   │   ├── api.js               ← Axios + interceptors
│   │   └── App.js               ← Protected routes
│   └── package.json
│
├── docs/SCALABILITY.md
└── README.md
```

---

## Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local **or** free MongoDB Atlas account)
- npm

---

### Option A — Local MongoDB

Make sure MongoDB is running:
```bash
# macOS (Homebrew)
brew services start mongodb-community

# Ubuntu/Linux
sudo systemctl start mongod

# Windows — start from Services or run:
mongod
```

---

### Option B — MongoDB Atlas (Free Cloud, No Install)

1. Go to [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas) → Create free account
2. Create a free cluster → Connect → Get connection string
3. Replace `MONGO_URI` in `.env` with your Atlas URI:
```
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/taskflow_db?retryWrites=true&w=majority
```

---

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy env file
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/taskflow_db
JWT_SECRET=replace_with_any_long_random_string_32chars
JWT_REFRESH_SECRET=another_different_long_random_string
FRONTEND_URL=http://localhost:3000
```

```bash
# Start development server (auto-restarts on change)
npm run dev
```

Backend: **http://localhost:5000**  
Swagger Docs: **http://localhost:5000/api/docs**  
Health Check: **http://localhost:5000/health**

> On first start, a default **admin user is auto-seeded**:  
> Email: `admin@taskflow.io` | Password: `Admin@1234`

---

### 2. Frontend Setup

```bash
cd frontend

npm install
npm start
```

 Frontend: **http://localhost:3000**

---

##  API Endpoints

### Auth (`/api/v1/auth`)

| Method | Endpoint   |   Description           |
|--------|------------|-------------------------|
| POST   | /register  |     Register new user     |
| POST   | /login     |   Login → get JWT       |
| POST   | /refresh   |    Refresh access token  |
| GET    | /me        |   Get current user      |

### Tasks (`/api/v1/tasks`)

| Method | Endpoint   | Auth          | Description            |
|--------|------------|---------------|------------------------|
| GET    | /          | any          | List tasks (paginated) |
| GET    | /stats     | any          | Task stats by status   |
| GET    | /:id       | any          | Get one task           |
| POST   | /          | any          | Create task            |
| PATCH  | /:id       | owner/admin  | Update task            |
| DELETE | /:id       | owner/admin  | Delete task            |

### Users (`/api/v1/users`)

| Method | Endpoint     | Role       | Description          |
|--------|---------------|------|------------|----------------------|
| GET    | /           | admin      | List all users       |
| GET    | /:id        | self/admin | Get user             |
| PATCH  | /:id        | self/admin | Update profile       |
| PATCH  | /:id/role   | admin      | Change role          |
| DELETE | /:id        | admin      | Deactivate user      |

---

## MongoDB Data Models

### User
```js
{
  name: String,         // 2–50 chars
  email: String,        // unique, lowercase
  password: String,     // bcrypt hashed (never returned)
  role: String,         // 'user' | 'admin'
  isActive: Boolean,    // soft delete flag
  createdAt: Date,
  updatedAt: Date
}
```

### Task
```js
{
  title: String,        // 3–100 chars
  description: String,  // max 500 chars
  status: String,       // 'pending' | 'in_progress' | 'completed'
  priority: String,     // 'low' | 'medium' | 'high'
  dueDate: Date,
  user: ObjectId,       // ref: 'User'
  createdAt: Date,
  updatedAt: Date
}
```

---

## Security

- Password hashing — bcryptjs with 12 salt rounds
- JWT access tokens (7d) + refresh tokens (30d)
- Role-based access — enforced in middleware
- Input validation + sanitization — express-validator
- Rate limiting — 100/15min global, 20/15min auth
- Helmet.js — HTTP security headers
- CORS — locked to frontend origin

---

##  Scalability

See [docs/SCALABILITY.md](docs/SCALABILITY.md) for Redis caching, microservices, Docker, and load balancing strategy.
