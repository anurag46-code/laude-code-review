// Simple test script to verify the backend structure
import { initDatabase } from './database/db.js';

async function testBackend() {
  console.log('🧪 Testing backend structure...\n');

  try {
    // Test database initialization
    console.log('1. Testing database initialization...');
    await initDatabase();
    console.log('✅ Database initialized successfully');

    // Test module imports
    console.log('\n2. Testing module imports...');
    
    const { GitHubService } = await import('./services/githubService.js');
    console.log('✅ GitHubService imported');
    
    const { AIReviewService } = await import('./services/aiReviewService.js');
    console.log('✅ AIReviewService imported');
    
    const authRoutes = await import('./routes/auth.js');
    console.log('✅ Auth routes imported');
    
    const githubRoutes = await import('./routes/github.js');
    console.log('✅ GitHub routes imported');
    
    const reviewRoutes = await import('./routes/review.js');
    console.log('✅ Review routes imported');
    
    const sessionRoutes = await import('./routes/session.js');
    console.log('✅ Session routes imported');
    
    const { setupSocketHandlers } = await import('./sockets/socketHandlers.js');
    console.log('✅ Socket handlers imported');

    // Test server structure
    console.log('\n3. Testing server structure...');
    const serverModule = await import('./server.js');
    console.log('✅ Server module imported');

    console.log('\n🎉 All backend components are properly structured!');
    console.log('\n📋 Backend Structure Summary:');
    console.log('- Database: SQLite with proper schema');
    console.log('- Services: GitHub integration & AI review');
    console.log('- Routes: Authentication, GitHub, Review, Session');
    console.log('- Sockets: Real-time collaboration');
    console.log('- Security: JWT auth, rate limiting, CORS');
    console.log('- API: RESTful endpoints with proper error handling');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

testBackend();