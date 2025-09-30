/**
 * Contact Form Validation and Handling
 * Provides accessible form validation and submission handling
 */

(function() {
    'use strict';

    // Wait for DOM to be ready
    document.addEventListener('DOMContentLoaded', function() {
        const contactForm = document.getElementById('contactForm');
        if (!contactForm) return;

        const submitButton = document.getElementById('contact-submit');
        const submitText = submitButton.querySelector('.submit-text');
        const submitLoading = submitButton.querySelector('.submit-loading');
        const successAlert = document.getElementById('contact-success');
        const errorAlert = document.getElementById('contact-error');

        // Form validation rules
        const validationRules = {
            name: {
                required: true,
                minLength: 2,
                pattern: /^[a-zA-Z\s\-'\.]+$/,
                message: 'Please enter a valid name (letters, spaces, hyphens, apostrophes, and periods only)'
            },
            email: {
                required: true,
                pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Please enter a valid email address'
            },
            subject: {
                required: true,
                message: 'Please select a subject for your message'
            },
            message: {
                required: true,
                minLength: 10,
                maxLength: 2000,
                message: 'Please enter a message between 10 and 2000 characters'
            },
            privacy: {
                required: true,
                message: 'You must agree to the privacy policy to send a message'
            }
        };

        // Validate individual field
        function validateField(field) {
            const fieldName = field.name;
            const fieldValue = field.value.trim();
            const rules = validationRules[fieldName];
            const errorElement = document.getElementById(fieldName + '-error');

            if (!rules) return true;

            let isValid = true;
            let errorMessage = '';

            // Get field label text for better error messages
            const label = field.labels && field.labels[0] ? field.labels[0] : document.querySelector(`label[for="${field.id}"]`);
            const fieldLabel = label ? label.textContent.replace('*', '').trim() : fieldName;

            // Required field validation
            if (rules.required && !fieldValue) {
                isValid = false;
                errorMessage = `${fieldLabel} is required`;
            }
            // Checkbox validation (for privacy)
            else if (field.type === 'checkbox' && rules.required && !field.checked) {
                isValid = false;
                errorMessage = rules.message;
            }
            // Pattern validation
            else if (fieldValue && rules.pattern && !rules.pattern.test(fieldValue)) {
                isValid = false;
                errorMessage = rules.message;
            }
            // Length validation
            else if (fieldValue && rules.minLength && fieldValue.length < rules.minLength) {
                isValid = false;
                errorMessage = `${fieldLabel} must be at least ${rules.minLength} characters`;
            }
            else if (fieldValue && rules.maxLength && fieldValue.length > rules.maxLength) {
                isValid = false;
                errorMessage = `${fieldLabel} must be no more than ${rules.maxLength} characters`;
            }

            // Update field appearance and error message
            if (isValid) {
                field.classList.remove('is-invalid');
                field.classList.add('is-valid');
                field.setAttribute('aria-invalid', 'false');
                if (errorElement) {
                    errorElement.textContent = '';
                    errorElement.setAttribute('aria-live', 'off');
                }
            } else {
                field.classList.remove('is-valid');
                field.classList.add('is-invalid');
                field.setAttribute('aria-invalid', 'true');
                if (errorElement) {
                    errorElement.textContent = errorMessage;
                    errorElement.setAttribute('aria-live', 'polite');
                }
            }

            return isValid;
        }

        // Validate entire form
        function validateForm() {
            const fields = contactForm.querySelectorAll('input[required], select[required], textarea[required]');
            let isFormValid = true;

            fields.forEach(function(field) {
                if (!validateField(field)) {
                    isFormValid = false;
                }
            });

            return isFormValid;
        }

        // Real-time validation on blur
        contactForm.addEventListener('blur', function(e) {
            if (e.target.matches('input, select, textarea')) {
                validateField(e.target);
            }
        }, true);

        // Real-time validation on input for some fields
        contactForm.addEventListener('input', function(e) {
            if (e.target.matches('input[type="email"], textarea')) {
                // Debounce validation for better UX
                clearTimeout(e.target.validationTimeout);
                e.target.validationTimeout = setTimeout(function() {
                    validateField(e.target);
                }, 500);
            }
        });

        // Handle form submission
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();

            // Hide previous alerts
            successAlert.style.display = 'none';
            errorAlert.style.display = 'none';

            // Validate form
            if (!validateForm()) {
                // Focus on first invalid field
                const firstInvalid = contactForm.querySelector('.is-invalid');
                if (firstInvalid) {
                    firstInvalid.focus();
                }
                return;
            }

            // Check honeypot (spam protection)
            const honeypot = contactForm.querySelector('input[name="honeypot"]');
            if (honeypot && honeypot.value) {
                // Likely spam, fail silently
                showError('There was a problem sending your message. Please try again.');
                return;
            }

            // Show loading state
            submitButton.disabled = true;
            submitText.style.display = 'none';
            submitLoading.style.display = 'inline';

            // Prepare form data
            const formData = new FormData(contactForm);
            const formObject = {};
            formData.forEach((value, key) => {
                formObject[key] = value;
            });

            // Add timestamp and user agent for tracking
            formObject.timestamp = new Date().toISOString();
            formObject.userAgent = navigator.userAgent;
            formObject.referrer = document.referrer;

            // Process form submission
            if (window.contactFormProcessor) {
                // Use the contact form processor if available
                window.contactFormProcessor.processContactForm(formObject)
                    .then((result) => {
                        showSuccess();
                        contactForm.reset();
                        resetFormState();
                    })
                    .catch((error) => {
                        console.error('Form submission error:', error);
                        showError(error.message || 'There was a problem sending your message. Please try again or contact us directly.');
                    });
            } else {
                // Fallback to simple simulation
                simulateFormSubmission(formObject)
                    .then(() => {
                        showSuccess();
                        contactForm.reset();
                        resetFormState();
                    })
                    .catch((error) => {
                        console.error('Form submission error:', error);
                        showError('There was a problem sending your message. Please try again or contact us directly.');
                    });
            }
        });

        // Reset form state after submission
        function resetFormState() {
            // Reset form validation states
            const fields = contactForm.querySelectorAll('.is-valid, .is-invalid');
            fields.forEach(function(field) {
                field.classList.remove('is-valid', 'is-invalid');
                field.removeAttribute('aria-invalid');
            });
            
            // Reset button state
            submitButton.disabled = false;
            submitText.style.display = 'inline';
            submitLoading.style.display = 'none';
        }

        // Simulate form submission (replace with actual server endpoint)
        function simulateFormSubmission(formData) {
            return new Promise((resolve, reject) => {
                // Simulate network delay
                setTimeout(() => {
                    // Simulate random success/failure for testing
                    const shouldSucceed = Math.random() > 0.1; // 90% success rate
                    
                    if (shouldSucceed) {
                        // Log form data for development (remove in production)
                        console.log('Form submitted successfully:', formData);
                        resolve();
                    } else {
                        reject(new Error('Simulated server error'));
                    }
                }, 1500 + Math.random() * 1000); // 1.5-2.5 second delay
            });
        }

        // Show success message
        function showSuccess() {
            successAlert.style.display = 'block';
            successAlert.scrollIntoView({ behavior: 'smooth', block: 'center' });
            successAlert.focus();
            successAlert.setAttribute('aria-live', 'polite');
            
            // Announce to screen readers
            const announcement = document.createElement('div');
            announcement.setAttribute('aria-live', 'assertive');
            announcement.setAttribute('aria-atomic', 'true');
            announcement.className = 'sr-only';
            announcement.textContent = 'Your message has been sent successfully. We will get back to you within 2-3 business days.';
            document.body.appendChild(announcement);
            
            setTimeout(() => {
                document.body.removeChild(announcement);
            }, 3000);
        }

        // Show error message
        function showError(message) {
            if (message) {
                const errorText = errorAlert.querySelector('strong').nextSibling;
                if (errorText) {
                    errorText.textContent = ' ' + message;
                }
            }
            errorAlert.style.display = 'block';
            errorAlert.scrollIntoView({ behavior: 'smooth', block: 'center' });
            errorAlert.focus();
            errorAlert.setAttribute('aria-live', 'assertive');
            
            // Reset button state
            submitButton.disabled = false;
            submitText.style.display = 'inline';
            submitLoading.style.display = 'none';
            
            // Announce to screen readers
            const announcement = document.createElement('div');
            announcement.setAttribute('aria-live', 'assertive');
            announcement.setAttribute('aria-atomic', 'true');
            announcement.className = 'sr-only';
            announcement.textContent = 'There was an error sending your message. Please try again or contact us directly.';
            document.body.appendChild(announcement);
            
            setTimeout(() => {
                document.body.removeChild(announcement);
            }, 3000);
        }

        // Handle form reset
        contactForm.addEventListener('reset', function() {
            // Clear validation states
            const fields = contactForm.querySelectorAll('.is-valid, .is-invalid');
            fields.forEach(function(field) {
                field.classList.remove('is-valid', 'is-invalid');
            });
            
            // Clear error messages
            const errorElements = contactForm.querySelectorAll('.invalid-feedback');
            errorElements.forEach(function(element) {
                element.textContent = '';
            });
            
            // Hide alerts
            successAlert.style.display = 'none';
            errorAlert.style.display = 'none';
        });
    });
})();