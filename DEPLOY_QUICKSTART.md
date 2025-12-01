# Quick Start - AWS Amplify Deployment

## 🚀 Deploy in 5 Steps

### Step 1: Push to GitHub (5 minutes)
```bash
# Initialize git if not done
git init

# Add all files
git add .

# Commit
git commit -m "Ready for AWS Amplify deployment"

# Create GitHub repo and push
git remote add origin https://github.com/YOUR_USERNAME/ai-chatbot.git
git branch -M main
git push -u origin main
```

### Step 2: Create RDS Database (10 minutes)
1. Go to AWS Console → RDS
2. Click "Create database"
3. Choose PostgreSQL, Free tier
4. Set name: `chatbot-db`
5. Set password (save it!)
6. Public access: Yes
7. Create database

8. Get endpoint from RDS console (e.g., `chatbot-db.abc123.us-east-1.rds.amazonaws.com`)

9. Connect and run schema:
```bash
psql -h your-rds-endpoint -U postgres -d postgres
CREATE DATABASE chatbot_db;
\c chatbot_db
\i setup_database.sql
```

### Step 3: Deploy to Amplify (5 minutes)
1. Go to AWS Console → Amplify
2. Click "New app" → "Host web app"
3. Connect GitHub → Select your repo
4. Click "Next" → "Next"
5. Add environment variables (see below)
6. Click "Save and deploy"

### Step 4: Configure Environment Variables
In Amplify Console → Environment variables, add:

```
PORT=3001
NODE_ENV=production
DB_USER=postgres
DB_HOST=your-rds-endpoint.region.rds.amazonaws.com
DB_NAME=chatbot_db
DB_PASSWORD=your-rds-password
DB_PORT=5432
JWT_SECRET=<generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))">
SESSION_SECRET=<generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))">
FRONTEND_URL=https://main.d1234567890.amplifyapp.com
```

### Step 5: Update API URLs (2 minutes)
After deployment, get your Amplify URL and update:

**auth.js** (line 2):
```javascript
const API_URL = 'https://your-backend-url.com';
```

**plan-selection.js** (line 1):
```javascript
const API_URL = 'https://your-backend-url.com';
```

**chatbot.js** (line ~160):
```javascript
const response = await fetch('https://your-backend-url.com/api/user/plan', {
```

Then commit and push:
```bash
git add .
git commit -m "Update API URLs for production"
git push
```

## ⚠️ Important Notes

1. **Backend Deployment**: Amplify hosts static files. Deploy your backend separately:
   - Option A: AWS Elastic Beanstalk (recommended)
   - Option B: AWS Lambda + API Gateway
   - Option C: AWS ECS/Fargate

2. **Security**: 
   - Never commit `.env` file
   - Use strong JWT secrets
   - Restrict RDS security group

3. **Cost**: First year free tier eligible (~$20/month after)

## 📚 Full Documentation

For detailed instructions, see:
- **AWS_DEPLOYMENT_GUIDE.md** - Complete deployment guide
- **QUICK_SETUP.md** - Local development setup

## 🆘 Need Help?

Common issues:
- **Build fails**: Check `amplify.yml` and logs
- **Database connection**: Verify RDS security group
- **CORS errors**: Update CORS origin in `server.js`

## ✅ Deployment Checklist

- [ ] Code on GitHub
- [ ] RDS database created
- [ ] Database schema initialized
- [ ] Amplify app connected
- [ ] Environment variables set
- [ ] Backend deployed (EB/Lambda/ECS)
- [ ] Frontend API URLs updated
- [ ] Application tested
- [ ] Custom domain configured (optional)

**Total Time: ~30 minutes**

🎉 **Your chatbot is live!**
