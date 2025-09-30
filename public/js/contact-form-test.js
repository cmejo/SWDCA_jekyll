/**
 * Contact Form Testing and Validation
 * Test suite for contact form functionality
 */

(function() {
    'use strict';

    // Test contact form functionality
    function testContactForm() {
        console.log('Testing contact form functionality...');
        
        const contactForm = document.getElementById('contactForm');
        if (!contactForm) {
            console.error('Contact form not found');
            return false;
        }

        // Test form elements exist
        const requiredElements = [
            'contact-name',
            'contact-email', 
            'contact-subject',
            'contact-message',
            'contact-privacy',
            'contact-submit'
        ];

        let allElementsFound = true;
        requiredElements.forEach(elementId => {
            const element = document.getElementById(elementId);
            if (!element) {
                console.error(`Required element not found: ${elementId}`);
                allElementsFound = false;
            }
        });

        if (!allElementsFound) {
            return false;
        }

        // Test form validation
        const nameField = document.getElementById('contact-name');
        const emailField = document.getElementById('contact-email');
        const subjectField = document.getElementById('contact-subject');
        const messageField = document.getElementById('contact-message');
        const privacyField = document.getElementById('contact-privacy');

        // Test validation functions
        console.log('Testing field validation...');
        
        // Test empty fields
        nameField.value = '';
        emailField.value = '';
        subjectField.value = '';
        messageField.value = '';
        privacyField.checked = false;

        // Trigger validation
        nameField.dispatchEvent(new Event('blur'));
        emailField.dispatchEvent(new Event('blur'));
        subjectField.dispatchEvent(new Event('blur'));
        messageField.dispatchEvent(new Event('blur'));

        // Check if validation errors appear
        setTimeout(() => {
            const hasErrors = document.querySelectorAll('.is-invalid').length > 0;
            console.log('Validation errors displayed:', hasErrors);
            
            // Test valid input
            nameField.value = 'Test User';
            emailField.value = 'test@example.com';
            subjectField.value = 'general';
            messageField.value = 'This is a test message with enough characters to pass validation.';
            privacyField.checked = true;

            // Trigger validation again
            nameField.dispatchEvent(new Event('blur'));
            emailField.dispatchEvent(new Event('blur'));
            subjectField.dispatchEvent(new Event('blur'));
            messageField.dispatchEvent(new Event('blur'));

            setTimeout(() => {
                const validFields = document.querySelectorAll('.is-valid').length;
                console.log('Valid fields after correct input:', validFields);
                
                // Clear test data
                contactForm.reset();
                console.log('Contact form test completed');
            }, 100);
        }, 100);

        return true;
    }

    // Test accessibility features
    function testAccessibility() {
        console.log('Testing accessibility features...');
        
        const form = document.getElementById('contactForm');
        if (!form) return false;

        // Test ARIA labels
        const requiredFields = form.querySelectorAll('[required]');
        let ariaLabelsPresent = true;
        
        requiredFields.forEach(field => {
            const hasLabel = field.labels && field.labels.length > 0;
            const hasAriaLabel = field.hasAttribute('aria-label') || field.hasAttribute('aria-labelledby');
            const hasAriaDescribedBy = field.hasAttribute('aria-describedby');
            
            if (!hasLabel && !hasAriaLabel) {
                console.warn(`Field ${field.id} missing proper labeling`);
                ariaLabelsPresent = false;
            }
            
            if (!hasAriaDescribedBy) {
                console.warn(`Field ${field.id} missing aria-describedby for error messages`);
            }
        });

        // Test keyboard navigation
        const focusableElements = form.querySelectorAll(
            'input, select, textarea, button, [tabindex]:not([tabindex="-1"])'
        );
        
        console.log(`Found ${focusableElements.length} focusable elements`);
        
        // Test focus indicators
        focusableElements.forEach((element, index) => {
            element.addEventListener('focus', () => {
                const computedStyle = window.getComputedStyle(element, ':focus');
                const hasOutline = computedStyle.outline !== 'none' && computedStyle.outline !== '';
                const hasBoxShadow = computedStyle.boxShadow !== 'none';
                
                if (!hasOutline && !hasBoxShadow) {
                    console.warn(`Element ${element.id || element.tagName} missing focus indicator`);
                }
            });
        });

        return ariaLabelsPresent;
    }

    // Test responsive behavior
    function testResponsive() {
        console.log('Testing responsive behavior...');
        
        const form = document.getElementById('contactForm');
        if (!form) return false;

        // Test mobile viewport
        const originalWidth = window.innerWidth;
        
        // Simulate mobile viewport
        Object.defineProperty(window, 'innerWidth', {
            writable: true,
            configurable: true,
            value: 375
        });
        
        window.dispatchEvent(new Event('resize'));
        
        setTimeout(() => {
            const formStyle = window.getComputedStyle(form);
            const isMobileOptimized = formStyle.padding !== '2rem';
            console.log('Mobile optimization detected:', isMobileOptimized);
            
            // Restore original width
            Object.defineProperty(window, 'innerWidth', {
                writable: true,
                configurable: true,
                value: originalWidth
            });
            
            window.dispatchEvent(new Event('resize'));
        }, 100);

        return true;
    }

    // Run tests when DOM is ready
    document.addEventListener('DOMContentLoaded', function() {
        // Only run tests if in development mode or test parameter is present
        const urlParams = new URLSearchParams(window.location.search);
        const isTestMode = urlParams.get('test') === 'contact' || 
                          window.location.hostname === 'localhost' ||
                          window.location.hostname === '127.0.0.1';
        
        if (isTestMode) {
            console.log('Running contact form tests...');
            
            setTimeout(() => {
                testContactForm();
                testAccessibility();
                testResponsive();
            }, 1000);
        }
    });

    // Export test functions for manual testing
    window.contactFormTests = {
        testContactForm,
        testAccessibility,
        testResponsive
    };
})();