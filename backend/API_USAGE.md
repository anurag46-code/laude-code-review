# API Usage Guide

## Authentication Flow

### 1. GitHub OAuth Integration

**Frontend Implementation:**
```javascript
// Redirect user to GitHub OAuth
const redirectToGitHubOAuth = () => {
  const clientId = 'your-github-client-id';
  const redirectUri = encodeURIComponent('http://localhost:3000/auth/callback');
  const scope = encodeURIComponent('repo user:email');
  
  window.location.href = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}`;
};

// Handle OAuth callback
const handleOAuthCallback = async (code) => {
  try {
    const response = await fetch('/api/auth/github/callback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code })
    });
    
    const data = await response.json();
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    
    return data;
  } catch (error) {
    console.error('OAuth callback error:', error);
  }
};
```

### 2. Token Management

**Add token to all requests:**
```javascript
const apiClient = {
  get: async (url) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`/api${url}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.json();
  },
  
  post: async (url, data) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`/api${url}`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
    return response.json();
  }
};
```

## GitHub Integration Examples

### 1. Fetch User Repositories

```javascript
const fetchRepositories = async () => {
  try {
    const data = await apiClient.get('/github/repositories');
    return data.repositories;
  } catch (error) {
    console.error('Failed to fetch repositories:', error);
    return [];
  }
};

// Usage
const repos = await fetchRepositories();
console.log('User repositories:', repos);
```

### 2. Browse Repository Contents

```javascript
const browseRepository = async (owner, repo, path = '') => {
  try {
    const data = await apiClient.get(`/github/repository/${owner}/${repo}/contents?path=${encodeURIComponent(path)}`);
    return data.contents;
  } catch (error) {
    console.error('Failed to browse repository:', error);
    return [];
  }
};

// Usage
const contents = await browseRepository('facebook', 'react', 'src');
console.log('Repository contents:', contents);
```

### 3. Get File Content

```javascript
const getFileContent = async (owner, repo, path, branch = 'main') => {
  try {
    const data = await apiClient.get(`/github/repository/${owner}/${repo}/file?path=${encodeURIComponent(path)}&ref=${branch}`);
    return data.file;
  } catch (error) {
    console.error('Failed to fetch file content:', error);
    return null;
  }
};

// Usage
const fileContent = await getFileContent('facebook', 'react', 'src/index.js');
console.log('File content:', fileContent.decodedContent);
```

## Code Review Examples

### 1. Single File Review

```javascript
const reviewSingleFile = async (codeContent, filePath, language = 'javascript') => {
  try {
    const data = await apiClient.post('/review/file', {
      codeContent,
      filePath,
      language,
      sessionId: 'current-session-id' // Optional
    });
    
    return data.review;
  } catch (error) {
    console.error('File review failed:', error);
    return null;
  }
};

// Usage
const review = await reviewSingleFile(
  'function hello() { return "world"; }',
  'src/hello.js',
  'javascript'
);

console.log('AI Review:', review);
console.log('Score:', review.score);
console.log('Suggestions:', review.suggestions);
```

### 2. Batch File Review

```javascript
const reviewMultipleFiles = async (files, sessionId = null) => {
  try {
    const data = await apiClient.post('/review/batch', {
      files,
      sessionId
    });
    
    return data.reviews;
  } catch (error) {
    console.error('Batch review failed:', error);
    return [];
  }
};

// Usage
const filesToReview = [
  {
    path: 'src/file1.js',
    content: 'function one() { return 1; }',
    language: 'javascript'
  },
  {
    path: 'src/file2.py',
    content: 'def two(): return 2',
    language: 'python'
  }
];

const reviews = await reviewMultipleFiles(filesToReview, 'session-123');
console.log('Batch reviews:', reviews);
```

### 3. GitHub Repository Review

```javascript
const reviewGitHubRepository = async (owner, repo, options = {}) => {
  try {
    const data = await apiClient.post('/review/github-repository', {
      owner,
      repo,
      branch: options.branch || 'main',
      filePaths: options.filePaths || null,
      sessionId: options.sessionId || null
    });
    
    return data;
  } catch (error) {
    console.error('Repository review failed:', error);
    return null;
  }
};

// Usage
const repositoryReview = await reviewGitHubRepository('facebook', 'react', {
  branch: 'main',
  sessionId: 'session-123'
});

console.log('Repository review completed:', repositoryReview);
```

## Session Management Examples

### 1. Create Review Session

```javascript
const createReviewSession = async (repoOwner, repoName, sessionData = {}) => {
  try {
    const data = await apiClient.post('/session', {
      repoOwner,
      repoName,
      branch: sessionData.branch || 'main',
      title: sessionData.title || `Review: ${repoOwner}/${repoName}`,
      description: sessionData.description || ''
    });
    
    return data.session;
  } catch (error) {
    console.error('Failed to create session:', error);
    return null;
  }
};

// Usage
const session = await createReviewSession('facebook', 'react', {
  title: 'React Core Components Review',
  description: 'Reviewing main React components for performance improvements'
});

console.log('Session created:', session.session_id);
```

### 2. Join Existing Session

```javascript
const joinReviewSession = async (sessionId) => {
  try {
    const data = await apiClient.post(`/session/${sessionId}/join`);
    return data;
  } catch (error) {
    console.error('Failed to join session:', error);
    return null;
  }
};

// Usage
await joinReviewSession('session-uuid-here');
```

### 3. Get Session Details

```javascript
const getSessionDetails = async (sessionId) => {
  try {
    const data = await apiClient.get(`/session/${sessionId}`);
    return data.session;
  } catch (error) {
    console.error('Failed to fetch session details:', error);
    return null;
  }
};

// Usage
const sessionDetails = await getSessionDetails('session-uuid-here');
console.log('Session participants:', sessionDetails.participants);
console.log('Reviews count:', sessionDetails.reviewsCount);
```

## Real-time Collaboration Examples

### 1. Socket.io Integration

```javascript
import io from 'socket.io-client';

class RealTimeCollaboration {
  constructor() {
    this.socket = null;
    this.sessionId = null;
  }
  
  connect(token, sessionId) {
    this.socket = io('http://localhost:3001', {
      auth: { token }
    });
    
    this.sessionId = sessionId;
    
    // Setup event listeners
    this.socket.on('connect', () => {
      console.log('Connected to server');
      this.joinSession();
    });
    
    this.socket.on('user_joined', (data) => {
      console.log('User joined:', data.userId);
    });
    
    this.socket.on('new_comment', (data) => {
      console.log('New comment:', data);
      // Update UI with new comment
    });
    
    this.socket.on('review_updated', (data) => {
      console.log('Review updated:', data);
      // Update UI with review changes
    });
  }
  
  joinSession() {
    this.socket.emit('join_session', {
      sessionId: this.sessionId,
      userId: this.getUserId()
    });
  }
  
  addComment(reviewId, content, lineNumber, filePath) {
    this.socket.emit('add_comment', {
      sessionId: this.sessionId,
      reviewId,
      content,
      lineNumber,
      filePath,
      userId: this.getUserId()
    });
  }
  
  updateReviewStatus(reviewId, status, score) {
    this.socket.emit('review_update', {
      sessionId: this.sessionId,
      reviewId,
      status,
      score,
      userId: this.getUserId()
    });
  }
  
  shareCursorPosition(filePath, lineNumber, column) {
    this.socket.emit('cursor_move', {
      sessionId: this.sessionId,
      filePath,
      lineNumber,
      column,
      userId: this.getUserId()
    });
  }
  
  getUserId() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user.id;
  }
}

// Usage
const collaboration = new RealTimeCollaboration();
collaboration.connect(localStorage.getItem('token'), 'session-uuid-here');

// Add a comment
collaboration.addComment('review-123', 'This function needs optimization', 42, 'src/utils.js');

// Share cursor position
collaboration.shareCursorPosition('src/components/Button.js', 15, 8);
```

### 2. Typing Indicators

```javascript
class TypingIndicator {
  constructor(collaboration) {
    this.collaboration = collaboration;
    this.typingTimeout = null;
  }
  
  startTyping() {
    this.collaboration.socket.emit('typing_start', {
      sessionId: this.collaboration.sessionId,
      userId: this.collaboration.getUserId()
    });
    
    // Clear existing timeout
    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
    }
    
    // Set timeout to stop typing after 3 seconds
    this.typingTimeout = setTimeout(() => {
      this.stopTyping();
    }, 3000);
  }
  
  stopTyping() {
    this.collaboration.socket.emit('typing_stop', {
      sessionId: this.collaboration.sessionId,
      userId: this.collaboration.getUserId()
    });
    
    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
      this.typingTimeout = null;
    }
  }
}

// Usage with textarea
const textarea = document.getElementById('comment-textarea');
const typingIndicator = new TypingIndicator(collaboration);

textarea.addEventListener('input', () => {
  typingIndicator.startTyping();
});

textarea.addEventListener('blur', () => {
  typingIndicator.stopTyping();
});
```

## Error Handling

### 1. Global Error Handler

```javascript
const handleApiError = (error) => {
  if (error.status === 401) {
    // Token expired, redirect to login
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  } else if (error.status === 429) {
    // Rate limit exceeded
    alert('Rate limit exceeded. Please try again later.');
  } else {
    // Generic error
    console.error('API Error:', error);
    alert('An error occurred. Please try again.');
  }
};

// Wrap API calls
const safeApiCall = async (apiCall) => {
  try {
    return await apiCall();
  } catch (error) {
    handleApiError(error);
    throw error;
  }
};

// Usage
const data = await safeApiCall(() => apiClient.get('/github/repositories'));
```

### 2. Retry Mechanism

```javascript
const retryApiCall = async (apiCall, maxRetries = 3, delay = 1000) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await apiCall();
    } catch (error) {
      if (attempt === maxRetries) throw error;
      
      console.log(`Attempt ${attempt} failed, retrying in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
      delay *= 2; // Exponential backoff
    }
  }
};

// Usage
const repositories = await retryApiCall(
  () => apiClient.get('/github/repositories')
);
```

## Performance Optimization

### 1. Caching Strategy

```javascript
class ApiCache {
  constructor() {
    this.cache = new Map();
    this.maxAge = 5 * 60 * 1000; // 5 minutes
  }
  
  get(key) {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() - item.timestamp > this.maxAge) {
      this.cache.delete(key);
      return null;
    }
    
    return item.data;
  }
  
  set(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }
}

const cache = new ApiCache();

const cachedApiCall = async (key, apiCall) => {
  const cached = cache.get(key);
  if (cached) return cached;
  
  const data = await apiCall();
  cache.set(key, data);
  return data;
};

// Usage
const repos = await cachedApiCall(
  'user-repositories',
  () => apiClient.get('/github/repositories')
);
```

This API usage guide provides comprehensive examples for integrating with the backend API, including authentication, GitHub integration, code review, session management, and real-time collaboration features.