// Application Form JavaScript with Segment Tracking
class LoanApplicationForm {
    constructor() {
        this.currentStep = 1;
        this.totalSteps = 4;
        this.formData = {};
        this.segmentTracker = new SegmentTracker();
        
        this.initializeForm();
        this.setupEventListeners();
        this.trackApplicationStart();
    }

    initializeForm() {
        // Sync loan amount input and slider
        const amountInput = document.getElementById('loan-amount-apply');
        const amountSlider = document.getElementById('loan-amount-slider');
        
        if (amountInput && amountSlider) {
            amountInput.addEventListener('input', () => {
                amountSlider.value = amountInput.value;
                this.calculatePayment();
            });
            
            amountSlider.addEventListener('input', () => {
                amountInput.value = amountSlider.value;
                this.calculatePayment();
            });
            
            // Initial calculation
            this.calculatePayment();
        }

        // Auto-format phone number
        const phoneInput = document.getElementById('phone');
        if (phoneInput) {
            phoneInput.addEventListener('input', this.formatPhoneNumber);
        }

        // Auto-format SSN
        const ssnInput = document.getElementById('ssn');
        if (ssnInput) {
            ssnInput.addEventListener('input', this.formatSSN);
        }
    }

    setupEventListeners() {
        // Next buttons
        document.getElementById('next-step-1')?.addEventListener('click', () => this.nextStep(1));
        document.getElementById('next-step-2')?.addEventListener('click', () => this.nextStep(2));
        document.getElementById('next-step-3')?.addEventListener('click', () => this.nextStep(3));
        
        // Previous buttons
        document.getElementById('prev-step-2')?.addEventListener('click', () => this.prevStep(2));
        document.getElementById('prev-step-3')?.addEventListener('click', () => this.prevStep(3));
        document.getElementById('prev-step-4')?.addEventListener('click', () => this.prevStep(4));
        
        // Form submission
        document.getElementById('loan-application-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitApplication();
        });

