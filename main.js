// Main JavaScript for SunCredit Demo
class SegmentTracker {
    constructor() {
        this.initializeTracking();
    }

    initializeTracking() {
        // Track page view
        if (typeof analytics !== 'undefined') {
            analytics.page('Homepage', {
                title: 'SunCredit - Fast Online Loans',
                url: window.location.href,
                path: window.location.pathname,
                referrer: document.referrer
            });
        }

        // Initialize event listeners
        this.setupEventTracking();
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

    setupEventTracking() {
        // Track CTA button clicks
        document.getElementById('hero-apply-btn')?.addEventListener('click', (e) => {
            this.track('CTA Clicked', {
                cta_type: 'hero_apply',
                cta_text: 'Apply Now - 2 Min Process',
                button_location: 'hero_section'
            });
        });

        document.getElementById('nav-apply-btn')?.addEventListener('click', (e) => {
            this.track('CTA Clicked', {
                cta_type: 'nav_apply',
                cta_text: 'Apply Now',
                button_location: 'navigation'
            });
        });

        document.getElementById('calculator-apply-btn')?.addEventListener('click', (e) => {
            this.track('CTA Clicked', {
                cta_type: 'calculator_apply',
                cta_text: 'Apply for This Loan',
                button_location: 'loan_calculator',
                loan_amount: document.getElementById('loan-amount')?.value,
                loan_term: document.getElementById('loan-term')?.value,
                estimated_payment: document.getElementById('monthly-payment')?.textContent
            });
        });

        document.getElementById('how-it-works-apply-btn')?.addEventListener('click', (e) => {
            this.track('CTA Clicked', {
                cta_type: 'how_it_works_apply',
                cta_text: 'Start Your Application',
                button_location: 'how_it_works_section'
            });
        });

        document.getElementById('check-rates-btn')?.addEventListener('click', (e) => {
            this.track('Interest Expressed', {
                action_type: 'check_rates',
                button_location: 'hero_section'
            });
        });

        // Track calculator interactions
        const loanAmountInput = document.getElementById('loan-amount');
        const amountSlider = document.getElementById('amount-slider');
        const loanTermSelect = document.getElementById('loan-term');

        if (loanAmountInput && amountSlider) {
            let calculatorChangeTimeout;
            const trackCalculatorChange = () => {
                clearTimeout(calculatorChangeTimeout);
                calculatorChangeTimeout = setTimeout(() => {
                    this.track('Loan Calculator Used', {
                        loan_amount: loanAmountInput.value,
                        loan_term: loanTermSelect.value,
                        estimated_payment: document.getElementById('monthly-payment')?.textContent,
                        interaction_type: 'amount_changed'
                    });
                }, 1000);
            };

            loanAmountInput.addEventListener('input', trackCalculatorChange);
            amountSlider.addEventListener('input', trackCalculatorChange);
            loanTermSelect.addEventListener('change', () => {
                this.track('Loan Calculator Used', {
                    loan_amount: loanAmountInput.value,
                    loan_term: loanTermSelect.value,
                    estimated_payment: document.getElementById('monthly-payment')?.textContent,
                    interaction_type: 'term_changed'
                });
            });
        }

        // Track section views
        this.setupScrollTracking();

        // Track mobile menu usage
        document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
            this.track('Mobile Menu Toggled', {
                action: 'menu_opened'
            });
        });
    }

    setupScrollTracking() {
        const sections = ['how-it-works', 'rates'];
        const tracked = new Set();

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !tracked.has(entry.target.id)) {
                    tracked.add(entry.target.id);
                    this.track('Section Viewed', {
                        section_name: entry.target.id,
                        section_title: entry.target.querySelector('h2')?.textContent || entry.target.id
                    });
                }
            });
        }, { threshold: 0.5 });

        sections.forEach(sectionId => {
            const element = document.getElementById(sectionId);
            if (element) observer.observe(element);
        });
    }
}

// Loan Calculator
class LoanCalculator {
    constructor() {
        this.initializeCalculator();
    }

    initializeCalculator() {
        const amountInput = document.getElementById('loan-amount');
        const amountSlider = document.getElementById('amount-slider');
        const termSelect = document.getElementById('loan-term');
        const monthlyPayment = document.getElementById('monthly-payment');
        const totalInterest = document.getElementById('total-interest');

        if (!amountInput || !amountSlider || !termSelect) return;

        // Sync amount input and slider
        amountInput.addEventListener('input', () => {
            amountSlider.value = amountInput.value;
            this.calculatePayment();
        });

        amountSlider.addEventListener('input', () => {
            amountInput.value = amountSlider.value;
            this.calculatePayment();
        });

        termSelect.addEventListener('change', () => {
            this.calculatePayment();
        });

        // Initial calculation
        this.calculatePayment();
    }

    calculatePayment() {
        const amount = parseFloat(document.getElementById('loan-amount').value);
        const term = parseInt(document.getElementById('loan-term').value);
        const monthlyPaymentEl = document.getElementById('monthly-payment');
        const totalInterestEl = document.getElementById('total-interest');

        // Simple interest calculation (for demo purposes)
        // In real implementation, you'd use more complex APR calculations
        const baseRate = 0.0599; // 5.99% base APR
        const monthlyRate = baseRate / 12;
        
        // Calculate monthly payment using loan formula
        const monthlyPayment = (amount * monthlyRate * Math.pow(1 + monthlyRate, term)) / 
                              (Math.pow(1 + monthlyRate, term) - 1);
        
        const totalPayment = monthlyPayment * term;
        const totalInterestAmount = totalPayment - amount;

        if (monthlyPaymentEl) {
            monthlyPaymentEl.textContent = `$${Math.round(monthlyPayment)}`;
        }
        
        if (totalInterestEl) {
            totalInterestEl.textContent = `Total Interest: $${Math.round(totalInterestAmount).toLocaleString()}`;
        }
    }
}

// Mobile Menu Handler
class MobileMenu {
    constructor() {
        this.initializeMobileMenu();
    }

    initializeMobileMenu() {
        const menuBtn = document.getElementById('mobile-menu-btn');
        const mobileMenu = document.getElementById('mobile-menu');

        if (menuBtn && mobileMenu) {
            menuBtn.addEventListener('click', () => {
                mobileMenu.classList.toggle('hidden');
            });

            // Close menu when clicking outside
            document.addEventListener('click', (e) => {
                if (!menuBtn.contains(e.target) && !mobileMenu.contains(e.target)) {
                    mobileMenu.classList.add('hidden');
                }
            });
        }
    }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const tracker = new SegmentTracker();
    const calculator = new LoanCalculator();
    const mobileMenu = new MobileMenu();

    // Store tracker globally for other pages to use
    window.segmentTracker = tracker;

    // Track time on page
    let startTime = Date.now();
    window.addEventListener('beforeunload', () => {
        const timeOnPage = Math.round((Date.now() - startTime) / 1000);
        tracker.track('Page Time Spent', {
            time_seconds: timeOnPage,
            page_type: 'homepage'
        });
    });

    // Track clicks on external links
    document.querySelectorAll('a[href^="http"]').forEach(link => {
        link.addEventListener('click', (e) => {
            tracker.track('External Link Clicked', {
                link_url: link.href,
                link_text: link.textContent.trim()
            });
        });
    });
});

// Utility functions for other pages
window.SunCreditUtils = {
    // Format currency
    formatCurrency: (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    },

    // Validate email
    validateEmail: (email) => {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },

    // Validate phone
    validatePhone: (phone) => {
        const re = /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/;
        return re.test(phone);
    },

    // Generate UUID for tracking
    generateUUID: () => {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }
};