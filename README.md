# TravelNest Backend API

<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

A comprehensive NestJS backend for TravelNest - a travel booking platform built with modern technologies.

## 🚀 Tech Stack

- **Framework**: NestJS (Node.js)
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT with HttpOnly Cookies
- **Email**: Nodemailer with SMTP support
- **Validation**: class-validator & class-transformer
- **Environment**: dotenv configuration

## ✨ Features

### 🔐 Authentication System
- User registration with email verification
- Secure login with JWT tokens stored in HttpOnly cookies
- **Google OAuth2 Integration**: Login with Google account
- Email verification flow with expirable tokens
- Password hashing with bcrypt
- Role-based access control (Traveler, Host, Admin)
- **OAuth Account Merging**: Auto-merge Google accounts with existing emails

### 👤 User Management
- **Base User Model**: email, username, fullname, avatar, phone, role
- **Traveler Profile**: points, rank, booking history, travel preferences
- **Host Profile**: company info, properties, ratings, business license, bank details
- **Admin Profile**: permissions, department, access logs
- Unique username generation with conflict resolution
- Comprehensive profile update endpoints

### 🛡️ Security & Middleware
- **CORS**: Cross-origin request handling
- **Request Logging**: Detailed HTTP request/response logging
- **Global Exception Handling**: Consistent error response format
- **Response Transformation**: Standardized API response format
- **Input Validation**: DTO validation with whitelist/transform
- **Role-based Guards**: Protect endpoints by user roles

### 📧 Email System
- **SMTP Integration**: Gmail, Outlook, Yahoo, custom SMTP support
- **Professional Templates**: HTML email templates with TravelNest branding
- **Development Mode**: Console logging for local development
- **Error Handling**: Fallback to console if email sending fails

## 📁 Project Structure

```
src/
├── auth/                    # Authentication module
│   ├── guards/             # JWT and role-based guards
│   ├── strategies/         # Passport strategies (Google OAuth)
│   ├── decorators/         # Custom decorators (@Roles)
│   ├── dto/               # Data transfer objects
│   ├── auth.controller.ts  # Auth endpoints
│   ├── auth.service.ts     # Auth business logic
│   └── profile.controller.ts # Profile management
├── schemas/               # MongoDB schemas
│   ├── user.schema.ts     # Base user model with OAuth fields
│   ├── traveler.schema.ts # Traveler discriminator
│   ├── host.schema.ts     # Host discriminator
│   └── admin.schema.ts    # Admin discriminator
├── common/                # Shared utilities
│   ├── middleware/        # Custom middleware
│   ├── filters/          # Exception filters
│   └── interceptors/     # Response interceptors
├── mailer/               # Email service
└── main.ts               # Application bootstrap
```

## 🎯 API Endpoints

### Authentication
```http
POST   /auth/register     # Register new user
GET    /auth/verify       # Verify email token
POST   /auth/login        # Login user
GET    /auth/google       # Start Google OAuth flow  
GET    /auth/google/callback # Google OAuth callback
GET    /auth/debug/users  # Debug endpoint (dev only)
```

### Profile Management
```http
GET    /profile/me        # Get current user profile
PUT    /profile/traveler  # Update traveler profile (@Roles('traveler'))
PUT    /profile/host      # Update host profile (@Roles('host'))
PUT    /profile/admin     # Update admin profile (@Roles('admin'))
```

### Root
```http
GET    /                  # Health check
```

## 🔧 Installation & Setup

### 1. Clone & Install
```bash
git clone <repository-url>
cd travelnest-be
npm install
```

### 2. Environment Configuration
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your configuration
nano .env
```

### 3. Required Environment Variables
```env
# Database
MONGO_URI=mongodb://localhost:27017/travelnest

# Security
JWT_SECRET=your_super_secret_jwt_key_here

# Server
PORT=9091
BACKEND_URL=http://localhost:9091
FRONTEND_URL=http://localhost:3000

# Email Configuration (Gmail example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_SECURE=false
EMAIL_FROM=no-reply@travelnest.com

# Google OAuth2 Configuration
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_CALLBACK_URL=http://localhost:9091/auth/google/callback
```

### 4. Start Development Server
```bash
npm run start:dev
```

Server will start on `http://localhost:9091` 🚀