        // Track field interactions for Segment
        this.setupFieldTracking();
    }

    setupFieldTracking() {
        // Track when users interact with important fields
        const trackableFields = [
            { id: 'loan-amount-apply', event: 'Loan Amount Changed', type: 'loan_details' },
            { id: 'loan-term-apply', event: 'Loan Term Selected', type: 'loan_details' },
            { id: 'loan-purpose', event: 'Loan Purpose Selected', type: 'loan_details' },
            { id: 'email', event: 'Email Entered', type: 'personal_info' },
            { id: 'phone', event: 'Phone Entered', type: 'personal_info' },
            { id: 'annual-income', event: 'Income Entered', type: 'employment_info' },
            { id: 'employment-status', event: 'Employment Status Selected', type: 'employment_info' }
        ];

        trackableFields.forEach(field => {
            const element = document.getElementById(field.id);
            if (element) {
                element.addEventListener('blur', () => {
                    if (element.value) {
                        this.segmentTracker.track(field.event, {
                            field_id: field.id,
                            field_type: field.type,
                            field_value: field.type === 'personal_info' ? '[REDACTED]' : element.value,
                            step: this.currentStep
                        });
                    }
                });
            }
        });
    }

    nextStep(fromStep) {
        if (!this.validateStep(fromStep)) {
            return;
        }

        this.collectStepData(fromStep);
        
        // Track step completion
        this.segmentTracker.track('Application Step Completed', {
            step_number: fromStep,
            step_name: this.getStepName(fromStep),
            completion_time: new Date().toISOString(),
            ...this.getStepData(fromStep)
        });

        this.currentStep = fromStep + 1;
        this.showStep(this.currentStep);
        this.updateProgress();

        // Track step started
        this.segmentTracker.track('Application Step Started', {
            step_number: this.currentStep,
            step_name: this.getStepName(this.currentStep)
        });

        // Update review section if moving to step 4
        if (this.currentStep === 4) {
            this.updateReviewSection();
        }

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    prevStep(fromStep) {
        this.segmentTracker.track('Application Step Back', {
            from_step: fromStep,
            to_step: fromStep - 1,
            step_name: this.getStepName(fromStep - 1)
        });

        this.currentStep = fromStep - 1;
        this.showStep(this.currentStep);
        this.updateProgress();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    validateStep(step) {
        const requiredFields = this.getRequiredFieldsForStep(step);
        let isValid = true;
        
        requiredFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            const errorContainer = field?.parentElement.querySelector('.error-message');
            
            // Remove existing error
            if (errorContainer) {
                errorContainer.remove();
            }
            
            if (!field || !field.value.trim()) {
                this.showFieldError(field, 'This field is required');
                isValid = false;
            } else if (fieldId === 'email' && !this.validateEmail(field.value)) {
                this.showFieldError(field, 'Please enter a valid email address');
                isValid = false;
            } else if (fieldId === 'phone' && !this.validatePhone(field.value)) {
                this.showFieldError(field, 'Please enter a valid phone number');
                isValid = false;
            }
        });

        if (!isValid) {
            this.segmentTracker.track('Application Validation Error', {
                step_number: step,
                step_name: this.getStepName(step),
                error_type: 'required_fields_missing'
            });
        }

        return isValid;
    }

    showFieldError(field, message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message text-red-500 text-sm mt-1';
        errorDiv.textContent = message;
        field.parentElement.appendChild(errorDiv);
        field.classList.add('border-red-500');
        
        // Remove error styling when user starts typing
        field.addEventListener('input', () => {
            field.classList.remove('border-red-500');
            const error = field.parentElement.querySelector('.error-message');
            if (error) error.remove();
        });
    }

    getRequiredFieldsForStep(step) {
        const requiredFields = {
            1: ['loan-amount-apply', 'loan-term-apply', 'loan-purpose'],
            2: ['first-name', 'last-name', 'email', 'phone', 'dob', 'ssn', 'address', 'city', 'state', 'zip', 'housing-status'],
            3: ['employment-status', 'annual-income'],
            4: ['consent-credit-check', 'terms-agreement']
        };
        return requiredFields[step] || [];
    }

    collectStepData(step) {
        const stepData = {};
        const fields = this.getRequiredFieldsForStep(step);
        
        fields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                stepData[fieldId] = field.type === 'checkbox' ? field.checked : field.value;
            }
        });
        
        this.formData[`step${step}`] = stepData;
    }

    getStepData(step) {
        const stepData = this.formData[`step${step}`] || {};
        
        // Return sanitized data for tracking (remove sensitive info)
        const sanitizedData = { ...stepData };
        delete sanitizedData.ssn;
        delete sanitizedData.dob;
        
        return sanitizedData;
    }

    showStep(step) {
        // Hide all steps
        for (let i = 1; i <= this.totalSteps; i++) {
            const stepElement = document.getElementById(`step-${i}`);
            if (stepElement) {
                stepElement.classList.remove('active');
            }
        }
        
        // Show current step
        const currentStepElement = document.getElementById(`step-${step}`);
        if (currentStepElement) {
            currentStepElement.classList.add('active');
        }
    }

    updateProgress() {
        const progressBar = document.getElementById('progress-bar');
        const currentStepSpan = document.getElementById('current-step');
        const progressPercentage = (this.currentStep / this.totalSteps) * 100;
        
        if (progressBar) {
            progressBar.style.width = `${progressPercentage}%`;
        }
        
        if (currentStepSpan) {
            currentStepSpan.textContent = this.currentStep;
        }

        // Update step indicators
        for (let i = 1; i <= this.totalSteps; i++) {
            const indicator = document.querySelectorAll('.step-indicator')[i - 1];
            if (indicator) {
                indicator.classList.remove('active', 'completed');
                if (i < this.currentStep) {
                    indicator.classList.add('completed');
                } else if (i === this.currentStep) {
                    indicator.classList.add('active');
                }
            }
        }
    }

    updateReviewSection() {
        // Update loan summary
        document.getElementById('review-amount').textContent = `$${parseInt(document.getElementById('loan-amount-apply').value).toLocaleString()}`;
        document.getElementById('review-term').textContent = `${document.getElementById('loan-term-apply').value} months`;
        document.getElementById('review-purpose').textContent = document.getElementById('loan-purpose').selectedOptions[0]?.text || '';
        
        // Update personal info
        document.getElementById('review-name').textContent = `${document.getElementById('first-name').value} ${document.getElementById('last-name').value}`;
        document.getElementById('review-email').textContent = document.getElementById('email').value;
        document.getElementById('review-phone').textContent = document.getElementById('phone').value;
        document.getElementById('review-address').textContent = `${document.getElementById('address').value}, ${document.getElementById('city').value}, ${document.getElementById('state').value} ${document.getElementById('zip').value}`;
        
        // Update employment info
        document.getElementById('review-employment').textContent = document.getElementById('employment-status').selectedOptions[0]?.text || '';
        document.getElementById('review-income').textContent = `$${parseInt(document.getElementById('annual-income').value || 0).toLocaleString()}`;
        document.getElementById('review-employer').textContent = document.getElementById('employer-name').value || 'Not specified';
        document.getElementById('review-job-title').textContent = document.getElementById('job-title').value || 'Not specified';
    }

    calculatePayment() {
        const amount = parseFloat(document.getElementById('loan-amount-apply')?.value || 0);
        const term = parseInt(document.getElementById('loan-term-apply')?.value || 24);
        const paymentElement = document.getElementById('estimated-payment');
        
        if (amount > 0 && term > 0) {
            const baseRate = 0.0599; // 5.99% base APR
            const monthlyRate = baseRate / 12;
            const monthlyPayment = (amount * monthlyRate * Math.pow(1 + monthlyRate, term)) / 
                                  (Math.pow(1 + monthlyRate, term) - 1);
            
            if (paymentElement) {
                paymentElement.textContent = `$${Math.round(monthlyPayment)}/month`;
            }
        }
    }

    submitApplication() {
        // Collect final step data
        this.collectStepData(4);
        
        // Generate application ID
        const applicationId = this.generateApplicationId();
        
        // Track application submission
        this.segmentTracker.track('Loan Application Submitted', {
            application_id: applicationId,
            loan_amount: document.getElementById('loan-amount-apply').value,
            loan_term: document.getElementById('loan-term-apply').value,
            loan_purpose: document.getElementById('loan-purpose').value,
            employment_status: document.getElementById('employment-status').value,
            annual_income: document.getElementById('annual-income').value,
            marketing_consent: document.getElementById('consent-marketing').checked,
            submission_time: new Date().toISOString(),
            form_completion_time: this.calculateCompletionTime()
        });

        // Identify user for future tracking
        this.segmentTracker.identify(applicationId, {
            email: document.getElementById('email').value,
            firstName: document.getElementById('first-name').value,
            lastName: document.getElementById('last-name').value,
            phone: document.getElementById('phone').value,
            state: document.getElementById('state').value,
            zipCode: document.getElementById('zip').value,
            employmentStatus: document.getElementById('employment-status').value,
            loanPurpose: document.getElementById('loan-purpose').value,
            applicationStatus: 'submitted',
            leadScore: this.calculateLeadScore()
        });

        // Store application ID for redirect
        sessionStorage.setItem('applicationId', applicationId);
        
        // Redirect to confirmation page
        window.location.href = 'confirmation.html';
    }

    generateApplicationId() {
        return 'APP-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    calculateCompletionTime() {
        const startTime = sessionStorage.getItem('applicationStartTime');
        if (startTime) {
            return Math.round((Date.now() - parseInt(startTime)) / 1000);
        }
        return null;
    }

    calculateLeadScore() {
        let score = 50; // Base score
        
        const income = parseInt(document.getElementById('annual-income').value || 0);
        const loanAmount = parseInt(document.getElementById('loan-amount-apply').value || 0);
        const employmentStatus = document.getElementById('employment-status').value;
        
        // Income-based scoring
        if (income >= 100000) score += 30;
        else if (income >= 75000) score += 20;
        else if (income >= 50000) score += 10;
        else if (income >= 30000) score += 5;
        
        // Debt-to-income ratio approximation
        if (loanAmount / income < 0.1) score += 15;
        else if (loanAmount / income < 0.2) score += 10;
        else if (loanAmount / income < 0.3) score += 5;
        
        // Employment stability
        if (employmentStatus === 'full-time') score += 15;
        else if (employmentStatus === 'part-time') score += 5;
        else if (employmentStatus === 'self-employed') score += 10;
        
        return Math.min(100, score);
    }

    getStepName(step) {
        const stepNames = {
            1: 'Loan Details',
            2: 'Personal Information',
            3: 'Employment Information',
            4: 'Review and Submit'
        };
        return stepNames[step] || `Step ${step}`;
    }

    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    validatePhone(phone) {
        const re = /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/;
        return re.test(phone);
    }

    formatPhoneNumber(e) {
        const value = e.target.value.replace(/\D/g, '');
        if (value.length >= 6) {
            e.target.value = `(${value.slice(0, 3)}) ${value.slice(3, 6)}-${value.slice(6, 10)}`;
        } else if (value.length >= 3) {
            e.target.value = `(${value.slice(0, 3)}) ${value.slice(3)}`;
        } else {
            e.target.value = value;
        }
    }

    formatSSN(e) {
        const value = e.target.value.replace(/\D/g, '');
        if (value.length >= 5) {
            e.target.value = `${value.slice(0, 3)}-${value.slice(3, 5)}-${value.slice(5, 9)}`;
        } else if (value.length >= 3) {
            e.target.value = `${value.slice(0, 3)}-${value.slice(3)}`;
        } else {
            e.target.value = value;
        }
    }

    trackApplicationStart() {
        // Store start time
        sessionStorage.setItem('applicationStartTime', Date.now().toString());
        
        // Track application started
        this.segmentTracker.track('Loan Application Started', {
            page_url: window.location.href,
            referrer: document.referrer,
            start_time: new Date().toISOString()
        });
    }
}

// Segment Tracker Class (reused from main.js)
class SegmentTracker {
    constructor() {
        this.initializeTracking();
    }

    initializeTracking() {
        // Track page view
        if (typeof analytics !== 'undefined') {
            analytics.page('Loan Application', {
                title: 'Apply for Your Loan - SunCredit',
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
    new LoanApplicationForm();
});