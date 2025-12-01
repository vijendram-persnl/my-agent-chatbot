const API_URL = 'http://localhost:3001';

// Check authentication
const token = localStorage.getItem('authToken');
if (!token) {
    window.location.href = 'login.html';
}

// Load current user plan on page load
window.addEventListener('DOMContentLoaded', async () => {
    await loadCurrentPlan();
});

const PLANS = {
    basic: {
        name: 'Basic',
        features: ['general_use'],
        description: 'General Use'
    },
    advance: {
        name: 'Advance',
        features: ['general_use', 'knowledge_base'],
        description: 'General Use, Build Knowledge Base'
    },
    professional: {
        name: 'Professional',
        features: ['general_use', 'knowledge_base', 'transactions'],
        description: 'General Use, Build Knowledge Base, Make Transactions'
    }
};

async function selectPlan(planType) {
    const plan = PLANS[planType];
    
    if (!plan) {
        alert('Invalid plan selected');
        return;
    }

    showLoading();

    try {
        const response = await fetch(`${API_URL}/api/user/plan`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                plan: planType,
                features: plan.features
            })
        });

        const data = await response.json();

        if (response.ok) {
            // Update localStorage with new plan info
            if (data.user) {
                localStorage.setItem('user', JSON.stringify(data.user));
            }
            hideLoading();
            window.location.href = 'chatbot.html';
        } else {
            hideLoading();
            alert(data.message || 'Failed to set plan');
        }
    } catch (error) {
        hideLoading();
        alert('Failed to set plan. Please try again.');
        console.error('Plan selection error:', error);
    }
}

async function skipSelection() {
    // Just go back to chatbot without changing the plan
    window.location.href = 'chatbot.html';
}

function showLoading() {
    document.getElementById('loadingOverlay').classList.remove('hidden');
}

function hideLoading() {
    document.getElementById('loadingOverlay').classList.add('hidden');
}

// Load and mark current plan
async function loadCurrentPlan() {
    try {
        const response = await fetch(`${API_URL}/api/user/plan`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            const currentPlan = data.subscription_plan;
            
            if (currentPlan) {
                // Mark current plan
                const planCards = document.querySelectorAll('.plan-card');
                planCards.forEach(card => {
                    const planType = card.getAttribute('data-plan');
                    const selectBtn = card.querySelector('.select-btn');
                    
                    if (planType === currentPlan) {
                        // Add current plan badge
                        if (!card.querySelector('.current-plan-badge')) {
                            const badge = document.createElement('div');
                            badge.className = 'current-plan-badge';
                            badge.textContent = 'Current Plan';
                            card.appendChild(badge);
                        }
                        
                        // Add checkmark icon to plan header
                        const planHeader = card.querySelector('.plan-header h2');
                        if (planHeader && !planHeader.querySelector('.check-icon')) {
                            const checkIcon = document.createElement('span');
                            checkIcon.className = 'check-icon';
                            checkIcon.textContent = ' ✓';
                            planHeader.appendChild(checkIcon);
                        }
                        
                        // Update button text and style
                        selectBtn.textContent = '✓ Current Plan';
                        selectBtn.disabled = true;
                        selectBtn.style.background = '#28a745';
                        selectBtn.style.cursor = 'not-allowed';
                        selectBtn.style.opacity = '0.8';
                        
                        // Add checkmark to card
                        card.style.border = '3px solid #28a745';
                        card.style.boxShadow = '0 10px 40px rgba(40, 167, 69, 0.3)';
                    } else {
                        // Change button text for other plans
                        const planName = planType.charAt(0).toUpperCase() + planType.slice(1);
                        selectBtn.textContent = `Switch to ${planName}`;
                    }
                });
            }
        }
    } catch (error) {
        console.error('Failed to load current plan:', error);
    }
}
