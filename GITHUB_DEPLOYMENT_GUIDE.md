# GitHub Deployment Guide

## Step 1: Create GitHub Repository

1. Go to [GitHub.com](https://github.com) and log in
2. Click the "+" icon in the top right corner
3. Select "New repository"
4. Fill in repository details:
   - **Repository name**: `laude-code-review`
   - **Description**: "AI-powered code review dashboard with real-time collaboration"
   - **Visibility**: Public or Private (your choice)
   - **Initialize with README**: Leave unchecked (we already have one)
   - **Add .gitignore**: Leave as "None" (we already have one)
   - **Add a license**: Optional

5. Click "Create repository"

## Step 2: Push Code to GitHub

After creating the repository, GitHub will show you commands to push your existing repository. Copy and run these commands:

```bash
cd laude-code-review
git remote add origin https://github.com/YOUR_USERNAME/laude-code-review.git
git branch -M main
git push -u origin main
```

**Note**: Replace `YOUR_USERNAME` with your actual GitHub username.

## Step 3: Set Up Vercel Deployment

### Option A: Vercel CLI (Recommended)

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
cd laude-code-review
vercel
```

3. Follow the prompts to connect to your GitHub repository

### Option B: Vercel Web Interface

1. Go to [Vercel.com](https://vercel.com)
2. Sign up/login with GitHub
3. Click "New Project"
4. Import your GitHub repository
5. Configure project settings:
   - **Framework Preset**: Vite
   - **Root Directory**: `/`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

6. Add environment variables in Vercel dashboard:
   - `NODE_ENV`: `production`
   - `OPENAI_API_KEY`: Your OpenAI API key
   - `GITHUB_CLIENT_ID`: Your GitHub OAuth app client ID
   - `GITHUB_CLIENT_SECRET`: Your GitHub OAuth app client secret
   - `JWT_SECRET`: A secure random string

## Step 4: Configure GitHub OAuth App

For GitHub integration to work, you need to set up a GitHub OAuth App:

1. Go to GitHub Settings > Developer settings > OAuth Apps
2. Click "New OAuth App"
3. Fill in the details:
   - **Application name**: Laude Code Review
   - **Homepage URL**: Your Vercel deployment URL
   - **Authorization callback URL**: `https://your-app.vercel.app/api/auth/github/callback`

4. Copy the Client ID and Client Secret to your Vercel environment variables

## Step 5: Test Deployment

1. Visit your Vercel deployment URL
2. Test the application functionality
3. Check that GitHub OAuth integration works
4. Verify AI analysis features (requires OpenAI API key)

## Troubleshooting

### Common Issues

1. **Build fails**: Check that all dependencies are properly installed
2. **Environment variables missing**: Verify all required variables are set in Vercel
3. **GitHub OAuth errors**: Ensure callback URLs match exactly
4. **Backend API errors**: Check Vercel function logs for detailed errors

### Useful Commands

```bash
# Check git status
git status

# View commit history
git log --oneline

# Push updates
git push origin main

# Pull latest changes
git pull origin main
```

## Next Steps

After successful deployment:

1. Set up a custom domain (optional)
2. Configure SSL certificates
3. Set up monitoring and analytics
4. Add automated testing
5. Set up CI/CD pipeline

## Support

If you encounter issues:
- Check Vercel deployment logs
- Review GitHub repository settings
- Verify environment variables
- Check browser console for frontend errors