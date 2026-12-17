# HostelEase – React + Express + MongoDB

HostelEase is a role-based hostel management SPA. This version uses React/Vite, React Router, Context API, Redux Toolkit, an Express REST API, JWT authentication, and MongoDB through Mongoose.

## Requirements
- Node.js 18+
- MongoDB Atlas cluster (or a local MongoDB instance)

## Setup

### 1. Configure MongoDB and the backend
```bash
cd server
npm install
```
Copy `server/.env.example` to `server/.env` and set:
- `MONGODB_URI`: your MongoDB connection string
- `JWT_SECRET`: a random secret with at least 32 characters
- `CLIENT_ORIGIN`: frontend origin, usually `http://localhost:5173`

Seed demo staff/student accounts (optional):
```bash
npm run seed:demo
```
Demo credentials:
- Warden: `warden@hostelease.local` / `Warden123!`
- Student: `student@hostelease.local` / `Student123!`
- Accountant: `accountant@hostelease.local` / `Accountant123!`
- Maintenance: `maintenance@hostelease.local` / `Maintain123!`

Start the API:
```bash
npm run dev
```
The API starts on `http://localhost:5000` after MongoDB connects.

### 2. Start the React frontend
In a second terminal, from the project root:
```bash
npm install
```
Copy `.env.example` to `.env` if needed. Set `VITE_API_URL=http://localhost:5000/api`.
Then run:
```bash
npm run dev
```
Open `http://localhost:5173`.

## Authentication and roles
- Login and student registration use the Express API; passwords are hashed with bcrypt.
- The backend issues an 8-hour JWT.
- Public registration always creates a `student` account. Staff roles cannot be self-selected in the public form.
- Staff demo accounts are provisioned by the seed script. Change the demo passwords before using any shared or deployed environment.
- Role checks are enforced by backend middleware, not only by hiding frontend navigation.

## REST API
All protected endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---| 
| GET | `/api/health` | API health |
| POST | `/api/auth/register` | Register a student |
| POST | `/api/auth/login` | Login |
| GET | `/api/resources/:type?page=1&limit=20` | List a resource with pagination |
| POST | `/api/resources/:type` | Create a resource |
| PATCH | `/api/resources/:type/:id` | Update a resource |
| DELETE | `/api/resources/:type/:id` | Delete a resource |

Supported resource types: `students`, `rooms`, `complaints`, `maintenance`, `leave`, `feedback`, `attendance`, `notices`.

## Development checks
```bash
npm run test:run
npm run build
```

## Important project status
Login/registration, JWT authentication, MongoDB persistence, and API-backed loading/creation for student records, maintenance requests and notices are wired in this version; room records load from MongoDB. The generic CRUD API supports the listed resource types with role checks and pagination, but not every existing page/form has been migrated from its prototype/local state to the API yet. Leave applications, attendance, several FeatureHub tools and some room edits still use browser-local prototype state. Existing LocalStorage demo records are not automatically migrated into MongoDB. Mess menu content remains sample content. Run the checks above and test with your own Atlas connection before deployment. Vercel/Netlify hosting still requires a separately deployed Express API and configured environment variables.
