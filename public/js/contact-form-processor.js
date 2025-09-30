/**
 * Contact Form Processor
 * Example implementation for handling contact form submissions
 * This would typically be implemented on the server side
 */

(function() {
    'use strict';

    // Configuration for form processing
    const CONFIG = {
        // Email settings (would be configured on server)
        emailSettings: {
            to: 'info@swdclub.org',
            from: 'website@swdclub.org',
            subject: 'New Contact Form Submission',
            replyTo: null // Will be set to user's email
        },
        
        // Validation settings
        validation: {
            maxMessageLength: 2000,
            minMessageLength: 10,
            allowedSubjects: [
                'general',
                'membership', 
                'breeding',
                'health',
                'events',
                'training',
                'website',
                'other'
            ]
        },
        
        // Security settings
        security: {
            enableHoneypot: true,
            enableRateLimit: true,
            maxSubmissionsPerHour: 5,
            enableCaptcha: false // Could be enabled for additional security
        }
    };

    // Process contact form submission
    function processContactForm(formData) {
        return new Promise((resolve, reject) => {
            try {
                // Step 1: Validate form data
                const validation = validateFormData(formData);
                if (!validation.isValid) {
                    reject(new Error(validation.errors.join(', ')));
                    return;
                }

                // Step 2: Security checks
                const securityCheck = performSecurityChecks(formData);
                if (!securityCheck.passed) {
                    reject(new Error('Security validation failed'));
                    return;
                }

                // Step 3: Sanitize data
                const sanitizedData = sanitizeFormData(formData);

                // Step 4: Format email content
                const emailContent = formatEmailContent(sanitizedData);

                // Step 5: Send email (would be done on server)
                sendEmail(emailContent)
                    .then(() => {
                        // Step 6: Log submission (for analytics/tracking)
                        logSubmission(sanitizedData);
                        resolve({
                            success: true,
                            message: 'Your message has been sent successfully.'
                        });
                    })
                    .catch((error) => {
                        reject(error);
                    });

            } catch (error) {
                reject(error);
            }
        });
    }

    // Validate form data
    function validateFormData(formData) {
        const errors = [];
        
        // Required fields
        if (!formData.name || formData.name.trim().length < 2) {
            errors.push('Name is required and must be at least 2 characters');
        }
        
        if (!formData.email || !isValidEmail(formData.email)) {
            errors.push('Valid email address is required');
        }
        
        if (!formData.subject || !CONFIG.validation.allowedSubjects.includes(formData.subject)) {
            errors.push('Please select a valid subject');
        }
        
        if (!formData.message || formData.message.trim().length < CONFIG.validation.minMessageLength) {
            errors.push(`Message must be at least ${CONFIG.validation.minMessageLength} characters`);
        }
        
        if (formData.message && formData.message.length > CONFIG.validation.maxMessageLength) {
            errors.push(`Message must be no more than ${CONFIG.validation.maxMessageLength} characters`);
        }
        
        if (!formData.privacy) {
            errors.push('You must agree to the privacy policy');
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    // Perform security checks
    function performSecurityChecks(formData) {
        // Honeypot check
        if (CONFIG.security.enableHoneypot && formData.honeypot) {
            console.warn('Honeypot triggered - possible spam');
            return { passed: false, reason: 'honeypot' };
        }

        // Rate limiting (would be implemented with server-side storage)
        if (CONFIG.security.enableRateLimit) {
            const submissions = getRecentSubmissions();
            if (submissions.length >= CONFIG.security.maxSubmissionsPerHour) {
                console.warn('Rate limit exceeded');
                return { passed: false, reason: 'rate_limit' };
            }
        }

        // Content filtering (basic spam detection)
        const spamIndicators = [
            /\b(viagra|cialis|casino|lottery|winner)\b/i,
            /\b(click here|act now|limited time)\b/i,
            /http[s]?:\/\/[^\s]{3,}/g // Multiple URLs
        ];

        const messageContent = (formData.message || '').toLowerCase();
        for (const pattern of spamIndicators) {
            if (pattern.test(messageContent)) {
                console.warn('Spam content detected');
                return { passed: false, reason: 'spam_content' };
            }
        }

        return { passed: true };
    }

    // Sanitize form data
    function sanitizeFormData(formData) {
        return {
            name: sanitizeString(formData.name),
            email: sanitizeEmail(formData.email),
            phone: sanitizeString(formData.phone || ''),
            subject: formData.subject,
            message: sanitizeString(formData.message),
            timestamp: formData.timestamp || new Date().toISOString(),
            userAgent: formData.userAgent || '',
            referrer: formData.referrer || ''
        };
    }

    // Format email content
    function formatEmailContent(data) {
        const subjectMap = {
            'general': 'General Information',
            'membership': 'Membership Inquiry',
            'breeding': 'Breeding Questions',
            'health': 'Health Information',
            'events': 'Events and Shows',
            'training': 'Training Resources',
            'website': 'Website Issues',
            'other': 'Other'
        };

        return {
            to: CONFIG.emailSettings.to,
            from: CONFIG.emailSettings.from,
            replyTo: data.email,
            subject: `${CONFIG.emailSettings.subject} - ${subjectMap[data.subject]}`,
            html: generateEmailHTML(data),
            text: generateEmailText(data)
        };
    }

    // Generate HTML email content
    function generateEmailHTML(data) {
        return `
            <h2>New Contact Form Submission</h2>
            <table style="border-collapse: collapse; width: 100%;">
                <tr>
                    <td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">Name:</td>
                    <td style="border: 1px solid #ddd; padding: 8px;">${escapeHtml(data.name)}</td>
                </tr>
                <tr>
                    <td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">Email:</td>
                    <td style="border: 1px solid #ddd; padding: 8px;"><a href="mailto:${escapeHtml(data.email)}">${escapeHtml(data.email)}</a></td>
                </tr>
                ${data.phone ? `
                <tr>
                    <td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">Phone:</td>
                    <td style="border: 1px solid #ddd; padding: 8px;">${escapeHtml(data.phone)}</td>
                </tr>
                ` : ''}
                <tr>
                    <td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">Subject:</td>
                    <td style="border: 1px solid #ddd; padding: 8px;">${escapeHtml(data.subject)}</td>
                </tr>
                <tr>
                    <td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">Submitted:</td>
                    <td style="border: 1px solid #ddd; padding: 8px;">${new Date(data.timestamp).toLocaleString()}</td>
                </tr>
            </table>
            
            <h3>Message:</h3>
            <div style="border: 1px solid #ddd; padding: 15px; background-color: #f9f9f9;">
                ${escapeHtml(data.message).replace(/\n/g, '<br>')}
            </div>
            
            <hr>
            <p style="font-size: 12px; color: #666;">
                <strong>Technical Information:</strong><br>
                User Agent: ${escapeHtml(data.userAgent)}<br>
                Referrer: ${escapeHtml(data.referrer)}
            </p>
        `;
    }

    // Generate plain text email content
    function generateEmailText(data) {
        return `
New Contact Form Submission

Name: ${data.name}
Email: ${data.email}
${data.phone ? `Phone: ${data.phone}\n` : ''}Subject: ${data.subject}
Submitted: ${new Date(data.timestamp).toLocaleString()}

Message:
${data.message}

---
Technical Information:
User Agent: ${data.userAgent}
Referrer: ${data.referrer}
        `.trim();
    }

    // Utility functions
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    function sanitizeString(str) {
        if (!str) return '';
        return str.trim().replace(/[<>]/g, '');
    }

    function sanitizeEmail(email) {
        if (!email) return '';
        return email.trim().toLowerCase();
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function getRecentSubmissions() {
        // In a real implementation, this would check server-side storage
        // For demo purposes, we'll use localStorage
        const key = 'contact_submissions';
        const submissions = JSON.parse(localStorage.getItem(key) || '[]');
        const oneHourAgo = Date.now() - (60 * 60 * 1000);
        
        return submissions.filter(submission => submission.timestamp > oneHourAgo);
    }

    function logSubmission(data) {
        // Log submission for analytics (would be done on server)
        console.log('Contact form submission logged:', {
            timestamp: data.timestamp,
            subject: data.subject,
            hasPhone: !!data.phone
        });

        // For demo purposes, store in localStorage
        const key = 'contact_submissions';
        const submissions = JSON.parse(localStorage.getItem(key) || '[]');
        submissions.push({
            timestamp: Date.now(),
            subject: data.subject
        });
        
        // Keep only last 10 submissions
        if (submissions.length > 10) {
            submissions.splice(0, submissions.length - 10);
        }
        
        localStorage.setItem(key, JSON.stringify(submissions));
    }

    // Mock email sending function (would be replaced with actual email service)
    function sendEmail(emailContent) {
        return new Promise((resolve, reject) => {
            // Simulate email sending delay
            setTimeout(() => {
                // In a real implementation, this would use an email service
                // like SendGrid, Mailgun, or AWS SES
                console.log('Email would be sent:', emailContent);
                
                // Simulate occasional failures for testing
                if (Math.random() > 0.95) {
                    reject(new Error('Email service temporarily unavailable'));
                } else {
                    resolve();
                }
            }, 500);
        });
    }

    // Export for use in contact form
    window.contactFormProcessor = {
        processContactForm,
        CONFIG
    };

})();