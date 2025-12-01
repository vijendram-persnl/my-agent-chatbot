# AWS Amplify Deployment Guide

## Prerequisites
1. AWS Account
2. GitHub account (or GitLab/Bitbucket)
3. Git installed on your local machine
4. AWS CLI installed (optional but recommended)

## Step 1: Prepare Your Repository

### 1.1 Initialize Git Repository (if not already done)
```bash
git init
git add .
git commit -m "Initial commit - AI Chatbot with authentication"
```

### 1.2 Create GitHub Repository
1. Go to https://github.com/new
2. Create a new repository named `ai-chatbot-amplify`
3. Don't initialize with README (we already have code)

### 1.3 Push to GitHub
```bash
git remote add origin https://github.com/YOUR_USERNAME/ai-chatbot-amplify.git
git branch -M main
git push -u origin main
```

## Step 2: Set Up AWS RDS PostgreSQL Database

### 2.1 Create RDS Instance
1. Log into AWS Console
2. Navigate to RDS → Create database
3. Choose **PostgreSQL**
4. Select **Free tier** (or your preferred tier)
5. Settings:
   - DB instance identifier: `chatbot-db`
   - Master username: `postgres`
   - Master password: (choose a secure password)
6. Instance configuration:
   - DB instance class: `db.t3.micro` (free tier eligible)
7. Storage: 20 GB (free tier eligible)
8. Connectivity:
   - Public access: **Yes** (or use VPC peering)
   - VPC security group: Create new → `chatbot-db-sg`
9. Additional configuration:
   - Initial database name: `chatbot_db`
10. Click **Create database**

### 2.2 Configure Security Group
1. Go to EC2 → Security Groups
2. Find `chatbot-db-sg`
3. Edit inbound rules:
   - Type: PostgreSQL
   - Port: 5432
   - Source: Your Amplify app IP (or 0.0.0.0/0 for testing)
4. Save rules

### 2.3 Initialize Database Schema
```bash
# Connect to RDS (get endpoint from RDS console)
psql -h your-rds-endpoint.region.rds.amazonaws.com -U postgres -d chatbot_db

# Run the setup script
\i setup_database.sql
```

Or copy the contents of `setup_database.sql` and execute in pgAdmin or AWS RDS Query Editor.

## Step 3: Deploy to AWS Amplify

### 3.1 Access Amplify Console
1. Log into AWS Console
2. Navigate to **AWS Amplify**
3. Click **New app** → **Host web app**

### 3.2 Connect Repository
1. Choose **GitHub** (or your git provider)
2. Authorize AWS Amplify to access your GitHub
3. Select repository: `ai-chatbot-amplify`
4. Select branch: `main`
5. Click **Next**

### 3.3 Configure Build Settings
1. App name: `ai-chatbot`
2. Environment: `production`
3. The `amplify.yml` file will be auto-detected
4. Click **Next**

### 3.4 Add Environment Variables
Before clicking "Save and deploy", add these environment variables:

1. In the Amplify console, go to **Environment variables**
2. Add the following variables:

```
PORT=3001
NODE_ENV=production

DB_USER=postgres
DB_HOST=your-rds-endpoint.region.rds.amazonaws.com
DB_NAME=chatbot_db
DB_PASSWORD=your-rds-password
DB_PORT=5432

JWT_SECRET=your-super-secure-jwt-secret-key-change-this
SESSION_SECRET=your-super-secure-session-secret-key-change-this

FRONTEND_URL=https://main.d1234567890.amplifyapp.com
```

**Important**: Generate secure random strings for JWT_SECRET and SESSION_SECRET:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 3.5 OAuth Configuration (Optional)
If using Google/Apple OAuth, add:

```
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=https://your-app.amplifyapp.com/auth/google/callback

APPLE_CLIENT_ID=your-apple-service-id
APPLE_TEAM_ID=your-team-id
APPLE_KEY_ID=your-key-id
APPLE_PRIVATE_KEY=your-private-key
APPLE_CALLBACK_URL=https://your-app.amplifyapp.com/auth/apple/callback
```

### 3.6 Review and Deploy
1. Review all settings
2. Click **Save and deploy**
3. Wait for deployment to complete (5-10 minutes)

## Step 4: Post-Deployment Configuration

### 4.1 Update API URLs in Frontend
After deployment, update the API_URL in your frontend files:

1. Get your Amplify app URL from the console
2. Update these files with your backend URL:
   - `auth.js`: Change `const API_URL = 'http://localhost:3001'` to your backend URL
   - `chatbot.js`: Update API endpoint
   - `plan-selection.js`: Update API_URL

**Option A: Separate Backend Deployment (Recommended)**
Deploy backend separately on:
- AWS Elastic Beanstalk
- AWS ECS/Fargate
- AWS Lambda + API Gateway

**Option B: Combined Deployment**
Use AWS Amplify with custom domain for both frontend and backend.

### 4.2 Set Up Custom Domain (Optional)
1. In Amplify console, go to **Domain management**
2. Add your custom domain
3. Follow DNS configuration steps
4. Update OAuth callback URLs with custom domain

### 4.3 Configure CORS
Update `server.js` CORS configuration:
```javascript
app.use(cors({
    origin: 'https://your-app.amplifyapp.com',
    credentials: true
}));
```

