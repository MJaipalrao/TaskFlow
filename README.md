# TaskFlow — Full-Stack Task Management Application

TaskFlow is a modern, secure, and responsive task management application built using the MERN stack. It allows users to organize, prioritize, track, and manage their daily tasks through a personalized dashboard.

## Features

- User registration, login and logout
- JWT-based authentication
- Secure password hashing using bcrypt
- User-specific task management
- Create, view, update and delete tasks
- Task priority management
- Due dates and overdue detection
- Search, filtering and sorting
- Dashboard statistics and completion progress
- Light and dark themes
- Responsive desktop and mobile interface
- Authentication rate limiting
- Persistent login sessions
- Input validation and error handling

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Security | Authentication middleware, rate limiting, user-based authorization |
| Version Control | Git, GitHub |

## System Architecture

React Frontend → Express REST API → Mongoose → MongoDB

The frontend communicates with the backend through REST APIs. JWT bearer tokens authenticate protected requests, and the backend restricts task access to the authenticated owner.

## Project Structure

```text
TaskFlow/
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
└── README.md
```

## Prerequisites

- Node.js and npm
- MongoDB instance
- Git

## Installation and Setup

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory using `.env.example` as a reference.

Configure the JWT secret and token expiration settings.

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=replace-with-at-least-32-random-bytes
JWT_EXPIRES_IN=1h
```

Generate a secure JWT secret using:

```bash
openssl rand -hex 32
```

Start the backend:

```bash
npm start
```

The backend runs at http://localhost:5001.

### Frontend Setup

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/me | Retrieve authenticated user |

### Task Management

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/tasks | Retrieve user-specific tasks |
| POST | /api/tasks | Create a task |
| PUT | /api/tasks/:id | Update a task |
| DELETE | /api/tasks/:id | Delete a task |

Protected endpoints require an Authorization header containing a valid JWT bearer token.

## Security Features

- Passwords are hashed using bcrypt.
- JWT tokens have a configurable expiration period.
- Task ownership is enforced on the backend.
- Unauthorized users cannot access protected task endpoints.
- Users cannot access or modify another user's tasks.
- Authentication endpoints have rate limits.
- Environment secrets are excluded from version control.

## Testing

The following checks were completed during development:

- User registration and login
- Duplicate registration rejection
- Invalid password rejection
- Invalid and expired JWT rejection
- Unauthorized API access prevention
- Two-user task isolation
- Task ownership manipulation prevention
- Task CRUD operations
- Search, filtering and sorting
- Due-date management
- Session persistence and logout
- Desktop and mobile responsiveness
- Light and dark themes
- Frontend production build

To build the frontend:

```bash
cd frontend
npm run build
```

## Known Limitations and Future Improvements

- Four dependency vulnerabilities were reported by npm audit. Compatible automatic fixes did not resolve them, and breaking dependency upgrades require further testing.
- JWT tokens are stored in localStorage, which carries potential XSS-related exposure risks.
- Full live rate-limit boundary testing remains pending.
- Legacy tasks created before authentication remain preserved but are not assigned to individual users.
- Production deployment requires dependency remediation and additional security hardening.

Future improvements may include HttpOnly cookie-based authentication, task reminders, team collaboration and automated integration testing.

## AI Development Experience — Code0

Throughout the development of TaskFlow, I used the Code0 VS Code Extension as an AI-assisted development tool for planning, implementation, debugging and testing.

I reviewed implementation plans before approving changes and independently verified application behavior through browser testing, terminal commands and API testing.

### 1. Task Management and Backend API Development

**Code0 assistance:** Assisted in developing REST APIs, MongoDB models and task CRUD functionality.

**Independent verification:** Tested task creation, retrieval, updating and deletion through the application.

**Outcome:** Functional task management with persistent MongoDB storage.

### 2. Dashboard and User Interface Development

**Code0 assistance:** Assisted in developing the responsive dashboard, sidebar navigation, task filters, search, sorting and theme switching.

**Independent verification:** Manually tested dashboard navigation, filters, task statistics, mobile responsiveness and light/dark themes.

**Outcome:** A responsive and user-friendly task management interface.

### 3. Authentication and Authorization

**Code0 assistance:** Assisted in implementing JWT authentication, bcrypt password hashing, protected API routes and user-specific task ownership.

**Independent verification:** Tested registration, login, logout, session persistence and task isolation using two separate user accounts.

**Outcome:** Authenticated users can manage their own tasks without accessing another user's data.

### 4. Authentication Rate-Limit Debugging

**Code0 assistance:** Helped identify unnecessary authentication requests and separate login/registration rate limits from session-validation limits.

**Independent verification:** Restarted the backend and tested login, registration, session persistence, logout and task functionality.

**Outcome:** Reduced redundant authentication requests while retaining brute-force protection. Full live rate-limit boundary testing remains pending.

### 5. Testing and Build Verification

**Code0 assistance:** Assisted with API testing, error identification and frontend production build verification.

**Independent verification:** Checked terminal responses, tested major application workflows and reviewed build results.

**Outcome:** Successful frontend production build and functional frontend-backend integration.

### Key Learning

Using Code0 helped accelerate development and debugging. I learned the importance of reviewing AI-generated implementation plans, validating application behavior independently, protecting sensitive credentials and maintaining structured project architecture.

Code0 was used as a development assistant rather than a replacement for independent testing and understanding.

## Author

**M. Jaipal Rao**

Computer Science and Engineering

Developed as a full-stack software development assignment.

## Application Screenshots

### Login Page
![Login Page](screenshots/login.png)

### Registration Page
![Registration Page](screenshots/register.png)

### Dashboard and Task Filters
![Dashboard and Filters](screenshots/dashboard-filters.png)

### Dark Mode
![Dark Mode](screenshots/dark-mode.png)

### Mobile Responsive View
![Mobile View](screenshots/mobile.png)