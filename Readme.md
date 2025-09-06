# Job Portal API

A RESTful API for a job portal application built with Express.js, MongoDB, and Redis.


## Prerequisites

- Node.js (v14 or higher)
- MongoDB

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd job-portal-api
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file and configure your environment variables (see .env example above)

4. Create upload directories:
```bash
mkdir -p uploads/resumes uploads/profile_pictures uploads/company_logos
```

5. Start MongoDB services

6. Run the application:
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication
- `POST /api/users/register` - Register a new user
- `GET /api/users/verify-email` - Verify email address
- `POST /api/users/login` - Login
- `POST /api/users/logout` - Logout
- `GET /api/users/me` - Get current user info

### Jobs
- `GET /api/jobs` - Get all published jobs (public)
- `GET /api/jobs/my-jobs` - Get employer's jobs
- `GET /api/jobs/:id` - Get single job
- `POST /api/jobs` - Create new job (employer only)
- `PUT /api/jobs/:id` - Update job (owner only)
- `DELETE /api/jobs/:id` - Delete job (owner only)

### Applications
- `GET /api/applications/my-applications` - Get user's applications (seeker)
- `GET /api/applications/received` - Get applications for employer's jobs
- `GET /api/applications/:id` - Get single application
- `POST /api/applications` - Apply to a job (seeker only)
- `PATCH /api/applications/:id/status` - Update application status (employer)
- `DELETE /api/applications/:id` - Delete application (owner only)

### Profiles
- `GET /api/profiles/jobseeker` - Get job seeker profile
- `POST /api/profiles/jobseeker` - Create job seeker profile
- `PUT /api/profiles/jobseeker` - Update job seeker profile
- `GET /api/profiles/employer` - Get employer profile
- `POST /api/profiles/employer` - Create employer profile
- `PUT /api/profiles/employer` - Update employer profile

