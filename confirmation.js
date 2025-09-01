// Confirmation Page JavaScript with Segment Tracking
class ConfirmationPage {
    constructor() {
        this.segmentTracker = new SegmentTracker();
        this.applicationId = sessionStorage.getItem('applicationId') || this.generateFallbackId();
        
        this.initializePage();
        this.setupEventListeners();
        this.trackPageView();
    }

    initializePage() {
        // Display application details
        document.getElementById('application-id').textContent = this.applicationId;
        document.getElementById('submission-date').textContent = new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        // Clear session storage
        sessionStorage.removeItem('applicationId');
        sessionStorage.removeItem('applicationStartTime');
    }

    setupEventListeners() {
        // Track button clicks
        document.getElementById('check-status-btn')?.addEventListener('click', () => {
            this.segmentTracker.track('Check Status Clicked', {
                application_id: this.applicationId,
                source: 'confirmation_page'
            });
        });

        document.getElementById('back-home-btn')?.addEventListener('click', () => {
            this.segmentTracker.track('Back to Home Clicked', {
                application_id: this.applicationId,
                source: 'confirmation_page'
            });
        });

        // Track additional service clicks
        document.getElementById('debt-consolidation-link')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.segmentTracker.track('Additional Service Clicked', {
                application_id: this.applicationId,
                service_type: 'debt_consolidation',
                service_name: 'Debt Consolidation Calculator'
            });
        });

        document.getElementById('credit-tips-link')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.segmentTracker.track('Additional Service Clicked', {
                application_id: this.applicationId,
                service_type: 'credit_tips',
                service_name: 'Credit Improvement Tips'
            });
        });

        // Newsletter signup
        document.getElementById('newsletter-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleNewsletterSignup();
        });
    }

    handleNewsletterSignup() {
        const email = document.getElementById('newsletter-email').value;
        const submitBtn = document.getElementById('newsletter-submit');
        
        if (!email) return;

        // Disable button and show loading
        submitBtn.disabled = true;
        submitBtn.textContent = 'Subscribing...';

        // Track newsletter signup
        this.segmentTracker.track('Newsletter Signup', {
            application_id: this.applicationId,
            email: email,
            source: 'confirmation_page'
        });

        // Simulate API call
        setTimeout(() => {
            // Show success message
            const form = document.getElementById('newsletter-form');
            form.innerHTML = `
                <div class="flex items-center justify-center text-green-100">
                    <i class="fas fa-check-circle mr-2"></i>
                    <span>Thank you for subscribing!</span>
                </div>
            `;

            // Track successful signup
            this.segmentTracker.track('Newsletter Signup Success', {
                application_id: this.applicationId,
                email: email
            });
        }, 1500);
    }

    trackPageView() {
        // Track application confirmation page view
        this.segmentTracker.track('Application Confirmation Viewed', {
            application_id: this.applicationId,
            page_view_time: new Date().toISOString()
        });

        // Track conversion event
        this.segmentTracker.track('Loan Application Conversion', {
            application_id: this.applicationId,
            conversion_type: 'application_submitted',
            conversion_value: 1,
            currency: 'USD'
        });

        // Set up exit intent tracking
        this.setupExitIntentTracking();
    }

    setupExitIntentTracking() {
        let hasTrackedExit = false;
        
        document.addEventListener('mouseleave', (e) => {
            if (e.clientY < 0 && !hasTrackedExit) {
                hasTrackedExit = true;
                this.segmentTracker.track('Exit Intent', {
                    application_id: this.applicationId,
                    page: 'confirmation',
                    time_on_page: this.getTimeOnPage()
                });
            }
        });

        // Track when user leaves page
        window.addEventListener('beforeunload', () => {
            this.segmentTracker.track('Page Exit', {
                application_id: this.applicationId,
                page: 'confirmation',
                time_on_page: this.getTimeOnPage()
            });
        });
    }

    getTimeOnPage() {
        const startTime = performance.navigation.loadEventEnd;
        return Math.round((Date.now() - startTime) / 1000);
    }

    generateFallbackId() {
        return 'APP-FALLBACK-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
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
            analytics.page('Application Confirmation', {
                title: 'Application Submitted - SunCredit',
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
    new ConfirmationPage();
});