# Quick Setup Guide with pgAdmin 4

## Step 1: Open pgAdmin 4

1. Open pgAdmin 4 from your Start Menu
2. You may need to set a master password (if first time)

## Step 2: Connect to PostgreSQL Server

1. In the left sidebar, expand **Servers**
2. You should see **PostgreSQL [version number]**
3. Click on it (you may be prompted for password)
   - If you don't remember it, it was set during PostgreSQL installation
   - Common default: `postgres`

## Step 3: Create Database

1. Right-click on **Databases**
2. Select **Create** → **Database...**
3. In the "General" tab:
   - **Database:** `chatbot_db`
   - **Owner:** `postgres` (or your user)
4. Click **Save**

## Step 4: Run Setup Script

1. Click on `chatbot_db` in the left sidebar to select it
2. Click the **Query Tool** icon (or Tools → Query Tool)
3. Click the folder icon to open a file
4. Navigate to your project folder and select `setup_database.sql`
5. Click **Execute** (the ▶️ play button or press F5)
6. You should see "Query returned successfully" with table information

## Step 5: Verify Setup

In the Query Tool, run:
```sql
SELECT * FROM users;
```
Should return empty table (no rows yet).

## Step 6: Update .env File

Make sure your `.env` file has the correct PostgreSQL password:
```
DB_PASSWORD=your-postgres-password-here
```

## Step 7: Start the Application

Open PowerShell in your project folder and run:

```powershell
# Start both frontend and backend
npm run dev
```

Or run separately in two terminals:

**Terminal 1 (Backend):**
```powershell
npm run server
```

**Terminal 2 (Frontend):**
```powershell
npm start
```

## Step 8: Access the Application

Open your browser to: **http://localhost:3000/login.html**

---

## Troubleshooting

### "Connection to server failed"
- PostgreSQL service might not be running
- In Windows Services, look for "postgresql-x64-[version]" and start it

### "Password authentication failed"
- Wrong password in `.env`
- Update `DB_PASSWORD` to match your PostgreSQL password

### "Database already exists"
- That's fine! Just skip Step 3 and go directly to Step 4

### Can't find Query Tool
- Click on `chatbot_db` first
- Then: Tools menu → Query Tool

---

## What's Next?

After setup:
1. The login page will be available at http://localhost:3000/login.html
2. Google/Apple OAuth won't work yet (need credentials)
3. You can test by creating a user directly in the database:

```sql
INSERT INTO users (email, name, provider, created_at) 
VALUES ('test@example.com', 'Test User', 'email', NOW());
```

Then use email: `test@example.com` to login (password auth is prepared but you'd need to add bcrypt hashing for passwords).

For now, focus on the OAuth login buttons - they'll redirect but won't work until you set up OAuth credentials in the `.env` file.