## 📧 Email Setup Guide

### Gmail Configuration (Recommended for Testing)
1. **Enable 2-Factor Authentication** in your Google account
2. **Generate App Password**:
   - Go to Google Account Settings → Security → 2-Step Verification
   - Click "App passwords" → Select "Mail" → "Other" → Name: "TravelNest"
   - Copy the 16-character password
3. **Update .env**:
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-16-char-app-password
   SMTP_SECURE=false
   EMAIL_FROM=no-reply@travelnest.com
   ```

### Development Mode
If SMTP is not configured, verification links will be printed to console:
```
📧 SMTP not configured - verification links will be logged to console
🔗 EMAIL VERIFICATION LINK:
📧 To: user@example.com
🔗 Link: http://localhost:9091/auth/verify?token=...
```

## 🔐 Google OAuth2 Setup Guide

### 1. Create Google Cloud Console Project
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing one
3. Enable **Google+ API** in the Library

### 2. Setup OAuth Consent Screen
1. Navigate to **APIs & Services** → **OAuth consent screen**
2. Choose **External** → **Create**
3. Fill required information:
   - **App name**: TravelNest
   - **User support email**: your email
   - **Developer contact**: your email

### 3. Create OAuth2 Credentials
1. Go to **APIs & Services** → **Credentials**
2. Click **+ CREATE CREDENTIALS** → **OAuth client ID**
3. **Application type**: Web application
4. **Name**: TravelNest Backend
5. **Authorized redirect URIs**: 
   ```
   http://localhost:9091/auth/google/callback
   ```
6. Copy **Client ID** and **Client Secret** to your `.env` file

### 4. Update Environment Variables
```env
GOOGLE_CLIENT_ID=your_actual_google_client_id
GOOGLE_CLIENT_SECRET=your_actual_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:9091/auth/google/callback
```

### 5. Test OAuth Flow
1. **Start OAuth**: Navigate to `http://localhost:9091/auth/google` in browser
2. **Google Login**: Complete Google authentication
3. **Callback**: Redirected to `/auth/google/callback` → JWT cookie set
4. **Success**: Redirected to frontend with success status

## 🧪 Testing with Postman

Import the Postman collection: `postman/TravelNest-Auth.postman_collection.json`

### Test Flow:

#### Traditional Auth Flow:
1. **Register**: POST `/auth/register` with user data
2. **Verify**: Copy token from email/console → GET `/auth/verify?token=...`
3. **Login**: POST `/auth/login` → Returns user data + sets HttpOnly cookie
4. **Profile**: GET `/profile/me` → Uses cookie authentication
5. **Update**: PUT `/profile/traveler|host|admin` → Role-based access

#### Google OAuth Flow:
1. **OAuth Start**: GET `/auth/google` → Redirects to Google login
2. **Google Login**: User authenticates with Google
3. **OAuth Callback**: Google redirects to `/auth/google/callback` → JWT cookie set
4. **Test Profile**: GET `/profile/me` → Should return Google user data
5. **Profile Update**: PUT `/profile/traveler` → Update OAuth user profile

## 🏗️ Database Models

### User (Base Model)
```typescript
{
  email: string (unique)
  username: string (unique)
  passwordHash: string // Optional for OAuth users
  fullname?: string
  avatar?: string
  phone?: string
  role: 'traveler' | 'host' | 'admin' | 'user'
  isActive: boolean
  isVerified: boolean
  // OAuth fields
  googleId?: string
  provider?: string // 'local', 'google', etc.
  // Verification fields
  verifyToken?: string
  verifyTokenExpires?: Date
  // Audit fields
  createdBy?: ObjectId
  updatedBy?: ObjectId
  isDeleted?: boolean
  createdAt: Date
  updatedAt: Date
}
```

### Traveler (Extends User)
```typescript
{
  point: number
  rank: string
  historyBooking: ObjectId[]
  preferences: {
    budget?: number
    preferredDestinations?: string[]
    travelStyle?: string
    accommodationType?: string
  }
}
```

