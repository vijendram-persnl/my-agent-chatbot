// Authentication client-side logic
const API_URL = 'http://localhost:3001';

// Check if user is already logged in
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
});

async function checkAuth() {
    const token = localStorage.getItem('authToken');
    if (token) {
        try {
            const response = await fetch(`${API_URL}/api/auth/verify`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (response.ok) {
                window.location.href = 'chatbot.html';
            } else {
                localStorage.removeItem('authToken');
            }
        } catch (error) {
            console.error('Auth check failed:', error);
        }
    }
}

// Check OAuth configuration status
async function checkOAuthStatus() {
    try {
        const response = await fetch(`${API_URL}/api/auth/oauth-status`);
        const data = await response.json();
        
        // Update button states
        const googleBtn = document.getElementById('googleLogin');
        const appleBtn = document.getElementById('appleLogin');
        
        if (!data.googleConfigured) {
            googleBtn.style.opacity = '0.5';
            googleBtn.style.cursor = 'not-allowed';
            googleBtn.title = 'Google OAuth not configured. Use Sign Up below to create an account.';
        }
        
        if (!data.appleConfigured) {
            appleBtn.style.opacity = '0.5';
            appleBtn.style.cursor = 'not-allowed';
            appleBtn.title = 'Apple OAuth not configured. Use Sign Up below to create an account.';
        }
    } catch (error) {
        console.error('Failed to check OAuth status:', error);
    }
}

// Call on page load
checkOAuthStatus();

// Google Login
document.getElementById('googleLogin').addEventListener('click', async () => {
    showLoading();
    window.location.href = `${API_URL}/auth/google`;
});

// Apple Login
document.getElementById('appleLogin').addEventListener('click', async () => {
    showLoading();
    window.location.href = `${API_URL}/auth/apple`;
});

// Email/Password Login
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    showLoading();
    
    try {
        const response = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            
            // Check if user has a plan selected
            if (!data.user.subscription_plan) {
                window.location.href = 'plan-selection.html';
            } else {
                window.location.href = 'chatbot.html';
            }
        } else {
            hideLoading();
            alert(data.message || 'Login failed');
        }
    } catch (error) {
        hideLoading();
        alert('Login failed. Please ensure the server is running.');
        console.error('Login error:', error);
    }
});

// Handle OAuth callback
const urlParams = new URLSearchParams(window.location.search);
const token = urlParams.get('token');
const error = urlParams.get('error');

if (token) {
    localStorage.setItem('authToken', token);
    // Fetch user info
    fetch(`${API_URL}/api/auth/me`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(res => res.json())
    .then(data => {
        localStorage.setItem('user', JSON.stringify(data.user));
        window.location.href = 'chatbot.html';
    })
    .catch(err => {
        console.error('Failed to fetch user:', err);
        window.location.href = 'chatbot.html';
    });
}

if (error) {
    const errorMessages = {
        'google_not_configured': 'Google OAuth is not configured yet. Please set up credentials in the .env file or use a test account.',
        'apple_not_configured': 'Apple OAuth is not configured yet. Please set up credentials in the .env file or use a test account.',
        'google_auth_failed': 'Google authentication failed. Please try again.',
        'apple_auth_failed': 'Apple authentication failed. Please try again.'
    };
    
    const message = errorMessages[error] || 'Authentication failed: ' + error;
    alert(message);
    hideLoading();
}

// Loading overlay functions
function showLoading() {
    document.getElementById('loadingOverlay').classList.remove('hidden');
}

function hideLoading() {
    document.getElementById('loadingOverlay').classList.add('hidden');
}

// Signup link - switch to signup mode
document.getElementById('signupLink').addEventListener('click', (e) => {
    e.preventDefault();
    
    const form = document.getElementById('loginForm');
    const title = document.querySelector('.login-box h2');
    const subtitle = document.querySelector('.subtitle');
    const submitBtn = document.querySelector('.submit-btn');
    const footerText = document.querySelector('.footer-text');
    
    if (submitBtn.textContent === 'Sign In') {
        // Switch to signup mode
        title.textContent = 'Create Account';
        subtitle.textContent = 'Sign up to get started';
        submitBtn.textContent = 'Sign Up';
        footerText.innerHTML = 'Already have an account? <a href="#" id="signinLink">Sign in</a>';
        
        // Update form submission
        form.onsubmit = handleSignup;
        
        // Add event listener for signin link
        document.getElementById('signinLink').addEventListener('click', (e) => {
            e.preventDefault();
            location.reload();
        });
    }
});

// Handle signup
async function handleSignup(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    if (password.length < 6) {
        alert('Password must be at least 6 characters long');
        return;
    }
    
    showLoading();
    
    try {
        const response = await fetch(`${API_URL}/api/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            
            // New users always go to plan selection
            window.location.href = 'plan-selection.html';
        } else {
            hideLoading();
            alert(data.message || 'Registration failed');
        }
    } catch (error) {
        hideLoading();
        alert('Registration failed. Please ensure the server is running.');
        console.error('Registration error:', error);
    }
}
