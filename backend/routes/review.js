import express from 'express';
import { AIReviewService } from '../services/aiReviewService.js';
import { GitHubService } from '../services/githubService.js';
import { authenticateToken } from './auth.js';
import { dbRun, dbGet, dbAll } from '../database/db.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

const aiReviewService = new AIReviewService();

// Review a single file
router.post('/file', async (req, res) => {
  try {
    const { codeContent, filePath, language, sessionId } = req.body;
    
    if (!codeContent || !filePath) {
      return res.status(400).json({ error: 'Code content and file path are required' });
    }

    const review = await aiReviewService.reviewCode(codeContent, filePath, language || 'javascript');
    
    // Save review to database if sessionId is provided
    if (sessionId) {
      await dbRun(
        `INSERT INTO code_reviews (session_id, file_path, code_content, ai_review, ai_score, created_by)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [sessionId, filePath, codeContent, review.review, review.score, req.user.userId]
      );
    }

    res.json({ review });
  } catch (error) {
    console.error('File review error:', error);
    res.status(500).json({ error: 'Failed to review file' });
  }
});

// Review multiple files
router.post('/batch', async (req, res) => {
  try {
    const { files, sessionId } = req.body;
    
    if (!files || !Array.isArray(files) || files.length === 0) {
      return res.status(400).json({ error: 'Files array is required' });
    }

    const reviews = await aiReviewService.batchReview(files);
    
    // Save reviews to database if sessionId is provided
    if (sessionId) {
      for (const review of reviews) {
        if (!review.error) {
          await dbRun(
            `INSERT INTO code_reviews (session_id, file_path, code_content, ai_review, ai_score, created_by)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [sessionId, review.filePath, review.codeContent, review.review, review.score, req.user.userId]
          );
        }
      }
    }

    res.json({ reviews });
  } catch (error) {
    console.error('Batch review error:', error);
    res.status(500).json({ error: 'Failed to batch review files' });
  }
});

// Review GitHub repository files
router.post('/github-repository', async (req, res) => {
  try {
    const { owner, repo, branch = 'main', filePaths, sessionId } = req.body;
    
    if (!owner || !repo) {
      return res.status(400).json({ error: 'Repository owner and name are required' });
    }

    const user = await dbGet('SELECT access_token FROM users WHERE id = ?', [req.user.userId]);
    
    if (!user || !user.access_token) {
      return res.status(401).json({ error: 'GitHub access token not found' });
    }

    const githubService = new GitHubService(user.access_token);
    
    // Get repository languages to help with language detection
    const languages = await githubService.getRepositoryLanguages(owner, repo);
    const primaryLanguage = Object.keys(languages)[0] || 'javascript';

    let filesToReview = [];
    
    // If specific file paths are provided, review those
    if (filePaths && Array.isArray(filePaths)) {
      for (const filePath of filePaths) {
        try {
          const fileContent = await githubService.getFileContent(owner, repo, filePath, branch);
          if (fileContent.decodedContent) {
            filesToReview.push({
              path: filePath,
              content: fileContent.decodedContent,
              language: this.detectLanguage(filePath, primaryLanguage)
            });
          }
        } catch (error) {
          console.error(`Failed to fetch ${filePath}:`, error);
        }
      }
    } else {
      // Otherwise, get top-level files
      const contents = await githubService.getRepositoryContents(owner, repo, '', branch);
      
      // Filter for code files (you might want to expand this list)
      const codeExtensions = ['.js', '.ts', '.py', '.java', '.cpp', '.c', '.cs', '.php', '.rb', '.go', '.rs'];
      
      for (const item of contents) {
        if (item.type === 'file' && codeExtensions.some(ext => item.name.endsWith(ext))) {
          try {
            const fileContent = await githubService.getFileContent(owner, repo, item.path, branch);
            if (fileContent.decodedContent) {
              filesToReview.push({
                path: item.path,
                content: fileContent.decodedContent,
                language: this.detectLanguage(item.path, primaryLanguage)
              });
            }
          } catch (error) {
            console.error(`Failed to fetch ${item.path}:`, error);
          }
        }
      }
    }

    if (filesToReview.length === 0) {
      return res.status(404).json({ error: 'No code files found to review' });
    }

    // Limit to first 10 files to avoid overwhelming the AI
    filesToReview = filesToReview.slice(0, 10);

    const reviews = await aiReviewService.batchReview(filesToReview);
    
    // Save reviews to database if sessionId is provided
    if (sessionId) {
      for (const review of reviews) {
        if (!review.error) {
          await dbRun(
            `INSERT INTO code_reviews (session_id, file_path, code_content, ai_review, ai_score, created_by)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [sessionId, review.filePath, review.content, review.review, review.score, req.user.userId]
          );
        }
      }
    }

    res.json({ 
      repository: `${owner}/${repo}`,
      branch,
      filesReviewed: filesToReview.length,
      reviews 
    });

  } catch (error) {
    console.error('GitHub repository review error:', error);
    res.status(500).json({ error: 'Failed to review repository' });
  }
});

// Get review history for a session
router.get('/session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const reviews = await dbAll(
      `SELECT cr.*, u.username as reviewer_name 
       FROM code_reviews cr 
       JOIN users u ON cr.created_by = u.id 
       WHERE cr.session_id = ? 
       ORDER BY cr.created_at DESC`,
      [sessionId]
    );
    
    res.json({ reviews });
  } catch (error) {
    console.error('Review history error:', error);
    res.status(500).json({ error: 'Failed to fetch review history' });
  }
});

// Get specific review
router.get('/:reviewId', async (req, res) => {
  try {
    const { reviewId } = req.params;
    
    const review = await dbGet(
      `SELECT cr.*, u.username as reviewer_name 
       FROM code_reviews cr 
       JOIN users u ON cr.created_by = u.id 
       WHERE cr.id = ?`,
      [reviewId]
    );
    
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }
    
    res.json({ review });
  } catch (error) {
    console.error('Get review error:', error);
    res.status(500).json({ error: 'Failed to fetch review' });
  }
});

// Helper function to detect language from file extension
function detectLanguage(filePath, fallbackLanguage) {
  const extension = filePath.split('.').pop()?.toLowerCase();
  
  const languageMap = {
    'js': 'javascript',
    'ts': 'typescript', 
    'py': 'python',
    'java': 'java',
    'cpp': 'cpp',
    'c': 'c',
    'cs': 'csharp',
    'php': 'php',
    'rb': 'ruby',
    'go': 'go',
    'rs': 'rust',
    'html': 'html',
    'css': 'css',
    'json': 'json',
    'xml': 'xml'
  };
  
  return languageMap[extension] || fallbackLanguage;
}

export default router;