### Host (Extends User)
```typescript
{
  companyName?: string
  propertyIds: ObjectId[]
  ratingAverage: number
  totalReviews: number
  businessLicense?: string
  bankInfo?: {
    accountNumber: string
    bankName: string
    accountHolder: string
  }
  isVerifiedHost: boolean
}
```

### Admin (Extends User)
```typescript
{
  permissions: string[]
  lastLogin?: Date
  department?: string
  level: string
  accessLog?: {
    loginCount: number
    lastLoginIp: string
    failedAttempts: number
  }
}
```

## 🔐 Security Features

- **JWT Authentication**: Secure token-based auth
- **HttpOnly Cookies**: XSS protection
- **Password Hashing**: bcrypt with salt rounds
- **Input Validation**: DTO validation and sanitization
- **Role-based Access**: Method-level role guards
- **Request Logging**: Monitor all API calls
- **Error Handling**: Secure error responses
- **CORS Configuration**: Controlled cross-origin access

## 📝 Response Format

All API responses follow this consistent format:
```json
{
  "data": {
    // Actual response data
  },
  "success": true,
  "timestamp": "12-11-2025 23:30:15"
}
```

Error responses:
```json
{
  "statusCode": 400,
  "timestamp": "12-11-2025 23:30:15",
  "path": "/api/endpoint",
  "method": "POST",
  "message": "Error description"
}
```

## 🚀 Production Deployment

1. **Environment Setup**:
   - Set `NODE_ENV=production`
   - Use strong `JWT_SECRET`
   - Configure production database
   - Setup professional email service (SendGrid, AWS SES)

2. **Security Checklist**:
   - Enable HTTPS (`SMTP_SECURE=true`)
   - Set secure cookie options
   - Configure proper CORS origins
   - Remove debug endpoints
   - Monitor logs and errors

## 🌐 Frontend Integration

### React/Next.js Integration Examples

#### Google OAuth Button
```jsx
// Login with Google button
<button 
  onClick={() => window.location.href = 'http://localhost:9091/auth/google'}
  className="google-oauth-btn"
>
  <img src="/google-icon.png" alt="Google" />
  Login with Google
</button>
```

#### Handle OAuth Success/Error
```jsx
// pages/auth/success.js - OAuth success page
import { useRouter } from 'next/router';
import { useEffect } from 'react';

export default function AuthSuccess() {
  const router = useRouter();
  const { provider } = router.query;

  useEffect(() => {
    if (provider === 'google') {
      // OAuth successful, redirect to dashboard
      router.push('/dashboard');
    }
  }, [provider]);

  return <div>Login successful! Redirecting...</div>;
}
```

#### Check Authentication Status
```jsx
// utils/auth.js - Check if user is logged in
export async function getCurrentUser() {
  try {
    const response = await fetch('http://localhost:9091/profile/me', {
      credentials: 'include', // Include HttpOnly cookies
    });
    
    if (response.ok) {
      return await response.json();
    }
    return null;
  } catch (error) {
    console.error('Auth check failed:', error);
    return null;
  }
}
```

## 🛠️ Development Commands

```bash
# Development
npm run start:dev          # Start with file watching
npm run start:debug        # Start with debug mode

# Production
npm run build              # Build for production
npm run start:prod         # Start production server

# Code Quality
npm run lint               # Run ESLint
npm run format             # Format code with Prettier

# Testing
npm run test               # Run unit tests
npm run test:e2e           # Run end-to-end tests
npm run test:cov           # Run tests with coverage
```

## 📚 Next Steps & Roadmap

- [ ] **Password Reset Flow**: Forgot password with email reset
- [ ] **Refresh Tokens**: Implement token refresh mechanism
- [ ] **Rate Limiting**: Add request rate limiting middleware
- [ ] **API Documentation**: Generate OpenAPI/Swagger docs
- [ ] **Unit Tests**: Comprehensive test coverage
- [ ] **Booking System**: Property and booking management
- [ ] **Payment Integration**: Stripe/PayPal integration
- [ ] **File Upload**: Image upload for avatars/properties
- [ ] **Real-time Features**: WebSocket for notifications
- [ ] **Caching**: Redis for session and data caching

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  <strong>🌟 TravelNest - Making travel booking seamless and secure 🌟</strong>
</p>
