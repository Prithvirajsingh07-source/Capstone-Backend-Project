# Job Portal & Recruitment Management System (MERN Stack)

A full-stack Job Portal & Recruitment Management System built with MongoDB, Express.js, React.js, and Node.js.

## Features
- Role-based Authentication (Job Seeker & Recruiter) using JWT and bcrypt
- Job Posting, Editing, Closing, and Deletion for Recruiters
- Advanced Job Search & Filtering (Keyword, Location, Job Type, Experience Level, Salary)
- Resume Upload (PDF/DOC/DOCX) via Multer & Application Submission
- Real-time Application Status Tracking (Applied, Under Review, Shortlisted, Interview Scheduled, Rejected, Hired)
- Recruiter Dashboard with Candidate Pipeline Management & Analytics
- Saved Jobs / Bookmarks & Candidate Profile Management

## Project Structure
- `backend/` - Node.js, Express.js, MongoDB (Mongoose), JWT Auth, Multer File Upload
- `frontend/` - React.js (Vite), React Router, Axios, Responsive Modern CSS

## Setup Instructions

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Update MONGO_URI and JWT_SECRET in .env
npm run seed   # Optional: populates sample recruiter, seeker, and jobs
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Deploy to Render

The root `render.yaml` defines one Node web service that builds the Vite frontend and serves it
alongside the API. In Render, create a Blueprint from this GitHub repository and provide the
`MONGO_URI` value when prompted. Render generates `JWT_SECRET` automatically.

Resume uploads are stored on the service filesystem. Use persistent or external file storage if
uploaded files need to survive service restarts or redeployments.

## Deploy the frontend to Vercel

Import the GitHub repository into Vercel and set the project root directory to `frontend`.
Vercel will build the Vite app and serve the `dist` output. `frontend/vercel.json` forwards API
and upload requests to the existing Render service and serves the React app for client-side routes.
The Render service must have a valid `MONGO_URI` configured for API features to work.
