import { Octokit } from '@octokit/rest';
import { createAppAuth } from '@octokit/auth-app';

export class GitHubService {
  constructor(accessToken) {
    this.octokit = new Octokit({
      auth: accessToken,
      userAgent: 'CodeReviewDashboard/1.0.0'
    });
  }

  // Get user repositories
  async getUserRepositories() {
    try {
      const response = await this.octokit.rest.repos.listForAuthenticatedUser({
        sort: 'updated',
        direction: 'desc',
        per_page: 50
      });
      return response.data;
    } catch (error) {
      console.error('GitHub API Error:', error);
      throw new Error(`Failed to fetch repositories: ${error.message}`);
    }
  }

  // Get repository contents
  async getRepositoryContents(owner, repo, path = '', ref = 'main') {
    try {
      const response = await this.octokit.rest.repos.getContent({
        owner,
        repo,
        path,
        ref
      });
      return response.data;
    } catch (error) {
      console.error('GitHub API Error:', error);
      throw new Error(`Failed to fetch repository contents: ${error.message}`);
    }
  }

  // Get file content
  async getFileContent(owner, repo, path, ref = 'main') {
    try {
      const response = await this.octokit.rest.repos.getContent({
        owner,
        repo,
        path,
        ref
      });
      
      if (response.data.type === 'file') {
        // Decode base64 content
        const content = Buffer.from(response.data.content, 'base64').toString('utf8');
        return {
          ...response.data,
          decodedContent: content
        };
      }
      
      return response.data;
    } catch (error) {
      console.error('GitHub API Error:', error);
      throw new Error(`Failed to fetch file content: ${error.message}`);
    }
  }

  // Get repository branches
  async getRepositoryBranches(owner, repo) {
    try {
      const response = await this.octokit.rest.repos.listBranches({
        owner,
        repo,
        per_page: 100
      });
      return response.data;
    } catch (error) {
      console.error('GitHub API Error:', error);
      throw new Error(`Failed to fetch branches: ${error.message}`);
    }
  }

  // Get recent commits
  async getRecentCommits(owner, repo, branch = 'main', limit = 20) {
    try {
      const response = await this.octokit.rest.repos.listCommits({
        owner,
        repo,
        sha: branch,
        per_page: limit
      });
      return response.data;
    } catch (error) {
      console.error('GitHub API Error:', error);
      throw new Error(`Failed to fetch commits: ${error.message}`);
    }
  }

  // Get commit diff
  async getCommitDiff(owner, repo, commitSha) {
    try {
      const response = await this.octokit.rest.repos.getCommit({
        owner,
        repo,
        ref: commitSha
      });
      
      // Get the diff
      const diffResponse = await fetch(response.data.url);
      const diffText = await diffResponse.text();
      
      return {
        commit: response.data,
        diff: diffText
      };
    } catch (error) {
      console.error('GitHub API Error:', error);
      throw new Error(`Failed to fetch commit diff: ${error.message}`);
    }
  }

  // Get repository languages
  async getRepositoryLanguages(owner, repo) {
    try {
      const response = await this.octokit.rest.repos.listLanguages({
        owner,
        repo
      });
      return response.data;
    } catch (error) {
      console.error('GitHub API Error:', error);
      throw new Error(`Failed to fetch languages: ${error.message}`);
    }
  }

  // Search code in repository
  async searchCodeInRepo(owner, repo, query) {
    try {
      const response = await this.octokit.rest.search.code({
        q: `repo:${owner}/${repo} ${query}`
      });
      return response.data;
    } catch (error) {
      console.error('GitHub API Error:', error);
      throw new Error(`Failed to search code: ${error.message}`);
    }
  }

  // Validate repository access
  async validateRepositoryAccess(owner, repo) {
    try {
      await this.octokit.rest.repos.get({
        owner,
        repo
      });
      return true;
    } catch (error) {
      return false;
    }
  }
}