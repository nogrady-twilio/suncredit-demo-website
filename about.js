// About Page JavaScript with Segment Tracking
class AboutPage {
    constructor() {
        this.segmentTracker = new SegmentTracker();
        this.setupEventListeners();
        this.trackPageView();
        this.setupScrollTracking();
    }

    setupEventListeners() {
        // CTA buttons
        document.getElementById('about-apply-btn')?.addEventListener('click', () => {
            this.segmentTracker.track('CTA Clicked', {
                cta_type: 'nav_apply',
                cta_text: 'Apply Now',
                button_location: 'navigation',
                source_page: 'about'
            });
        });

        document.getElementById('cta-apply-btn')?.addEventListener('click', () => {
            this.segmentTracker.track('CTA Clicked', {
                cta_type: 'cta_apply',
                cta_text: 'Apply Now - 2 Minutes',
                button_location: 'cta_section',
                source_page: 'about'
            });
        });

        document.getElementById('cta-rates-btn')?.addEventListener('click', () => {
            this.segmentTracker.track('CTA Clicked', {
                cta_type: 'view_rates',
                cta_text: 'View Rates',
                button_location: 'cta_section',
                source_page: 'about'
            });
        });

        // Story interaction
        document.getElementById('read-more-story')?.addEventListener('click', () => {
            this.segmentTracker.track('Story Interaction', {
                action: 'read_more_clicked',
                source_page: 'about'
            });
            this.showStoryModal();
        });

        // Social media links
        document.getElementById('social-facebook')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.handleSocialClick('facebook');
        });

        document.getElementById('social-twitter')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.handleSocialClick('twitter');
        });

        document.getElementById('social-linkedin')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.handleSocialClick('linkedin');
        });

        // Track navigation clicks
        const navLinks = document.querySelectorAll('nav a[href^="#"]');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                const section = link.getAttribute('href').substring(1);
                this.segmentTracker.track('Navigation Click', {
                    section: section,
                    source_page: 'about'
                });
            });
        });
    }

    setupScrollTracking() {
        const sections = ['mission', 'team'];
        const tracked = new Set();

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !tracked.has(entry.target.id)) {
                    tracked.add(entry.target.id);
                    this.segmentTracker.track('Section Viewed', {
                        section_name: entry.target.id,
                        section_title: entry.target.querySelector('h2')?.textContent || entry.target.id,
                        source_page: 'about'
                    });
                }
            });
        }, { threshold: 0.5 });

        sections.forEach(sectionId => {
            const element = document.getElementById(sectionId);
            if (element) observer.observe(element);
        });

        // Track values section view
        const valuesSection = document.querySelector('[class*="Values Section"]') || 
                              document.querySelectorAll('section')[4]; // Approximate values section
        if (valuesSection) {
            observer.observe(valuesSection);
        }
    }

    showStoryModal() {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-lg p-8 max-w-2xl max-h-screen overflow-y-auto">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-2xl font-bold">The Full SunCredit Story</h3>
                    <button id="close-story-modal" class="text-gray-400 hover:text-gray-600">
                        <i class="fas fa-times text-xl"></i>
                    </button>
                </div>
                
                <div class="prose max-w-none">
                    <h4 class="text-lg font-semibold mb-3">The Beginning (2019)</h4>
                    <p class="text-gray-600 mb-4">
                        It all started when our co-founders, John and Maria, both needed personal loans for different reasons. 
                        John was consolidating credit card debt, while Maria needed funds for a home renovation project.
                    </p>
                    
                    <h4 class="text-lg font-semibold mb-3">The Problem</h4>
                    <p class="text-gray-600 mb-4">
                        Both experienced the same frustrations: lengthy application processes, hidden fees, unclear terms, 
                        and poor customer service. Despite their excellent credit scores, they felt like they were being 
                        taken advantage of by traditional lenders.
                    </p>
                    
                    <h4 class="text-lg font-semibold mb-3">The Solution (2020)</h4>
                    <p class="text-gray-600 mb-4">
                        Combining John's financial services expertise with Maria's technology background, they set out to 
                        build a lending platform that would eliminate these pain points. They raised $2M in seed funding 
                        and launched SunCredit in August 2020.
                    </p>
                    
                    <h4 class="text-lg font-semibold mb-3">Growth & Impact</h4>
                    <p class="text-gray-600 mb-4">
                        Within the first year, SunCredit had helped 5,000 customers secure over $50M in loans. By 2022, 
                        we had grown to serve 25,000 customers and had funded over $250M in loans.
                    </p>
                    
                    <h4 class="text-lg font-semibold mb-3">Today & Tomorrow</h4>
                    <p class="text-gray-600 mb-4">
                        Today, SunCredit has helped over 50,000 customers and continues to innovate with new products, 
                        better technology, and expanded accessibility. Our goal is to help 1 million customers by 2030 
                        while maintaining our core values of transparency, speed, and customer-first service.
                    </p>
                </div>
                
                <div class="mt-6 pt-6 border-t">
                    <button id="apply-from-story" class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition mr-4">
                        Apply Now
                    </button>
                    <button id="close-story-modal-2" class="bg-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-400 transition">
                        Close
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Event listeners for modal
        const closeModal = () => {
            modal.remove();
            this.segmentTracker.track('Story Modal Closed', {
                source_page: 'about'
            });
        };

        modal.querySelector('#close-story-modal').addEventListener('click', closeModal);
        modal.querySelector('#close-story-modal-2').addEventListener('click', closeModal);
        
        modal.querySelector('#apply-from-story').addEventListener('click', () => {
            this.segmentTracker.track('CTA Clicked', {
                cta_type: 'story_modal_apply',
                cta_text: 'Apply Now',
                button_location: 'story_modal',
                source_page: 'about'
            });
            window.location.href = 'apply.html';
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });

        // Track modal view
        this.segmentTracker.track('Story Modal Viewed', {
            source_page: 'about'
        });
    }

    handleSocialClick(platform) {
        this.segmentTracker.track('Social Link Clicked', {
            platform: platform,
            source_page: 'about'
        });

        // Show demo message instead of redirecting
        this.showMessage(`${platform} link is not available in demo mode`, 'info');
    }

    showMessage(message, type = 'info') {
        // Remove existing message
        const existingMessage = document.querySelector('.about-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // Create message element
        const messageDiv = document.createElement('div');
        messageDiv.className = `about-message fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ${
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

    trackPageView() {
        this.segmentTracker.track('About Page Viewed', {
            page_url: window.location.href,
            referrer: document.referrer,
            source_page: 'about'
        });

        // Track time spent on page
        let startTime = Date.now();
        window.addEventListener('beforeunload', () => {
            const timeOnPage = Math.round((Date.now() - startTime) / 1000);
            this.segmentTracker.track('Page Time Spent', {
                time_seconds: timeOnPage,
                page_type: 'about',
                source_page: 'about'
            });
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
            analytics.page('About Us', {
                title: 'About Us - SunCredit',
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
    new AboutPage();
});