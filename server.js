require('dotenv').config();
const express = require('express');
const cors = require('cors');
const passport = require('passport');
const session = require('express-session');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const AppleStrategy = require('passport-apple').Strategy;
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3001;

// PostgreSQL connection
const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'chatbot_db',
    password: process.env.DB_PASSWORD || 'postgres',
    port: process.env.DB_PORT || 5432,
});

// Test database connection
pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('Database connection error:', err);
    } else {
        console.log('Database connected successfully');
    }
});

// Middleware
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Set to true in production with HTTPS
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Passport initialization
app.use(passport.initialize());
app.use(passport.session());

// JWT secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-jwt-secret-change-in-production';

// Passport serialization
passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
        done(null, result.rows[0]);
    } catch (error) {
        done(error, null);
    }
});

// Google OAuth Strategy
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: '/auth/google/callback'
    }, async (accessToken, refreshToken, profile, done) => {
        try {
            // Check if user exists
            let result = await pool.query(
                'SELECT * FROM users WHERE google_id = $1',
                [profile.id]
            );

            if (result.rows.length > 0) {
                // User exists
                return done(null, result.rows[0]);
            } else {
                // Create new user
                result = await pool.query(
                    'INSERT INTO users (google_id, email, name, provider, created_at) VALUES ($1, $2, $3, $4, NOW()) RETURNING *',
                    [profile.id, profile.emails[0].value, profile.displayName, 'google']
                );
                return done(null, result.rows[0]);
            }
        } catch (error) {
            return done(error, null);
        }
    }));
}

// Apple OAuth Strategy
if (process.env.APPLE_CLIENT_ID && process.env.APPLE_TEAM_ID) {
    passport.use(new AppleStrategy({
        clientID: process.env.APPLE_CLIENT_ID,
        teamID: process.env.APPLE_TEAM_ID,
        callbackURL: '/auth/apple/callback',
        keyID: process.env.APPLE_KEY_ID,
        privateKeyString: process.env.APPLE_PRIVATE_KEY
    }, async (accessToken, refreshToken, idToken, profile, done) => {
        try {
            // Check if user exists
            let result = await pool.query(
                'SELECT * FROM users WHERE apple_id = $1',
                [profile.id]
            );

            if (result.rows.length > 0) {
                // User exists
                return done(null, result.rows[0]);
            } else {
                // Create new user
                result = await pool.query(
                    'INSERT INTO users (apple_id, email, name, provider, created_at) VALUES ($1, $2, $3, $4, NOW()) RETURNING *',
                    [profile.id, profile.email, profile.name?.firstName || 'Apple User', 'apple']
                );
                return done(null, result.rows[0]);
            }
        } catch (error) {
            return done(error, null);
        }
    }));
}

// Middleware to verify JWT
const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};

// Routes

// Google OAuth routes (only if configured)
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    app.get('/auth/google',
        passport.authenticate('google', { scope: ['profile', 'email'] })
    );

    app.get('/auth/google/callback',
        passport.authenticate('google', { failureRedirect: '/login.html?error=google_auth_failed' }),
        (req, res) => {
            const token = jwt.sign({ userId: req.user.id }, JWT_SECRET, { expiresIn: '7d' });
            res.redirect(`http://localhost:3000/login.html?token=${token}`);
        }
    );
} else {
    app.get('/auth/google', (req, res) => {
        res.redirect('/login.html?error=google_not_configured');
    });
}

// Apple OAuth routes (only if configured)
if (process.env.APPLE_CLIENT_ID && process.env.APPLE_TEAM_ID) {
    app.get('/auth/apple',
        passport.authenticate('apple')
    );

    app.post('/auth/apple/callback',
        passport.authenticate('apple', { failureRedirect: '/login.html?error=apple_auth_failed' }),
        (req, res) => {
            const token = jwt.sign({ userId: req.user.id }, JWT_SECRET, { expiresIn: '7d' });
            res.redirect(`http://localhost:3000/login.html?token=${token}`);
        }
    );
} else {
    app.get('/auth/apple', (req, res) => {
        res.redirect('/login.html?error=apple_not_configured');
    });
}

// Email/Password registration
app.post('/api/auth/register', async (req, res) => {
    const { email, password, name } = req.body;

    try {
        // Check if user already exists
        const existing = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        
        if (existing.rows.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);

        // Create user
        const result = await pool.query(
            'INSERT INTO users (email, name, password_hash, provider, created_at) VALUES ($1, $2, $3, $4, NOW()) RETURNING *',
            [email, name || email.split('@')[0], passwordHash, 'email']
        );

        const user = result.rows[0];
        const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

        res.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                subscription_plan: user.subscription_plan,
                plan_features: user.plan_features
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Email/Password login
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        
        if (result.rows.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const user = result.rows[0];

        if (!user.password_hash) {
            return res.status(401).json({ message: 'Please use OAuth to login' });
        }

        const isValidPassword = await bcrypt.compare(password, user.password_hash);

        if (!isValidPassword) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

        res.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                subscription_plan: user.subscription_plan,
                plan_features: user.plan_features
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get current user
app.get('/api/auth/me', verifyToken, async (req, res) => {
    try {
        const result = await pool.query('SELECT id, email, name, provider, subscription_plan, plan_features FROM users WHERE id = $1', [req.userId]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ user: result.rows[0] });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Set user subscription plan
app.post('/api/user/plan', verifyToken, async (req, res) => {
    const { plan, features } = req.body;

    // Validate plan
    const validPlans = ['basic', 'advance', 'professional'];
    if (!validPlans.includes(plan)) {
        return res.status(400).json({ message: 'Invalid plan' });
    }

    try {
        const result = await pool.query(
            'UPDATE users SET subscription_plan = $1, plan_features = $2 WHERE id = $3 RETURNING id, email, name, provider, subscription_plan, plan_features',
            [plan, JSON.stringify(features), req.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({
            message: 'Plan updated successfully',
            user: result.rows[0]
        });
    } catch (error) {
        console.error('Update plan error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get user subscription plan
app.get('/api/user/plan', verifyToken, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT subscription_plan, plan_features FROM users WHERE id = $1',
            [req.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Get plan error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Verify token
app.get('/api/auth/verify', verifyToken, (req, res) => {
    res.json({ valid: true });
});

// OAuth configuration status
app.get('/api/auth/oauth-status', (req, res) => {
    res.json({
        googleConfigured: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
        appleConfigured: !!(process.env.APPLE_CLIENT_ID && process.env.APPLE_TEAM_ID)
    });
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Server is running' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
