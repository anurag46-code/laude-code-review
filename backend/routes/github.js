import express from 'express';
import { GitHubService } from '../services/githubService.js';
import { authenticateToken } from './auth.js';
import { dbGet } from '../database/db.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get user repositories
router.get('/repositories', async (req, res) => {
  try {
    const user = await dbGet('SELECT access_token FROM users WHERE id = ?', [req.user.userId]);
    
    if (!user || !user.access_token) {
      return res.status(401).json({ error: 'GitHub access token not found' });
    }

    const githubService = new GitHubService(user.access_token);
    const repositories = await githubService.getUserRepositories();
    
    res.json({ repositories });
  } catch (error) {
    console.error('GitHub repositories error:', error);
    res.status(500).json({ error: 'Failed to fetch repositories' });
  }
});

// Get repository contents
router.get('/repository/:owner/:repo/contents', async (req, res) => {
  try {
    const { owner, repo } = req.params;
    const { path = '', ref = 'main' } = req.query;
    
    const user = await dbGet('SELECT access_token FROM users WHERE id = ?', [req.user.userId]);
    
    if (!user || !user.access_token) {
      return res.status(401).json({ error: 'GitHub access token not found' });
    }

    const githubService = new GitHubService(user.access_token);
    
    // Validate repository access
    const hasAccess = await githubService.validateRepositoryAccess(owner, repo);
    if (!hasAccess) {
      return res.status(403).json({ error: 'No access to repository' });
    }

    const contents = await githubService.getRepositoryContents(owner, repo, path, ref);
    
    res.json({ contents });
  } catch (error) {
    console.error('GitHub contents error:', error);
    res.status(500).json({ error: 'Failed to fetch repository contents' });
  }
});

// Get file content
router.get('/repository/:owner/:repo/file', async (req, res) => {
  try {
    const { owner, repo } = req.params;
    const { path, ref = 'main' } = req.query;
    
    if (!path) {
      return res.status(400).json({ error: 'File path required' });
    }

    const user = await dbGet('SELECT access_token FROM users WHERE id = ?', [req.user.userId]);
    
    if (!user || !user.access_token) {
      return res.status(401).json({ error: 'GitHub access token not found' });
    }

    const githubService = new GitHubService(user.access_token);
    const fileContent = await githubService.getFileContent(owner, repo, path, ref);
    
    res.json({ file: fileContent });
  } catch (error) {
    console.error('GitHub file error:', error);
    res.status(500).json({ error: 'Failed to fetch file content' });
  }
});

// Get repository branches
router.get('/repository/:owner/:repo/branches', async (req, res) => {
  try {
    const { owner, repo } = req.params;
    
    const user = await dbGet('SELECT access_token FROM users WHERE id = ?', [req.user.userId]);
    
    if (!user || !user.access_token) {
      return res.status(401).json({ error: 'GitHub access token not found' });
    }

    const githubService = new GitHubService(user.access_token);
    const branches = await githubService.getRepositoryBranches(owner, repo);
    
    res.json({ branches });
  } catch (error) {
    console.error('GitHub branches error:', error);
    res.status(500).json({ error: 'Failed to fetch branches' });
  }
});

// Get recent commits
router.get('/repository/:owner/:repo/commits', async (req, res) => {
  try {
    const { owner, repo } = req.params;
    const { branch = 'main', limit = 20 } = req.query;
    
    const user = await dbGet('SELECT access_token FROM users WHERE id = ?', [req.user.userId]);
    
    if (!user || !user.access_token) {
      return res.status(401).json({ error: 'GitHub access token not found' });
    }

    const githubService = new GitHubService(user.access_token);
    const commits = await githubService.getRecentCommits(owner, repo, branch, parseInt(limit));
    
    res.json({ commits });
  } catch (error) {
    console.error('GitHub commits error:', error);
    res.status(500).json({ error: 'Failed to fetch commits' });
  }
});

// Get commit diff
router.get('/repository/:owner/:repo/commit/:sha/diff', async (req, res) => {
  try {
    const { owner, repo, sha } = req.params;
    
    const user = await dbGet('SELECT access_token FROM users WHERE id = ?', [req.user.userId]);
    
    if (!user || !user.access_token) {
      return res.status(401).json({ error: 'GitHub access token not found' });
    }

    const githubService = new GitHubService(user.access_token);
    const commitDiff = await githubService.getCommitDiff(owner, repo, sha);
    
    res.json({ commitDiff });
  } catch (error) {
    console.error('GitHub commit diff error:', error);
    res.status(500).json({ error: 'Failed to fetch commit diff' });
  }
});

// Get repository languages
router.get('/repository/:owner/:repo/languages', async (req, res) => {
  try {
    const { owner, repo } = req.params;
    
    const user = await dbGet('SELECT access_token FROM users WHERE id = ?', [req.user.userId]);
    
    if (!user || !user.access_token) {
      return res.status(401).json({ error: 'GitHub access token not found' });
    }

    const githubService = new GitHubService(user.access_token);
    const languages = await githubService.getRepositoryLanguages(owner, repo);
    
    res.json({ languages });
  } catch (error) {
    console.error('GitHub languages error:', error);
    res.status(500).json({ error: 'Failed to fetch languages' });
  }
});

// Search code in repository
router.get('/repository/:owner/:repo/search', async (req, res) => {
  try {
    const { owner, repo } = req.params;
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({ error: 'Search query required' });
    }

    const user = await dbGet('SELECT access_token FROM users WHERE id = ?', [req.user.userId]);
    
    if (!user || !user.access_token) {
      return res.status(401).json({ error: 'GitHub access token not found' });
    }

    const githubService = new GitHubService(user.access_token);
    const searchResults = await githubService.searchCodeInRepo(owner, repo, q);
    
    res.json({ searchResults });
  } catch (error) {
    console.error('GitHub search error:', error);
    res.status(500).json({ error: 'Failed to search code' });
  }
});

export default router;