## Step 5: Backend Deployment Options

### Option 1: AWS Elastic Beanstalk (Recommended)
```bash
# Install EB CLI
pip install awsebcli

# Initialize EB
eb init -p node.js-18 chatbot-backend

# Create environment
eb create chatbot-backend-env

# Deploy
eb deploy
```

### Option 2: AWS Lambda + API Gateway
1. Create Lambda function with Node.js 18.x runtime
2. Upload code as ZIP
3. Set environment variables
4. Create API Gateway REST API
5. Connect Lambda to API Gateway
6. Deploy API

### Option 3: AWS ECS/Fargate
1. Create Dockerfile:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
EXPOSE 3001
CMD ["node", "server.js"]
```
2. Build and push to ECR
3. Create ECS cluster and service

## Step 6: Testing

### 6.1 Test Frontend
1. Access: `https://your-app.amplifyapp.com`
2. Test login/registration
3. Test chatbot functionality

### 6.2 Test Backend API
```bash
curl https://your-backend-url.com/api/auth/oauth-status
```

### 6.3 Test Database Connection
Check CloudWatch logs for any connection errors.

## Step 7: Monitoring and Maintenance

### 7.1 Set Up CloudWatch Alarms
1. Navigate to CloudWatch
2. Create alarms for:
   - RDS CPU utilization
   - RDS storage
   - Backend API errors
   - Amplify build failures

### 7.2 Enable Logging
- Check Amplify build logs
- Monitor backend logs (CloudWatch if using Lambda/ECS)
- Monitor RDS slow query logs

### 7.3 Backup Strategy
1. Enable RDS automated backups
2. Set backup retention period (7-30 days)
3. Consider multi-AZ deployment for production

## Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                   AWS Amplify                        │
│  ┌──────────────────────────────────────────────┐  │
│  │          Frontend (Static Files)              │  │
│  │  • login.html, chatbot.html                   │  │
│  │  • CSS, JavaScript files                      │  │
│  └──────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────┐
│        Backend API (Choose one option)              │
│  ┌──────────────────────────────────────────────┐  │
│  │  Option 1: Elastic Beanstalk                  │  │
│  │  Option 2: Lambda + API Gateway               │  │
│  │  Option 3: ECS Fargate                        │  │
│  └──────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────┐
│              AWS RDS PostgreSQL                      │
│  ┌──────────────────────────────────────────────┐  │
│  │  • users table                                │  │
│  │  • user_sessions table                        │  │
│  │  • chat_history table                         │  │
│  └──────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

## Cost Estimation (Monthly)

### Free Tier (First Year)
- Amplify: 1000 build minutes free
- RDS t3.micro: 750 hours free
- Data transfer: 15 GB free

### After Free Tier
- Amplify: ~$0.01 per build minute + hosting
- RDS t3.micro: ~$15-20/month
- Data transfer: $0.09/GB
- Elastic Beanstalk: Free (pay for underlying EC2)

**Estimated total**: $20-50/month (depending on traffic)

## Security Best Practices

1. **Never commit `.env` files** - Use AWS Secrets Manager or Parameter Store
2. **Use strong JWT secrets** - Generate with crypto.randomBytes
3. **Enable HTTPS only** - Amplify provides SSL certificates
4. **Restrict database access** - Use VPC security groups
5. **Enable MFA** - For AWS account root user
6. **Regular updates** - Keep dependencies updated
7. **Input validation** - Already implemented in server.js
8. **Rate limiting** - Consider adding express-rate-limit

## Troubleshooting

### Build Fails
- Check `amplify.yml` syntax
- Verify all dependencies in `package.json`
- Check build logs in Amplify console

### Database Connection Issues
- Verify RDS endpoint and credentials
- Check security group rules
- Ensure RDS is publicly accessible (or use VPC peering)

### OAuth Not Working
- Verify callback URLs match exactly
- Check environment variables are set
- Ensure OAuth apps are configured properly

### CORS Errors
- Update CORS origin in `server.js`
- Verify frontend URL matches Amplify domain

## Support and Resources

- AWS Amplify Docs: https://docs.aws.amazon.com/amplify/
- AWS RDS PostgreSQL: https://docs.aws.amazon.com/rds/
- GitHub Issues: Report bugs in your repository

## Next Steps

After successful deployment:
1. Set up CI/CD pipeline for automatic deployments
2. Add monitoring and alerting
3. Implement caching (CloudFront)
4. Add rate limiting
5. Set up staging environment
6. Configure backup and disaster recovery

---

**Deployment Checklist**:
- [ ] Code pushed to GitHub
- [ ] RDS PostgreSQL created and initialized
- [ ] Amplify app created and connected
- [ ] Environment variables configured
- [ ] Backend deployed (EB/Lambda/ECS)
- [ ] Frontend URLs updated
- [ ] OAuth configured (if using)
- [ ] Custom domain configured (optional)
- [ ] SSL certificate active
- [ ] Monitoring enabled
- [ ] Backups configured
- [ ] Security groups configured
- [ ] Application tested end-to-end

**Congratulations! Your AI Chatbot is now live on AWS Amplify! 🚀**
