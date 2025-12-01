// Chatbot Logic
class Chatbot {
    constructor() {
        this.chatMessages = document.getElementById('chatMessages');
        this.userInput = document.getElementById('userInput');
        this.sendButton = document.getElementById('sendButton');
        
        this.init();
    }

    init() {
        // Event listeners
        this.sendButton.addEventListener('click', () => this.sendMessage());
        this.userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });
    }

    sendMessage() {
        const message = this.userInput.value.trim();
        
        if (message === '') return;

        // Display user message
        this.addMessage(message, 'user');
        
        // Clear input
        this.userInput.value = '';
        
        // Simulate bot thinking
        setTimeout(() => {
            const response = this.generateResponse(message);
            this.addMessage(response, 'bot');
        }, 500);
    }

    addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        
        const prefix = sender === 'bot' ? '<strong>Bot:</strong> ' : '<strong>You:</strong> ';
        messageContent.innerHTML = prefix + this.escapeHtml(text);
        
        messageDiv.appendChild(messageContent);
        this.chatMessages.appendChild(messageDiv);
        
        // Scroll to bottom
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    generateResponse(message) {
        const lowerMessage = message.toLowerCase();
        
        // Simple response logic
        if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
            return "Hello! How can I assist you today?";
        }
        
        if (lowerMessage.includes('how are you')) {
            return "I'm doing great, thank you for asking! How can I help you?";
        }
        
        if (lowerMessage.includes('name')) {
            return "I'm an AI Chatbot created with AWS Amplify. You can call me ChatBot!";
        }
        
        if (lowerMessage.includes('help')) {
            return "I'm here to help! You can ask me questions, have a conversation, or just chat. What would you like to know?";
        }
        
        if (lowerMessage.includes('weather')) {
            return "I don't have real-time weather data yet, but you could integrate a weather API for that functionality!";
        }
        
        if (lowerMessage.includes('time')) {
            const now = new Date();
            return `The current time is ${now.toLocaleTimeString()}.`;
        }
        
        if (lowerMessage.includes('date')) {
            const now = new Date();
            return `Today's date is ${now.toLocaleDateString()}.`;
        }
        
        if (lowerMessage.includes('thank')) {
            return "You're welcome! Is there anything else I can help you with?";
        }
        
        if (lowerMessage.includes('bye') || lowerMessage.includes('goodbye')) {
            return "Goodbye! Have a great day! Feel free to come back anytime.";
        }
        
        if (lowerMessage.includes('joke')) {
            const jokes = [
                "Why don't programmers like nature? It has too many bugs!",
                "Why do programmers prefer dark mode? Because light attracts bugs!",
                "How many programmers does it take to change a light bulb? None, that's a hardware problem!",
                "Why did the programmer quit his job? He didn't get arrays!"
            ];
            return jokes[Math.floor(Math.random() * jokes.length)];
        }
        
        if (lowerMessage.includes('who created you') || lowerMessage.includes('who made you')) {
            return "I was created using AWS Amplify and modern web technologies!";
        }
        
        // Default responses
        const defaultResponses = [
            "That's interesting! Tell me more.",
            "I understand. What else would you like to know?",
            "Thanks for sharing! How can I assist you further?",
            "That's a great question! While I'm a simple chatbot, I'm here to help with basic queries.",
            "I'm still learning! Is there something specific I can help you with?",
            "Interesting! Feel free to ask me about the time, date, or just chat with me!"
        ];
        
        return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    new Chatbot();
    
    // Load user plan information
    await loadUserPlan();
    
    // Reload plan when page becomes visible (user returns from plan selection)
    document.addEventListener('visibilitychange', async () => {
        if (!document.hidden) {
            await loadUserPlan();
        }
    });
    
    // Also reload plan when window gets focus
    window.addEventListener('focus', async () => {
        await loadUserPlan();
    });
    
    // Plan settings button
    const planBtn = document.getElementById('planBtn');
    if (planBtn) {
        planBtn.addEventListener('click', () => {
            window.location.href = 'plan-selection.html';
        });
    }
    
    // Logout functionality
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
            window.location.href = 'login.html';
        });
    }
});

// Load and display user plan
async function loadUserPlan() {
    const planDisplay = document.getElementById('userPlan');
    const featuresDisplay = document.getElementById('planFeatures');
    const token = localStorage.getItem('authToken');
    
    if (!token) return;
    
    try {
        console.log('Fetching latest plan from server...');
        
        // Fetch latest plan from server with cache busting
        const response = await fetch(`http://localhost:3001/api/user/plan?t=${Date.now()}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Cache-Control': 'no-cache'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            const subscription_plan = data.subscription_plan;
            
            console.log('Received plan from server:', subscription_plan);
            
            if (subscription_plan) {
                const planNames = {
                    'basic': 'Basic Plan',
                    'advance': 'Advance Plan',
                    'professional': 'Professional Plan'
                };
                
                const featureDescriptions = {
                    'basic': '✓ General Use',
                    'advance': '✓ General Use • Build Knowledge Base',
                    'professional': '✓ General Use • Build Knowledge Base • Make Transactions'
                };
                
                planDisplay.textContent = planNames[subscription_plan] || 'Ask me anything!';
                if (featuresDisplay) {
                    featuresDisplay.textContent = featureDescriptions[subscription_plan] || '';
                }
                
                console.log('Updated display with:', planNames[subscription_plan]);
                
                // Update localStorage with latest plan info
                const user = JSON.parse(localStorage.getItem('user') || '{}');
                user.subscription_plan = subscription_plan;
                user.plan_features = data.plan_features;
                localStorage.setItem('user', JSON.stringify(user));
            } else {
                console.log('No plan found for user');
                planDisplay.textContent = 'Ask me anything!';
                if (featuresDisplay) {
                    featuresDisplay.textContent = '';
                }
            }
        } else {
            console.error('API response not ok:', response.status);
        }
    } catch (error) {
        console.error('Failed to load user plan:', error);
        // Fallback to localStorage if API fails
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            if (user && user.subscription_plan) {
                const planNames = {
                    'basic': 'Basic Plan',
                    'advance': 'Advance Plan',
                    'professional': 'Professional Plan'
                };
                planDisplay.textContent = planNames[user.subscription_plan] || 'Ask me anything!';
                console.log('Using fallback plan:', user.subscription_plan);
            }
        } catch (e) {
            console.error('Fallback failed:', e);
        }
    }
}
