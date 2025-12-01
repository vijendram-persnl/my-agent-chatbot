# AI Chatbot - AWS Amplify

A responsive AI chatbot web application with authentication, built for AWS Amplify deployment. Works seamlessly on mobile and desktop browsers.

## 🌟 Features

- 🔐 **User Authentication**
  - Email/Password registration and login
  - Google OAuth (configurable)
  - Apple OAuth (configurable)
  - JWT token-based authentication
  
- 🤖 **Interactive Chatbot**
  - Real-time chat interface
  - Predefined intelligent responses
  - User session management
  
- 📱 **Fully Responsive Design**
  - Mobile-first approach
  - Works on all devices and screen sizes
  
- 🗄️ **PostgreSQL Database**
  - User management
  - Chat history storage
  - Session tracking

## 🛠️ Technologies Used

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **Authentication**: Passport.js, JWT, bcrypt
- **Deployment**: AWS Amplify (ready)

## 📁 Project Structure

```
AmplifyAIChatBotPersonal/
├── login.html              # Login/Signup page
├── chatbot.html            # Main chatbot interface
├── login.css               # Login page styles
├── styles.css              # Chatbot styles
├── auth.js                 # Authentication client logic
├── chatbot.js              # Chatbot logic
├── server.js               # Express backend server
├── setup_database.sql      # PostgreSQL schema
├── package.json            # Dependencies
├── .env                    # Environment variables
├── .env.example            # Environment template
├── QUICK_SETUP.md          # Setup instructions
└── README.md               # This file
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd AmplifyAIChatBotPersonal
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up PostgreSQL database**
   ```bash
   # Create database
   psql -U postgres -c "CREATE DATABASE chatbot_db;"
   
   # Run schema
   psql -U postgres -d chatbot_db -f setup_database.sql
   ```

4. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your database password and secrets
   ```

5. **Run the application**
   ```bash
   # Start backend (Terminal 1)
   npm run server
   
   # Start frontend (Terminal 2)
   npm start
   ```

6. **Access the application**
   - Open: http://localhost:3000/login.html
   - Sign up with email/password
   - Start chatting!

## 🔧 Configuration

### Database Configuration (.env)

```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=chatbot_db
DB_PASSWORD=your-password
DB_PORT=5432
```

### OAuth Setup (Optional)

#### Google OAuth
1. Go to [Google Cloud Console](https://console.developers.google.com/)
2. Create OAuth 2.0 credentials
3. Add redirect URI: `http://localhost:3001/auth/google/callback`
4. Add credentials to `.env`:
   ```env
   GOOGLE_CLIENT_ID=your-client-id
   GOOGLE_CLIENT_SECRET=your-client-secret
   ```

#### Apple OAuth
1. Go to [Apple Developer](https://developer.apple.com/)
2. Create App ID and Service ID
3. Configure Sign in with Apple
4. Add credentials to `.env`

## 📊 Database Schema

- **users**: Stores user accounts (email, OAuth, providers)
- **user_sessions**: Manages active sessions
- **chat_history**: Stores conversation history

## 🎨 Customization

### Adding Chatbot Responses

Edit `chatbot.js` in the `generateResponse()` method:

```javascript
if (lowerMessage.includes('your-keyword')) {
    return "Your custom response";
}
```

### Styling

Modify `styles.css` and `login.css` to customize colors, fonts, and layout.

## 🌐 Deployment to AWS Amplify

### Option 1: Amplify Console (Recommended)

1. Push code to GitHub/GitLab/Bitbucket
2. Go to [AWS Amplify Console](https://console.aws.amazon.com/amplify/)
3. Click "New app" → "Host web app"
4. Connect repository
5. Configure build settings
6. Add environment variables from `.env`
7. Deploy!

### Option 2: Amplify CLI

```bash
npm install -g @aws-amplify/cli
amplify configure
amplify init
amplify add hosting
amplify publish
```

## 📱 Browser Support

- ✅ Chrome (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 🔒 Security Notes

- Change all secrets in `.env` for production
- Use HTTPS in production
- Enable secure cookie flags
- Implement rate limiting
- Add input validation and sanitization

## 📝 License

MIT License - Free to use for learning and personal projects.

## 🤝 Contributing

Contributions are welcome! Feel free to submit pull requests.

## 📞 Support

For detailed setup instructions, see `QUICK_SETUP.md`.

For issues or questions, please open an issue in the repository.
