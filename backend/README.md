# Code Review Dashboard Backend

A robust, scalable backend API for AI-powered code review dashboard with real-time collaboration features.

## Features

- **GitHub API Integration**: Real-time code analysis from GitHub repositories
- **AI-Powered Code Review**: OpenAI integration for intelligent code analysis
- **Real-time Collaboration**: Socket.io for live collaboration features
- **Session Management**: Database design for user sessions and reviews
- **RESTful API**: Clean API endpoints for frontend integration

## Architecture

### Core Components

1. **Express Server**: Main HTTP server with middleware stack
2. **Socket.io**: Real-time communication layer
3. **SQLite Database**: Local database for session management
4. **GitHub Service**: GitHub API integration
5. **AI Review Service**: OpenAI-powered code analysis
6. **Authentication**: JWT-based authentication with GitHub OAuth

### Database Schema

- **users**: GitHub user authentication and profile data
- **review_sessions**: Code review session management
- **session_participants**: Real-time collaboration participants
- **code_reviews**: AI-generated code reviews and analysis
- **comments**: Real-time comments and collaboration
- **ai_analysis_cache**: Cache for AI analysis results

## API Endpoints

### Authentication
- `POST /api/auth/github/callback` - GitHub OAuth callback
- `GET /api/auth/verify` - Verify JWT token
- `POST /api/auth/logout` - Logout user

### GitHub Integration
- `GET /api/github/repositories` - Get user repositories
- `GET /api/github/repository/:owner/:repo/contents` - Get repository contents
- `GET /api/github/repository/:owner/:repo/file` - Get file content
- `GET /api/github/repository/:owner/:repo/branches` - Get repository branches
- `GET /api/github/repository/:owner/:repo/commits` - Get recent commits
- `GET /api/github/repository/:owner/:repo/commit/:sha/diff` - Get commit diff

### Code Review
- `POST /api/review/file` - Review a single file
- `POST /api/review/batch` - Review multiple files
- `POST /api/review/github-repository` - Review GitHub repository
- `GET /api/review/session/:sessionId` - Get review history
- `GET /api/review/:reviewId` - Get specific review

### Session Management
- `POST /api/session` - Create new review session
- `GET /api/session` - Get user's sessions
- `GET /api/session/:sessionId` - Get session details
- `POST /api/session/:sessionId/join` - Join session
- `POST /api/session/:sessionId/leave` - Leave session
- `PUT /api/session/:sessionId` - Update session

## Real-time Events

### Socket Events
- `join_session` - Join a review session
- `leave_session` - Leave a review session
- `add_comment` - Add real-time comment
- `review_update` - Update review status
- `cursor_move` - Share cursor position
- `file_select` - Share file selection
- `typing_start/stop` - Typing indicators
- `session_status_update` - Update session status

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   cd backend
   npm install
   ```

3. Copy environment configuration:
   ```bash
   cp .env.example .env
   ```

4. Configure environment variables in `.env`:
   - Set `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`
   - Set `OPENAI_API_KEY`
   - Set `JWT_SECRET`

5. Start the server:
   ```bash
   npm run dev
   ```

## Configuration

### GitHub OAuth Setup
1. Create a GitHub OAuth App
2. Set callback URL to `http://localhost:3001/api/auth/github/callback`
3. Add `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` to `.env`

### OpenAI Setup
1. Get API key from OpenAI
2. Add `OPENAI_API_KEY` to `.env`

### Security Features
- JWT authentication
- Rate limiting (100 requests per 15 minutes)
- Helmet.js security headers
- CORS configuration
- Input validation

## Development

### Running in Development Mode
```bash
npm run dev
```

### Running Tests
```bash
npm test
```

### Production Deployment
For production deployment:
1. Set `NODE_ENV=production`
2. Use PostgreSQL instead of SQLite
3. Configure proper CORS origins
4. Set up HTTPS
5. Configure reverse proxy (nginx)

## Scalability Considerations

- **Database**: Consider PostgreSQL for production
- **Caching**: Implement Redis for session storage
- **Load Balancing**: Use multiple server instances
- **CDN**: Serve static assets via CDN
- **Monitoring**: Implement logging and monitoring

## API Rate Limits

- GitHub API: Respects GitHub's rate limits
- OpenAI API: Respects OpenAI's rate limits
- Application: 100 requests per 15 minutes per IP

## Error Handling

All endpoints return consistent error responses:
```json
{
  "error": "Error message",
  "message": "Detailed message (development only)"
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details