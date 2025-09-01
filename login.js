// Login Page JavaScript with Segment Tracking
class LoginPage {
    constructor() {
        this.segmentTracker = new SegmentTracker();
        this.setupEventListeners();
        this.trackPageView();
    }

    setupEventListeners() {
        // Form submission
        document.getElementById('login-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Password toggle
        document.getElementById('toggle-password')?.addEventListener('click', this.togglePassword);

        // Forgot password
        document.getElementById('forgot-password-link')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.handleForgotPassword();
        });

        // Social logins
        document.getElementById('google-login')?.addEventListener('click', () => {
            this.handleSocialLogin('google');
        });

        document.getElementById('facebook-login')?.addEventListener('click', () => {
            this.handleSocialLogin('facebook');
        });

        // Create account link
        document.getElementById('create-account-link')?.addEventListener('click', () => {
            this.segmentTracker.track('Create Account Clicked', {
                source: 'login_page'
            });
        });

        // Track email input
        document.getElementById('email')?.addEventListener('blur', (e) => {
            if (e.target.value) {
                this.segmentTracker.track('Email Entered', {
                    source: 'login_page',
                    email_domain: e.target.value.split('@')[1] || 'unknown'
                });
            }
        });
    }

    handleLogin() {
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('remember-me').checked;
        const submitBtn = document.getElementById('login-submit');

        if (!email || !password) {
            this.showError('Please fill in all fields');
            return;
        }

        // Track login attempt
        this.segmentTracker.track('Login Attempted', {
            email_domain: email.split('@')[1] || 'unknown',
            remember_me: rememberMe,
            login_method: 'email_password'
        });

        // Show loading state
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Signing in...';

        // Simulate login process
        setTimeout(() => {
            // For demo purposes, always "succeed"
            this.segmentTracker.track('Login Successful', {
                email_domain: email.split('@')[1] || 'unknown',
                remember_me: rememberMe,
                login_method: 'email_password'
            });

            // Identify the user
            this.segmentTracker.identify(email, {
                email: email,
                login_method: 'email_password',
                last_login: new Date().toISOString(),
                account_type: 'customer'
            });

            // Redirect to dashboard
            window.location.href = 'dashboard.html';
        }, 2000);
    }

    handleSocialLogin(provider) {
        this.segmentTracker.track('Social Login Attempted', {
            provider: provider,
            source: 'login_page'
        });

        // Show demo message
        this.showMessage(`${provider} login is not available in demo mode`, 'info');
    }

    handleForgotPassword() {
        this.segmentTracker.track('Forgot Password Clicked', {
            source: 'login_page'
        });

        // Show demo message
        this.showMessage('Password reset is not available in demo mode', 'info');
    }

    togglePassword() {
        const passwordInput = document.getElementById('password');
        const toggleBtn = document.getElementById('toggle-password');
        const icon = toggleBtn.querySelector('i');

        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        } else {
            passwordInput.type = 'password';
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    }

    showError(message) {
        this.showMessage(message, 'error');
    }

    showMessage(message, type = 'info') {
        // Remove existing message
        const existingMessage = document.querySelector('.login-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // Create message element
        const messageDiv = document.createElement('div');
        messageDiv.className = `login-message p-3 rounded-lg text-sm mb-4 ${
            type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' :
            type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' :
            'bg-blue-50 text-blue-700 border border-blue-200'
        }`;
        messageDiv.textContent = message;

        // Insert message
        const form = document.getElementById('login-form');
        form.insertBefore(messageDiv, form.firstChild);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 5000);
    }

    trackPageView() {
        this.segmentTracker.track('Login Page Viewed', {
            page_url: window.location.href,
            referrer: document.referrer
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
            analytics.page('Login', {
                title: 'Account Login - SunCredit',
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
    new LoginPage();
});