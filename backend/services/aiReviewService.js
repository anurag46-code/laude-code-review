import OpenAI from 'openai';
import crypto from 'crypto';
import { dbRun, dbGet, dbAll } from '../database/db.js';

export class AIReviewService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }

  // Generate hash for code content to avoid duplicate analysis
  generateCodeHash(codeContent) {
    return crypto.createHash('sha256').update(codeContent).digest('hex');
  }

  // Check cache for existing analysis
  async getCachedAnalysis(codeHash) {
    try {
      const result = await dbGet(
        'SELECT analysis_result, score FROM ai_analysis_cache WHERE code_hash = ?',
        [codeHash]
      );
      return result || null;
    } catch (error) {
      console.error('Cache lookup error:', error);
      return null;
    }
  }

  // Cache analysis result
  async cacheAnalysis(codeHash, analysisResult, score) {
    try {
      await dbRun(
        'INSERT OR REPLACE INTO ai_analysis_cache (code_hash, analysis_result, score) VALUES (?, ?, ?)',
        [codeHash, analysisResult, score]
      );
    } catch (error) {
      console.error('Cache insertion error:', error);
    }
  }

  // AI-powered code review
  async reviewCode(codeContent, filePath, language) {
    const codeHash = this.generateCodeHash(codeContent);
    
    // Check cache first
    const cached = await this.getCachedAnalysis(codeHash);
    if (cached) {
      return {
        ...JSON.parse(cached.analysis_result),
        score: cached.score,
        cached: true
      };
    }

    try {
      const prompt = this.buildReviewPrompt(codeContent, filePath, language);
      
      const response = await this.openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are an expert code reviewer. Analyze code for quality, security, performance, and best practices. Provide constructive feedback.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 2000,
        temperature: 0.3
      });

      const analysisText = response.choices[0].message.content;
      const score = this.calculateReviewScore(analysisText);
      
      const analysisResult = {
        review: analysisText,
        suggestions: this.extractSuggestions(analysisText),
        criticalIssues: this.extractCriticalIssues(analysisText),
        filePath,
        language,
        timestamp: new Date().toISOString()
      };

      // Cache the result
      await this.cacheAnalysis(codeHash, JSON.stringify(analysisResult), score);

      return {
        ...analysisResult,
        score,
        cached: false
      };
    } catch (error) {
      console.error('AI Review Error:', error);
      throw new Error(`AI review failed: ${error.message}`);
    }
  }

  // Build comprehensive review prompt
  buildReviewPrompt(codeContent, filePath, language) {
    return `
Please review the following ${language} code from file: ${filePath}

Code to review:
\`\`\`${language}
${codeContent}
\`\`\`

Please provide a comprehensive review covering:
1. Code quality and readability
2. Security considerations
3. Performance implications
4. Best practices adherence
5. Potential bugs or issues
6. Suggestions for improvement

Format your response with clear sections and be constructive in your feedback.

Focus on actionable insights that would help improve the code.
`;
  }

  // Calculate a review score (0-100)
  calculateReviewScore(reviewText) {
    const positiveIndicators = [
      'good', 'excellent', 'clean', 'well-structured', 'efficient', 'secure',
      'best practice', 'readable', 'maintainable', 'robust'
    ];
    
    const negativeIndicators = [
      'issue', 'problem', 'bug', 'vulnerability', 'inefficient', 'complex',
      'hard to read', 'security risk', 'performance issue', 'refactor'
    ];
    
    let score = 80; // Base score
    
    const text = reviewText.toLowerCase();
    
    // Positive indicators increase score
    positiveIndicators.forEach(indicator => {
      const count = (text.match(new RegExp(indicator, 'g')) || []).length;
      score += count * 2;
    });
    
    // Negative indicators decrease score
    negativeIndicators.forEach(indicator => {
      const count = (text.match(new RegExp(indicator, 'g')) || []).length;
      score -= count * 3;
    });
    
    // Ensure score stays within bounds
    return Math.max(0, Math.min(100, score));
  }

  // Extract suggestions from review text
  extractSuggestions(reviewText) {
    const suggestionPatterns = [
      /suggestion[s]?:?([^.]+\.)/gi,
      /consider[^.]+\./gi,
      /recommend[^.]+\./gi,
      /you should[^.]+\./gi,
      /it would be better[^.]+\./gi
    ];
    
    const suggestions = [];
    suggestionPatterns.forEach(pattern => {
      const matches = reviewText.match(pattern);
      if (matches) {
        suggestions.push(...matches.map(m => m.trim()));
      }
    });
    
    return suggestions.slice(0, 5); // Limit to top 5 suggestions
  }

  // Extract critical issues from review text
  extractCriticalIssues(reviewText) {
    const criticalPatterns = [
      /security risk[^.]+\./gi,
      /vulnerability[^.]+\./gi,
      /critical issue[^.]+\./gi,
      /major bug[^.]+\./gi,
      /performance problem[^.]+\./gi
    ];
    
    const issues = [];
    criticalPatterns.forEach(pattern => {
      const matches = reviewText.match(pattern);
      if (matches) {
        issues.push(...matches.map(m => m.trim()));
      }
    });
    
    return issues.slice(0, 3); // Limit to top 3 critical issues
  }

  // Batch review multiple files
  async batchReview(files) {
    const results = [];
    
    for (const file of files) {
      try {
        const review = await this.reviewCode(file.content, file.path, file.language);
        results.push({
          filePath: file.path,
          language: file.language,
          ...review
        });
      } catch (error) {
        console.error(`Failed to review ${file.path}:`, error);
        results.push({
          filePath: file.path,
          language: file.language,
          error: error.message,
          score: 0
        });
      }
    }
    
    return results;
  }
}