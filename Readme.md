# Job Portal API

A RESTful API for a job portal application built with Express.js, MongoDB, and Redis.

## Features

- **User Management**: Registration, email verification, login, password reset
- **Role-based Access**: Job seekers and employers with different permissions
- **Job Management**: CRUD operations for job postings
- **Applications**: Apply to jobs, manage applications
- **File Uploads**: Resume and profile picture uploads
- **Email Notifications**: Async email sending with Bull queues
- **Pagination**: Efficient data pagination with caching
- **Security**: JWT authentication, rate limiting, input validation

## Prerequisites

- Node.js (v14 or higher)
- MongoDB
- Redis (optional, for queues and caching)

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

5. Start MongoDB and Redis services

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
- `POST /api/users/password-reset` - Request password reset
- `POST /api/users/password-reset/confirm` - Confirm password reset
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

## File Uploads

The API supports file uploads for:
- Resumes (job seekers and applications)
- Profile pictures (job seekers)
- Company logos (employers)

Files are stored in the `uploads/` directory with organized subdirectories.

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting
- CORS protection
- Security headers with Helmet
- File upload restrictions

## Background Jobs

Email sending is handled asynchronously using Bull queues with Redis:
- Email verification
- Password reset notifications

## Development

To run in development mode with auto-reload:
```bash
npm run dev
```

## Testing

```bash
npm test
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Submit a pull request

## License

This project is licensed under the MIT License.