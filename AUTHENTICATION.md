# Authentication & Authorization Features

## JWT with Refresh Token Rotation

### Features
- **Access Tokens**: Short-lived (15 minutes default) for API requests
- **Refresh Tokens**: Long-lived (30 days) stored in database
- **Token Rotation**: On refresh, old token is revoked and new one is issued
- **Security**: Refresh tokens are cryptographically random, stored securely

### Endpoints
- `POST /auth/refresh` - Refresh access token using refresh token
- `POST /auth/logout` - Revoke refresh token and deactivate sessions

### Usage
```typescript
// Login response includes both tokens
{
  accessToken: "eyJhbGc...",
  refreshToken: "a1b2c3d4...",
  user: { ... }
}

// Refresh tokens
POST /auth/refresh
{ "refreshToken": "a1b2c3d4..." }
```

## OAuth2 Integration

### Supported Providers
- **Google OAuth2**
- **GitHub OAuth2**

### Endpoints
- `GET /auth/google` - Initiate Google OAuth flow
- `GET /auth/google/callback` - Google OAuth callback
- `GET /auth/github` - Initiate GitHub OAuth flow
- `GET /auth/github/callback` - GitHub OAuth callback

### Environment Variables
```env
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3001/auth/google/callback

GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
GITHUB_CALLBACK_URL=http://localhost:3001/auth/github/callback
```

### User Account Linking
- If user exists by email, OAuth account is linked
- If user exists by OAuth ID, existing account is used
- New users are created automatically

## Rate Limiting

### Configuration
- **Default**: 10 requests per minute per user/IP
- **Storage**: In-memory storage
- **Tracking**: Uses user ID if authenticated, otherwise IP address

### Custom Throttler Guard
- Tracks by user ID when authenticated
- Falls back to IP address for anonymous users
- Applied globally via `APP_GUARD`

## Session Management

### Features
- **Session Tracking**: IP address, user agent, last activity
- **Multiple Sessions**: Users can have multiple active sessions
- **Session Deactivation**: Logout deactivates all user sessions
- **Automatic Cleanup**: Cron jobs clean up expired/inactive sessions

### Endpoints
- `GET /auth/sessions` - Get all active sessions for current user

### Automatic Cleanup
- **Expired Sessions**: Cleaned up daily at 2 AM
- **Inactive Sessions**: Cleaned up weekly (30+ days inactive)
- **Expired Tokens**: Cleaned up hourly

### Session Entity Fields
- `userId` - User who owns the session
- `ipAddress` - IP address of the session
- `userAgent` - Browser/client user agent
- `isActive` - Whether session is active
- `expiresAt` - Session expiration time
- `lastActivityAt` - Last activity timestamp

## Security Features

1. **Token Rotation**: Prevents token reuse attacks
2. **Session Tracking**: Monitor and manage user sessions
3. **Rate Limiting**: Prevent brute force and DDoS attacks
4. **OAuth Integration**: Secure third-party authentication
5. **Automatic Cleanup**: Prevents database bloat

## Database Schema

### RefreshToken Entity
- `token` - Unique refresh token string
- `userId` - Owner user ID
- `isRevoked` - Whether token is revoked
- `replacedByToken` - Token that replaced this one (rotation)
- `expiresAt` - Expiration timestamp

### Session Entity
- `userId` - Owner user ID
- `ipAddress` - Session IP address
- `userAgent` - Browser user agent
- `isActive` - Active status
- `expiresAt` - Expiration timestamp
- `lastActivityAt` - Last activity timestamp

## Dependencies Added

- `passport-google-oauth20` - Google OAuth2 strategy
- `passport-github2` - GitHub OAuth2 strategy
- `@nestjs/throttler` - Rate limiting (in-memory)
- `@nestjs/schedule` - Cron jobs for cleanup

