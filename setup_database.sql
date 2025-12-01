-- ================================================
-- PostgreSQL Setup for Chatbot Application
-- ================================================
-- Run this script in pgAdmin 4 Query Tool
-- ================================================

-- Step 1: Create the database (if running as superuser in postgres database)
-- If you're already in chatbot_db, skip this step
-- CREATE DATABASE chatbot_db;

-- Step 2: Connect to chatbot_db database in pgAdmin before running below

-- ================================================
-- Create users table
-- ================================================
DROP TABLE IF EXISTS chat_history CASCADE;
DROP TABLE IF EXISTS user_sessions CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    google_id VARCHAR(255) UNIQUE,
    apple_id VARCHAR(255) UNIQUE,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    password_hash VARCHAR(255),
    provider VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,
    profile_picture TEXT
);

-- Create indexes on email for faster lookups
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_google_id ON users(google_id) WHERE google_id IS NOT NULL;
CREATE INDEX idx_users_apple_id ON users(apple_id) WHERE apple_id IS NOT NULL;

-- ================================================
-- Create sessions table (for session management)
-- ================================================
CREATE TABLE user_sessions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL
);

CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_token ON user_sessions(session_token);

-- ================================================
-- Create chat history table (for storing conversations)
-- ================================================
CREATE TABLE chat_history (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    sender VARCHAR(10) NOT NULL CHECK (sender IN ('user', 'bot')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for chat history queries
CREATE INDEX idx_chat_history_user_id ON chat_history(user_id);
CREATE INDEX idx_chat_history_created_at ON chat_history(created_at);

-- ================================================
-- Insert a test user (optional)
-- ================================================
-- Uncomment the line below to create a test user
-- INSERT INTO users (email, name, provider, created_at) 
-- VALUES ('test@example.com', 'Test User', 'email', NOW());

-- ================================================
-- Verify tables were created
-- ================================================
SELECT 
    table_name,
    (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as column_count
FROM information_schema.tables t
WHERE table_schema = 'public' 
    AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- ================================================
-- Setup complete!
-- ================================================
-- You can now:
-- 1. Close this window
-- 2. Update your .env file with the correct database password
-- 3. Run: npm run dev
-- ================================================
