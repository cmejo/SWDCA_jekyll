/**
 * Newsletter Integration System
 * Supports multiple email service providers and handles form submissions
 */

(function() {
    'use strict';
    
    // Configuration for different email services
    const EMAIL_SERVICES = {
        mailchimp: {
            name: 'Mailchimp',
            submitUrl: function(listId, apiKey) {
                return `https://${apiKey.split('-')[1]}.api.mailchimp.com/3.0/lists/${listId}/members`;
            },
            headers: function(apiKey) {
                return {
                    'Authorization': `Basic ${btoa('anystring:' + apiKey)}`,
                    'Content-Type': 'application/json'
                };
            },
            payload: function(email, firstName, lastName) {
                return {
                    email_address: email,
                    status: 'subscribed',
                    merge_fields: {
                        FNAME: firstName || '',
                        LNAME: lastName || ''
                    }
                };
            }
        },
        
        convertkit: {
            name: 'ConvertKit',
            submitUrl: function(formId) {
                return `https://api.convertkit.com/v3/forms/${formId}/subscribe`;
            },
            headers: function() {
                return {
                    'Content-Type': 'application/json'
                };
            },
            payload: function(email, firstName, lastName, apiKey) {
                return {
                    api_key: apiKey,
                    email: email,
                    first_name: firstName || '',
                    last_name: lastName || ''
                };
            }
        },
        
        emailoctopus: {
            name: 'EmailOctopus',
            submitUrl: function(listId) {
                return `https://emailoctopus.com/api/1.6/lists/${listId}/contacts`;
            },
            headers: function() {
                return {
                    'Content-Type': 'application/json'
                };
            },
            payload: function(email, firstName, lastName, apiKey) {
                return {
                    api_key: apiKey,
                    email_address: email,
                    fields: {
                        FirstName: firstName || '',
                        LastName: lastName || ''
                    }
                };
            }
        },
        
        // Fallback for form submission to server endpoint
        custom: {
            name: 'Custom',
            submitUrl: function(endpoint) {
                return endpoint;
            },
            headers: function() {
                return {
                    'Content-Type': 'application/json'
                };
            },
            payload: function(email, firstName, lastName, additionalData) {
                return {
                    email: email,
                    firstName: firstName || '',
                    lastName: lastName || '',
                    source: 'website',
                    timestamp: new Date().toISOString(),
                    ...additionalData
                };
            }
        }
    };
    
    /**
     * Newsletter subscription handler
     */
    class NewsletterHandler {
        constructor(formElement) {
            this.form = formElement;
            this.config = this.getConfig();
            this.init();
        }
        
        /**
         * Get configuration from form data attributes or site config
         */
        getConfig() {
            const form = this.form;
            return {
                service: form.dataset.service || 'custom',
                endpoint: form.dataset.endpoint || '/api/newsletter/subscribe',
                listId: form.dataset.listId || '',
                apiKey: form.dataset.apiKey || '',
                formId: form.dataset.formId || '',
                doubleOptIn: form.dataset.doubleOptIn === 'true',
                redirectUrl: form.dataset.redirectUrl || '',
                trackingEnabled: form.dataset.tracking !== 'false'
            };
        }
        
        /**
         * Initialize form handling
         */
        init() {
            this.form.addEventListener('submit', this.handleSubmit.bind(this));
            this.setupValidation();
            this.setupTracking();
        }
        
        /**
         * Handle form submission
         */
        async handleSubmit(event) {
            event.preventDefault();
            
            if (!this.validateForm()) {
                return;
            }
            
            this.setLoadingState(true);
            
            try {
                const formData = this.getFormData();
                const result = await this.submitToService(formData);
                
                if (result.success) {
                    this.showSuccess(result.message);
                    this.trackConversion('newsletter_signup', formData);
                    this.form.reset();
                    
                    if (this.config.redirectUrl) {
                        setTimeout(() => {
                            window.location.href = this.config.redirectUrl;
                        }, 2000);
                    }
                } else {
                    this.showError(result.message || 'Subscription failed. Please try again.');
                }
            } catch (error) {
                console.error('Newsletter subscription error:', error);
                this.showError('There was a problem with your subscription. Please try again.');
                this.trackError('newsletter_error', error.message);
            } finally {
                this.setLoadingState(false);
            }
        }
        
        /**
         * Get form data
         */
        getFormData() {
            const formData = new FormData(this.form);
            return {
                email: formData.get('email'),
                firstName: formData.get('firstName') || formData.get('first_name') || '',
                lastName: formData.get('lastName') || formData.get('last_name') || '',
                interests: formData.getAll('interests') || [],
                source: 'website',
                page: window.location.pathname,
                referrer: document.referrer
            };
        }
        
        /**
         * Submit to configured email service
         */
        async submitToService(formData) {
            const service = EMAIL_SERVICES[this.config.service];
            if (!service) {
                throw new Error(`Unknown email service: ${this.config.service}`);
            }
            
            let url, headers, payload;
            
            switch (this.config.service) {
                case 'mailchimp':
                    url = service.submitUrl(this.config.listId, this.config.apiKey);
                    headers = service.headers(this.config.apiKey);
                    payload = service.payload(formData.email, formData.firstName, formData.lastName);
                    break;
                    
                case 'convertkit':
                    url = service.submitUrl(this.config.formId);
                    headers = service.headers();
                    payload = service.payload(formData.email, formData.firstName, formData.lastName, this.config.apiKey);
                    break;
                    
                case 'emailoctopus':
                    url = service.submitUrl(this.config.listId);
                    headers = service.headers();
                    payload = service.payload(formData.email, formData.firstName, formData.lastName, this.config.apiKey);
                    break;
                    
                default:
                    url = service.submitUrl(this.config.endpoint);
                    headers = service.headers();
                    payload = service.payload(formData.email, formData.firstName, formData.lastName, {
                        interests: formData.interests,
                        source: formData.source,
                        page: formData.page,
                        referrer: formData.referrer
                    });
            }
            
            const response = await fetch(url, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify(payload)
            });
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
            }
            
            const result = await response.json();
            return {
                success: true,
                message: 'Thank you for subscribing! Please check your email to confirm your subscription.',
                data: result
            };
        }
        
        /**
         * Validate form
         */
        validateForm() {
            const email = this.form.querySelector('input[name="email"]');
            const privacy = this.form.querySelector('input[name="privacy"]');
            let isValid = true;
            
            // Clear previous errors
            this.clearErrors();
            
            // Validate email
            if (!email.value.trim()) {
                this.showFieldError(email, 'Email address is required');
                isValid = false;
            } else if (!this.isValidEmail(email.value)) {
                this.showFieldError(email, 'Please enter a valid email address');
                isValid = false;
            }
            
            // Validate privacy consent
            if (privacy && !privacy.checked) {
                this.showFieldError(privacy, 'You must agree to receive newsletters');
                isValid = false;
            }
            
            // Check honeypot
            const honeypot = this.form.querySelector('input[name="honeypot"]');
            if (honeypot && honeypot.value) {
                // Likely spam
                isValid = false;
            }
            
            return isValid;
        }
        
        /**
         * Setup real-time validation
         */
        setupValidation() {
            const emailInput = this.form.querySelector('input[name="email"]');
            if (emailInput) {
                emailInput.addEventListener('blur', () => {
                    if (emailInput.value && !this.isValidEmail(emailInput.value)) {
                        this.showFieldError(emailInput, 'Please enter a valid email address');
                    } else {
                        this.clearFieldError(emailInput);
                    }
                });
            }
        }
        
        /**
         * Setup tracking
         */
        setupTracking() {
            if (!this.config.trackingEnabled) return;
            
            // Track form view
            this.trackEvent('newsletter_form_view', {
                form_id: this.form.id,
                page: window.location.pathname
            });
        }
        
        /**
         * Validate email format
         */
        isValidEmail(email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(email);
        }
        
        /**
         * Show field error
         */
        showFieldError(field, message) {
            field.classList.add('is-invalid');
            const errorElement = document.getElementById(field.id + '-error') || 
                               field.parentNode.querySelector('.invalid-feedback');
            if (errorElement) {
                errorElement.textContent = message;
                errorElement.style.display = 'block';
            }
        }
        
        /**
         * Clear field error
         */
        clearFieldError(field) {
            field.classList.remove('is-invalid');
            field.classList.add('is-valid');
            const errorElement = document.getElementById(field.id + '-error') || 
                               field.parentNode.querySelector('.invalid-feedback');
            if (errorElement) {
                errorElement.textContent = '';
                errorElement.style.display = 'none';
            }
        }
        
        /**
         * Clear all errors
         */
        clearErrors() {
            const fields = this.form.querySelectorAll('.is-invalid');
            fields.forEach(field => this.clearFieldError(field));
            
            const alerts = this.form.parentNode.querySelectorAll('.alert');
            alerts.forEach(alert => alert.style.display = 'none');
        }
        
        /**
         * Set loading state
         */
        setLoadingState(loading) {
            const submitButton = this.form.querySelector('button[type="submit"]');
            const submitText = submitButton.querySelector('.submit-text');
            const submitLoading = submitButton.querySelector('.submit-loading');
            
            if (loading) {
                submitButton.disabled = true;
                if (submitText) submitText.style.display = 'none';
                if (submitLoading) submitLoading.style.display = 'inline';
            } else {
                submitButton.disabled = false;
                if (submitText) submitText.style.display = 'inline';
                if (submitLoading) submitLoading.style.display = 'none';
            }
        }
        
        /**
         * Show success message
         */
        showSuccess(message) {
            const successAlert = this.form.parentNode.querySelector('.newsletter-success') ||
                               document.getElementById('newsletter-success');
            if (successAlert) {
                successAlert.textContent = message;
                successAlert.style.display = 'block';
                successAlert.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
        
        /**
         * Show error message
         */
        showError(message) {
            const errorAlert = this.form.parentNode.querySelector('.newsletter-error') ||
                             document.getElementById('newsletter-error');
            if (errorAlert) {
                errorAlert.textContent = message;
                errorAlert.style.display = 'block';
                errorAlert.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
        
        /**
         * Track events
         */
        trackEvent(eventName, data) {
            if (!this.config.trackingEnabled) return;
            
            // Google Analytics 4
            if (typeof gtag !== 'undefined') {
                gtag('event', eventName, data);
            }
            
            // Facebook Pixel
            if (typeof fbq !== 'undefined') {
                fbq('track', 'Lead', data);
            }
            
            // Custom tracking
            console.log('Newsletter event:', eventName, data);
        }
        
        /**
         * Track conversion
         */
        trackConversion(eventName, data) {
            this.trackEvent(eventName, {
                ...data,
                value: 1,
                currency: 'USD'
            });
        }
        
        /**
         * Track error
         */
        trackError(eventName, errorMessage) {
            this.trackEvent(eventName, {
                error_message: errorMessage,
                page: window.location.pathname
            });
        }
    }
    
    /**
     * Initialize newsletter forms
     */
    function initNewsletterForms() {
        const forms = document.querySelectorAll('.newsletter-form, form[data-newsletter="true"]');
        forms.forEach(form => {
            new NewsletterHandler(form);
        });
    }
    
    /**
     * Initialize when DOM is ready
     */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initNewsletterForms);
    } else {
        initNewsletterForms();
    }
    
    // Export for manual initialization
    window.NewsletterHandler = NewsletterHandler;
    
})();