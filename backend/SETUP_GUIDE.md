# Quick Setup Guide

## Prerequisites

1. **Node.js** (v18+)
2. **GitHub OAuth App** (for authentication)
3. **OpenAI API Key** (for AI-powered reviews)

## Setup Steps

### 1. Environment Configuration

```bash
cd backend
cp .env.example .env
```

Edit `.env` file:
```env
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
JWT_SECRET=your-super-secret-jwt-key-here
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
OPENAI_API_KEY=your-openai-api-key-here
OPENAI_MODEL=gpt-4
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start Development Server

```bash
npm run dev
```

Server will start on `http://localhost:3001`

### 4. Verify Setup

Test the health endpoint:
```bash
curl http://localhost:3001/health
```

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "version": "1.0.0"
}
```

## GitHub OAuth Setup

1. Go to GitHub Settings → Developer settings → OAuth Apps
2. Create new OAuth App
3. Set callback URL: `http://localhost:3001/api/auth/github/callback`
4. Copy Client ID and Client Secret to `.env`

## API Testing

### Authentication Flow

1. Redirect user to GitHub OAuth:
   ```
   GET https://github.com/login/oauth/authorize?client_id=YOUR_CLIENT_ID&scope=repo,user:email
   ```

2. Handle callback and get token:
   ```javascript
   POST /api/auth/github/callback
   Body: { "code": "github-auth-code" }
   ```

### Example API Calls

```javascript
// Get user repositories
GET /api/github/repositories
Authorization: Bearer <jwt-token>

// Review a file
POST /api/review/file
Authorization: Bearer <jwt-token>
Body: {
  "codeContent": "function hello() { return 'world'; }",
  "filePath": "src/hello.js",
  "language": "javascript"
}

// Create review session
POST /api/session
Authorization: Bearer <jwt-token>
Body: {
  "repoOwner": "facebook",
  "repoName": "react",
  "title": "React Core Review",
  "description": "Reviewing React components"
}
```

## Real-time Features

Connect via Socket.io:
```javascript
const socket = io('http://localhost:3001', {
  auth: { token: 'your-jwt-token' }
});

socket.emit('join_session', {
  sessionId: 'session-uuid',
  userId: 'user-id'
});
```

## Production Deployment

See `DEPLOYMENT.md` for detailed production setup with:
- PostgreSQL database
- Redis for session storage
- Nginx reverse proxy
- SSL certificates
- PM2 process management

## Troubleshooting

### Common Issues

1. **Port already in use**: Change `PORT` in `.env`
2. **Database errors**: Delete `database/code_review.db` and restart
3. **GitHub API errors**: Verify OAuth app configuration
4. **OpenAI errors**: Check API key and billing

### Debug Mode

Enable debug logging:
```env
NODE_ENV=development
DEBUG=*
```

## Next Steps

1. Integrate with frontend application
2. Set up monitoring and logging
3. Configure CI/CD pipeline
4. Implement rate limiting
5. Add API documentation

## Support

- Check `API_USAGE.md` for detailed API examples
- Review `ARCHITECTURE.md` for system design
- See `DEPLOYMENT.md` for production setup