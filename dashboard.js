// Dashboard JavaScript with Segment Tracking
class Dashboard {
    constructor() {
        this.segmentTracker = new SegmentTracker();
        this.setupEventListeners();
        this.trackPageView();
        this.simulateUserData();
    }

    setupEventListeners() {
        // Payment actions
        document.getElementById('make-payment')?.addEventListener('click', () => {
            this.handlePaymentAction('make_payment');
        });

        document.getElementById('setup-autopay')?.addEventListener('click', () => {
            this.handlePaymentAction('setup_autopay');
        });

        // Quick actions
        document.getElementById('apply-new-loan')?.addEventListener('click', () => {
            this.handleQuickAction('apply_new_loan', 'Apply for New Loan');
        });

        document.getElementById('refer-friend')?.addEventListener('click', () => {
            this.handleQuickAction('refer_friend', 'Refer a Friend');
        });

        document.getElementById('update-profile')?.addEventListener('click', () => {
            this.handleQuickAction('update_profile', 'Update Profile');
        });

        document.getElementById('contact-support')?.addEventListener('click', () => {
            this.handleQuickAction('contact_support', 'Contact Support');
        });

        // View details
        document.getElementById('view-loan-details')?.addEventListener('click', () => {
            this.handleViewDetails('loan_details');
        });

        document.getElementById('view-payment-history')?.addEventListener('click', () => {
            this.handleViewDetails('payment_history');
        });

        // Logout
        document.getElementById('logout-btn')?.addEventListener('click', () => {
            this.handleLogout();
        });
    }

    handlePaymentAction(actionType) {
        this.segmentTracker.track('Payment Action', {
            action_type: actionType,
            loan_id: 'PL001234',
            payment_amount: 458.00,
            due_date: '2024-12-15'
        });

        if (actionType === 'make_payment') {
            this.showMessage('Payment feature is not available in demo mode', 'info');
        } else if (actionType === 'setup_autopay') {
            this.showMessage('AutoPay setup is not available in demo mode', 'info');
        }
    }

    handleQuickAction(actionType, actionName) {
        this.segmentTracker.track('Quick Action Clicked', {
            action_type: actionType,
            action_name: actionName,
            source: 'dashboard'
        });

        switch (actionType) {
            case 'apply_new_loan':
                // Redirect to application
                window.location.href = 'apply.html';
                break;
            case 'refer_friend':
                this.showReferralModal();
                break;
            case 'update_profile':
                this.showMessage('Profile update is not available in demo mode', 'info');
                break;
            case 'contact_support':
                this.showMessage('Support contact is not available in demo mode', 'info');
                break;
        }
    }

    handleViewDetails(detailType) {
        this.segmentTracker.track('View Details Clicked', {
            detail_type: detailType,
            loan_id: 'PL001234',
            source: 'dashboard'
        });

        this.showMessage(`${detailType.replace('_', ' ')} view is not available in demo mode`, 'info');
    }

    handleLogout() {
        this.segmentTracker.track('Logout', {
            source: 'dashboard',
            session_duration: this.getSessionDuration()
        });

        // Clear any stored data
        sessionStorage.clear();
        localStorage.removeItem('userSession');

        // Redirect to home
        window.location.href = 'index.html';
    }

