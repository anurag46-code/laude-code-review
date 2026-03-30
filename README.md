# Laude Code Review

An AI-powered code review dashboard with real-time collaboration features.

## Features

- 🤖 **AI-Powered Analysis**: Automated code review using OpenAI
- 👥 **Real-time Collaboration**: Team-based code review sessions
- 📊 **Analytics Dashboard**: Review metrics and team performance
- 🔗 **GitHub Integration**: Connect with GitHub repositories
- 💬 **Team Chat**: Real-time messaging during reviews
- 📈 **Review Analytics**: Track review metrics over time

## Tech Stack

### Frontend
- **Framework**: Vite + Vanilla JavaScript
- **Styling**: CSS3 with Flexbox/Grid
- **Charts**: Chart.js
- **Icons**: Font Awesome
- **Fonts**: Google Fonts (Inter)

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **WebSockets**: Socket.io
- **Database**: SQLite (development) / PostgreSQL (production)
- **Authentication**: JWT + GitHub OAuth

## Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-username/laude-code-review.git
cd laude-code-review
```

2. Install dependencies:
```bash
# Frontend dependencies
npm install

# Backend dependencies
cd backend
npm install
cd ..
```

3. Set up environment variables:
```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` with your configuration:
```env
NODE_ENV=development
PORT=3001
JWT_SECRET=your-jwt-secret
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
OPENAI_API_KEY=your-openai-api-key
```

4. Start the development servers:
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
npm run dev
```

The application will be available at `http://localhost:3000`

## Deployment

### Vercel Deployment

This project is configured for automatic deployment to Vercel:

1. Connect your GitHub repository to Vercel
2. Set up environment variables in Vercel dashboard
3. Push to main branch for automatic deployment

### Environment Variables for Production

```env
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://your-domain.com
JWT_SECRET=your-production-jwt-secret
GITHUB_CLIENT_ID=your-production-github-client-id
GITHUB_CLIENT_SECRET=your-production-github-client-secret
OPENAI_API_KEY=your-production-openai-api-key
DATABASE_URL=postgresql://user:password@host:port/database
```

## Project Structure

```
laude-code-review/
├── src/                 # Frontend source code
│   ├── main.js         # Main application logic
│   └── styles.css      # Application styles
├── backend/            # Backend API server
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── sockets/        # WebSocket handlers
│   └── server.js       # Server entry point
├── dist/              # Built frontend files
├── scripts/           # Utility scripts
├── test/              # Test files
└── vercel.json        # Vercel configuration
```

## API Endpoints

- `GET /api/health` - Health check
- `POST /api/auth/github` - GitHub OAuth authentication
- `GET /api/reviews` - Get code reviews
- `POST /api/reviews` - Create new review
- `GET /api/analytics` - Get review analytics

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support and questions, please open an issue in the GitHub repository.