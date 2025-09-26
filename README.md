# Galvan AI - Authentication System with Role-Based Access Control

## Project Description
A complete full-stack authentication system implementing email OTP registration, JWT access/refresh tokens, and role-based access control.

**Tech Stack:**
- **Backend**: Flask, Flask-RESTX, Flask-JWT-Extended, SQLite, CORS
- **Frontend**: Next.js (App Router, TypeScript, Tailwind CSS)
- **Database**: SQLite

**Features:**
- ✅ User registration with email OTP verification
- ✅ Secure login with email/password
- ✅ JWT Access + Refresh tokens with auto-refresh
- ✅ Role-based access control (Super Admin, Users)
- ✅ Admin dashboard for user management (CRUD operations)
- ✅ Responsive, modern UI with dark theme
- ✅ Email service integration (console output for development)

## Quick Start

### Prerequisites
- Python 3.8+
- Node.js 18+
- npm or yarn

### Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies
pip install -r requirements.txt

# Initialize database and create super admin
python init_db.py

# Start the Flask server
python wsgi.py
```
**Backend will run on:** `http://localhost:5000`
**API Documentation:** `http://localhost:5000/docs`

### Frontend Setup
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```
**Frontend will run on:** `http://localhost:3000`

## Default Credentials

### Super Admin
- **Email:** `admin@galvan.ai`
- **Password:** `ChangeMe123!`

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user (requires OTP verification)
- `POST /auth/verify` - Verify OTP code
- `POST /auth/login` - Login with email/password
- `POST /auth/refresh` - Refresh access token

### Admin (Super Admin only)
- `GET /admin/users` - List all users
- `POST /admin/users` - Create new user
- `GET /admin/users/{id}` - Get user details
- `PUT /admin/users/{id}` - Update user
- `DELETE /admin/users/{id}` - Delete user

## User Flow

1. **Registration**: User fills registration form → OTP sent to email (printed to console in dev)
2. **Verification**: User enters OTP code → Account activated
3. **Login**: User logs in with email/password → JWT tokens issued
4. **Access**: Super Admin can access admin dashboard, regular users see user dashboard

## OTP System

In development mode, OTP codes are printed to the backend console instead of being sent via email. Look for output like:
```
[EMAIL -> user@example.com] Your OTP Code
Your OTP code is 123456. It expires in 10 minutes.
```

## Project Structure
```
├── backend/
│   ├── app/
│   │   ├── models/          # Database models
│   │   ├── resources/       # API endpoints
│   │   ├── services/        # Email service
│   │   └── utils/           # Security utilities
│   ├── instance/            # SQLite database
│   └── wsgi.py             # Flask application entry point
├── frontend/
│   ├── src/
│   │   ├── app/            # Next.js app router pages
│   │   └── lib/            # API client and auth utilities
│   └── public/             # Static assets
└── screenshots/            # Application screenshots
```

## Environment Variables

### Backend (.env)
```env
SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-secret
MAIL_SERVER=localhost
MAIL_PORT=1025
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_FROM=no-reply@example.com
SUPERADMIN_EMAIL=admin@galvan.ai
SUPERADMIN_PASSWORD=ChangeMe123!
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_BASE=http://localhost:5000
```

## Screenshots
See `screenshots/` directory for:
- Login page
- Registration page with OTP verification
- Admin dashboard
- User dashboard
- Responsive mobile views

## Development Notes

- **Email Service**: Configured for localhost development (OTP printed to console)
- **Token Refresh**: Automatic token refresh on 401 responses
- **CORS**: Enabled for all origins in development
- **Database**: SQLite with automatic migrations
- **Security**: Password hashing with bcrypt, JWT token management

## Production Deployment

For production deployment:
1. Set up proper email service (Gmail SMTP, SendGrid, etc.)
2. Use environment variables for all secrets
3. Configure CORS for specific domains
4. Use production WSGI server (Gunicorn, uWSGI)
5. Set up proper database (PostgreSQL, MySQL)
6. Enable HTTPS

## License
This project is created for educational purposes as part of the Galvan AI task submission.


