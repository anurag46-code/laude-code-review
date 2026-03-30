# Deployment Guide

## Production Deployment

### Prerequisites
- Node.js 18+ installed
- PostgreSQL database (recommended for production)
- GitHub OAuth app configured
- OpenAI API key

### Environment Setup

1. **Create production environment file:**
```bash
cp .env.example .env.production
```

2. **Configure production environment:**
```env
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://your-frontend-domain.com
JWT_SECRET=your-production-jwt-secret
GITHUB_CLIENT_ID=your-production-github-client-id
GITHUB_CLIENT_SECRET=your-production-github-client-secret
OPENAI_API_KEY=your-production-openai-api-key
DATABASE_URL=postgresql://user:password@host:port/database
```

### Database Setup (PostgreSQL)

1. **Install PostgreSQL:**
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib

# CentOS/RHEL
sudo yum install postgresql-server postgresql-contrib
```

2. **Create database and user:**
```sql
CREATE DATABASE code_review_db;
CREATE USER code_review_user WITH ENCRYPTED PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE code_review_db TO code_review_user;
```

3. **Update database configuration:**
```javascript
// In database/db.js, add PostgreSQL support
import pg from 'pg';
const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});
```

### Process Management (PM2)

1. **Install PM2:**
```bash
npm install -g pm2
```

2. **Create ecosystem file:**
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'code-review-backend',
    script: './server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3001
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
```

3. **Start application:**
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### Nginx Configuration

1. **Install Nginx:**
```bash
# Ubuntu/Debian
sudo apt install nginx

# CentOS/RHEL
sudo yum install nginx
```

2. **Create Nginx configuration:**
```nginx
# /etc/nginx/sites-available/code-review-backend
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket support
    location /socket.io/ {
        proxy_pass http://localhost:3001/socket.io/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

3. **Enable site and restart Nginx:**
```bash
sudo ln -s /etc/nginx/sites-available/code-review-backend /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### SSL Certificate (Let's Encrypt)

1. **Install Certbot:**
```bash
sudo apt install certbot python3-certbot-nginx
```

2. **Get SSL certificate:**
```bash
sudo certbot --nginx -d your-domain.com
```

### Monitoring and Logging

1. **Install monitoring tools:**
```bash
npm install -g pm2-logrotate
pm2 install pm2-logrotate
```

2. **Configure log rotation:**
```bash
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 30
pm2 set pm2-logrotate:compress true
```

### Backup Strategy

1. **Database backup script:**
```bash
#!/bin/bash
# backup-db.sh
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump code_review_db > /backups/code_review_db_$DATE.sql
find /backups -name "*.sql" -mtime +7 -delete
```

2. **Schedule daily backups:**
```bash
# Add to crontab
0 2 * * * /path/to/backup-db.sh
```

### Scaling Considerations

1. **Horizontal Scaling:**
   - Use Redis for session storage
   - Implement sticky sessions for Socket.io
   - Use load balancer

2. **Database Optimization:**
   - Add indexes for frequent queries
   - Implement connection pooling
   - Use read replicas for heavy read workloads

3. **Caching Strategy:**
   - Implement Redis for API response caching
   - Cache GitHub API responses
   - Cache AI analysis results

### Security Hardening

1. **Firewall Configuration:**
```bash
# UFW firewall
sudo ufw enable
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
```

2. **SSH Security:**
```bash
# Disable root login
sudo sed -i 's/PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config

# Use key-based authentication
sudo sed -i 's/#PasswordAuthentication yes/PasswordAuthentication no/' /etc/ssh/sshd_config

sudo systemctl restart sshd
```

3. **Application Security:**
   - Regular dependency updates
   - Security headers via Helmet.js
   - Rate limiting
   - Input validation

### Deployment Automation

1. **GitHub Actions workflow:**
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Run tests
      run: npm test
      
    - name: Deploy to server
      uses: appleboy/ssh-action@v0.1.3
      with:
        host: ${{ secrets.SERVER_HOST }}
        username: ${{ secrets.SERVER_USER }}
        key: ${{ secrets.SERVER_SSH_KEY }}
        script: |
          cd /path/to/app
          git pull origin main
          npm ci --production
          pm2 restart code-review-backend
```

### Health Checks

1. **Application health endpoint:**
```bash
curl https://your-domain.com/health
```

2. **Database health check:**
```javascript
// Add to server.js
app.get('/health/db', async (req, res) => {
  try {
    await db.get('SELECT 1');
    res.json({ database: 'healthy' });
  } catch (error) {
    res.status(500).json({ database: 'unhealthy', error: error.message });
  }
});
```

### Performance Optimization

1. **Enable compression:**
```javascript
import compression from 'compression';
app.use(compression());
```

2. **Implement caching headers:**
```javascript
app.use((req, res, next) => {
  res.set('Cache-Control', 'public, max-age=300');
  next();
});
```

This deployment guide provides a comprehensive setup for production deployment with security, monitoring, and scalability considerations.