#!/usr/bin/env node

// Script to help set up the GitHub repository and Vercel deployment

const fs = require('fs');
const path = require('path');

console.log('🚀 Laude Code Review Dashboard Setup');
console.log('=====================================\n');

// Check if we're in the right directory
if (!fs.existsSync('package.json')) {
  console.error('❌ Please run this script from the project root directory');
  process.exit(1);
}

console.log('📋 Setup Checklist:');
console.log('1. Create a new GitHub repository');
console.log('2. Push this code to the repository');
console.log('3. Connect repository to Vercel');
console.log('4. Configure environment variables');
console.log('\n');

console.log('🔧 Quick Setup Commands:');
console.log('');
console.log('# Initialize git repository');
console.log('git init');
console.log('git add .');
console.log('git commit -m "feat: initial commit - AI-powered code review dashboard"');
console.log('');
console.log('# Create GitHub repository and push');
console.log('gh repo create laude-code-review --public --description "AI-powered code review dashboard with real-time collaboration"');
console.log('git push -u origin main');
console.log('');
console.log('# Deploy to Vercel');
console.log('npm run deploy');
console.log('');

console.log('🌐 After Deployment:');
console.log('- Your dashboard will be available at: https://laude-code-review.vercel.app');
console.log('- Real-time features will work in the demo version');
console.log('- You can customize colors and branding');
console.log('');

console.log('✅ Setup complete! Your stunning AI-powered code review dashboard is ready!');