    showReferralModal() {
        // Create simple referral modal
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        modal.innerHTML = `
            <div class="bg-white rounded-lg p-8 max-w-md mx-4">
                <h3 class="text-xl font-bold mb-4">Refer a Friend</h3>
                <p class="text-gray-600 mb-4">Share SunCredit with friends and earn rewards!</p>
                <div class="bg-gray-100 p-3 rounded-lg mb-4">
                    <p class="text-sm text-gray-600 mb-2">Your referral code:</p>
                    <div class="flex items-center">
                        <code class="bg-white px-3 py-2 rounded flex-1 font-mono">SUNNY123</code>
                        <button class="ml-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700" onclick="navigator.clipboard.writeText('SUNNY123')">
                            Copy
                        </button>
                    </div>
                </div>
                <div class="flex gap-2">
                    <button id="share-referral" class="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
                        Share Link
                    </button>
                    <button id="close-modal" class="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400">
                        Close
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Event listeners for modal
        modal.querySelector('#close-modal').addEventListener('click', () => {
            modal.remove();
        });

        modal.querySelector('#share-referral').addEventListener('click', () => {
            this.segmentTracker.track('Referral Shared', {
                referral_code: 'SUNNY123',
                share_method: 'link'
            });
            modal.remove();
            this.showMessage('Referral link copied to clipboard!', 'success');
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    showMessage(message, type = 'info') {
        // Remove existing message
        const existingMessage = document.querySelector('.dashboard-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // Create message element
        const messageDiv = document.createElement('div');
        messageDiv.className = `dashboard-message fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ${
            type === 'error' ? 'bg-red-500 text-white' :
            type === 'success' ? 'bg-green-500 text-white' :
            'bg-blue-500 text-white'
        }`;
        messageDiv.innerHTML = `
            <div class="flex items-center">
                <span>${message}</span>
                <button class="ml-4 text-white hover:text-gray-200" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        document.body.appendChild(messageDiv);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 5000);
    }

    simulateUserData() {
        // Track user engagement with dashboard elements
        this.segmentTracker.track('Dashboard Loaded', {
            loan_count: 1,
            active_loans: 1,
            account_balance: 8450,
            credit_score: 745,
            account_status: 'excellent',
            payment_history: '100_percent_on_time'
        });

        // Simulate periodic engagement tracking
        let viewTime = 0;
        const trackingInterval = setInterval(() => {
            viewTime += 10;
            if (viewTime % 30 === 0) { // Every 30 seconds
                this.segmentTracker.track('Dashboard Engagement', {
                    time_spent: viewTime,
                    interactions: this.getInteractionCount()
                });
            }
        }, 10000);

        // Clean up on page unload
        window.addEventListener('beforeunload', () => {
            clearInterval(trackingInterval);
            this.segmentTracker.track('Dashboard Exit', {
                total_time_spent: viewTime,
                final_interactions: this.getInteractionCount()
            });
        });
    }

    getInteractionCount() {
        // Simple interaction counter (could be more sophisticated)
        return parseInt(sessionStorage.getItem('dashboardInteractions') || '0');
    }

    incrementInteractionCount() {
        const current = this.getInteractionCount();
        sessionStorage.setItem('dashboardInteractions', (current + 1).toString());
    }

    getSessionDuration() {
        const startTime = sessionStorage.getItem('sessionStart');
        if (startTime) {
            return Math.round((Date.now() - parseInt(startTime)) / 1000);
        }
        return 0;
    }

    trackPageView() {
        // Store session start time
        if (!sessionStorage.getItem('sessionStart')) {
            sessionStorage.setItem('sessionStart', Date.now().toString());
        }

        this.segmentTracker.track('Dashboard Viewed', {
            user_type: 'existing_customer',
            login_method: 'email_password'
        });
    }
}

// Segment Tracker Class
class SegmentTracker {
    constructor() {
        this.initializeTracking();
    }

    initializeTracking() {
        // Track page view
        if (typeof analytics !== 'undefined') {
            analytics.page('Dashboard', {
                title: 'Dashboard - SunCredit',
                url: window.location.href,
                path: window.location.pathname,
                referrer: document.referrer
            });
        }
    }

    track(event, properties = {}) {
        if (typeof analytics !== 'undefined') {
            analytics.track(event, {
                ...properties,
                timestamp: new Date().toISOString(),
                page_url: window.location.href,
                page_title: document.title,
                user_agent: navigator.userAgent
            });
        }
        console.log('Segment Event:', event, properties);
    }

    identify(userId, traits = {}) {
        if (typeof analytics !== 'undefined') {
            analytics.identify(userId, {
                ...traits,
                first_seen: new Date().toISOString(),
                platform: 'web'
            });
        }
        console.log('Segment Identify:', userId, traits);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new Dashboard();
});