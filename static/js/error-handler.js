/**
 * Error Handler for Spanish Water Dog Club Website
 * Provides enhanced error reporting and recovery options
 */

(function() {
    'use strict';
    
    // Error tracking and reporting
    var ErrorHandler = {
        
        // Initialize error handling
        init: function() {
            this.setupGlobalErrorHandling();
            this.setupNavigationErrorHandling();
            this.setupFormErrorHandling();
        },
        
        // Global JavaScript error handling
        setupGlobalErrorHandling: function() {
            window.addEventListener('error', function(event) {
                ErrorHandler.logError('JavaScript Error', {
                    message: event.message,
                    filename: event.filename,
                    lineno: event.lineno,
                    colno: event.colno,
                    error: event.error ? event.error.stack : null
                });
            });
            
            window.addEventListener('unhandledrejection', function(event) {
                ErrorHandler.logError('Unhandled Promise Rejection', {
                    reason: event.reason,
                    promise: event.promise
                });
            });
        },
        
        // Navigation error handling
        setupNavigationErrorHandling: function() {
            // Track broken links
            document.addEventListener('click', function(event) {
                var link = event.target.closest('a');
                if (link && link.href) {
                    // Check if it's an internal link
                    if (link.hostname === window.location.hostname) {
                        // Store the referring page for better error context
                        sessionStorage.setItem('errorReferrer', window.location.href);
                    }
                }
            });
        },
        
        // Form error handling
        setupFormErrorHandling: function() {
            document.addEventListener('submit', function(event) {
                var form = event.target;
                if (form.tagName === 'FORM') {
                    // Add form validation and error reporting
                    var requiredFields = form.querySelectorAll('[required]');
                    var hasErrors = false;
                    
                    requiredFields.forEach(function(field) {
                        if (!field.value.trim()) {
                            hasErrors = true;
                            ErrorHandler.showFieldError(field, 'This field is required');
                        }
                    });
                    
                    if (hasErrors) {
                        event.preventDefault();
                        ErrorHandler.logError('Form Validation Error', {
                            form: form.action || form.id || 'unknown',
                            fields: Array.from(requiredFields).map(function(field) {
                                return field.name || field.id;
                            })
                        });
                    }
                }
            });
        },
        
        // Show field-specific error
        showFieldError: function(field, message) {
            // Remove existing error
            var existingError = field.parentNode.querySelector('.field-error');
            if (existingError) {
                existingError.remove();
            }
            
            // Add new error message
            var errorDiv = document.createElement('div');
            errorDiv.className = 'field-error';
            errorDiv.textContent = message;
            errorDiv.style.color = '#dc3545';
            errorDiv.style.fontSize = '14px';
            errorDiv.style.marginTop = '5px';
            
            field.parentNode.appendChild(errorDiv);
            field.style.borderColor = '#dc3545';
            
            // Remove error on input
            field.addEventListener('input', function() {
                if (errorDiv.parentNode) {
                    errorDiv.remove();
                }
                field.style.borderColor = '';
            }, { once: true });
        },
        
        // Log errors for debugging and analytics
        logError: function(type, details) {
            var errorData = {
                type: type,
                details: details,
                timestamp: new Date().toISOString(),
                url: window.location.href,
                userAgent: navigator.userAgent,
                referrer: document.referrer || sessionStorage.getItem('errorReferrer')
            };
            
            // Log to console in development
            if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
                console.error('Error logged:', errorData);
            }
            
            // Send to analytics if available
            if (typeof gtag === 'function') {
                gtag('event', 'exception', {
                    description: type + ': ' + (details.message || JSON.stringify(details)),
                    fatal: false
                });
            }
            
            // Store in local storage for debugging (keep last 10 errors)
            try {
                var storedErrors = JSON.parse(localStorage.getItem('swd_errors') || '[]');
                storedErrors.unshift(errorData);
                storedErrors = storedErrors.slice(0, 10);
                localStorage.setItem('swd_errors', JSON.stringify(storedErrors));
            } catch (e) {
                // Ignore localStorage errors
            }
        },
        
        // Get stored errors for debugging
        getStoredErrors: function() {
            try {
                return JSON.parse(localStorage.getItem('swd_errors') || '[]');
            } catch (e) {
                return [];
            }
        },
        
        // Clear stored errors
        clearStoredErrors: function() {
            try {
                localStorage.removeItem('swd_errors');
            } catch (e) {
                // Ignore localStorage errors
            }
        },
        
        // Show user-friendly error message
        showUserError: function(message, type) {
            type = type || 'error';
            
            var alertDiv = document.createElement('div');
            alertDiv.className = 'alert alert-' + (type === 'error' ? 'danger' : type);
            alertDiv.style.position = 'fixed';
            alertDiv.style.top = '20px';
            alertDiv.style.right = '20px';
            alertDiv.style.zIndex = '9999';
            alertDiv.style.maxWidth = '400px';
            alertDiv.innerHTML = '<button type="button" class="close" aria-label="Close">&times;</button>' + message;
            
            document.body.appendChild(alertDiv);
            
            // Auto-remove after 5 seconds
            setTimeout(function() {
                if (alertDiv.parentNode) {
                    alertDiv.remove();
                }
            }, 5000);
            
            // Manual close
            alertDiv.querySelector('.close').addEventListener('click', function() {
                alertDiv.remove();
            });
        }
    };
    
    // Enhanced 404 page functionality
    var Error404Handler = {
        
        init: function() {
            if (document.body.id === 'error-page' || window.location.pathname === '/404.html') {
                this.setupSmartSearch();
                this.setupURLAnalysis();
                this.trackErrorMetrics();
            }
        },
        
        // Smart search with suggestions
        setupSmartSearch: function() {
            var searchInput = document.getElementById('error-search-input');
            if (!searchInput) return;
            
            // Add search suggestions as user types
            var suggestionsContainer = document.createElement('div');
            suggestionsContainer.className = 'search-suggestions-dropdown';
            suggestionsContainer.style.display = 'none';
            searchInput.parentNode.appendChild(suggestionsContainer);
            
            var searchTimeout;
            searchInput.addEventListener('input', function() {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(function() {
                    Error404Handler.showSearchSuggestions(searchInput.value, suggestionsContainer);
                }, 300);
            });
            
            // Hide suggestions when clicking outside
            document.addEventListener('click', function(event) {
                if (!searchInput.contains(event.target) && !suggestionsContainer.contains(event.target)) {
                    suggestionsContainer.style.display = 'none';
                }
            });
        },
        
        // Show search suggestions
        showSearchSuggestions: function(query, container) {
            if (!query || query.length < 2) {
                container.style.display = 'none';
                return;
            }
            
            var suggestions = [
                'breed standard',
                'health testing',
                'training tips',
                'membership benefits',
                'upcoming events',
                'breeder directory',
                'puppy information',
                'dog shows',
                'water work training',
                'genetic testing'
            ];
            
            var matches = suggestions.filter(function(suggestion) {
                return suggestion.toLowerCase().includes(query.toLowerCase());
            });
            
            if (matches.length === 0) {
                container.style.display = 'none';
                return;
            }
            
            var html = matches.slice(0, 5).map(function(match) {
                return '<div class="suggestion-item" data-query="' + match + '">' + match + '</div>';
            }).join('');
            
            container.innerHTML = html;
            container.style.display = 'block';
            
            // Add click handlers
            container.querySelectorAll('.suggestion-item').forEach(function(item) {
                item.addEventListener('click', function() {
                    var searchInput = document.getElementById('error-search-input');
                    searchInput.value = this.dataset.query;
                    container.style.display = 'none';
                    searchInput.form.submit();
                });
            });
        },
        
        // Enhanced URL analysis
        setupURLAnalysis: function() {
            var currentPath = window.location.pathname;
            var referrer = document.referrer || sessionStorage.getItem('errorReferrer');
            
            // Analyze common navigation patterns
            if (referrer) {
                this.analyzeNavigationPattern(referrer, currentPath);
            }
            
            // Check for seasonal or event-specific URLs
            this.checkSeasonalURLs(currentPath);
        },
        
        // Analyze navigation patterns
        analyzeNavigationPattern: function(referrer, currentPath) {
            // This could be enhanced with actual site analytics
            console.log('Navigation pattern:', referrer, '->', currentPath);
        },
        
        // Check for seasonal URLs that might be temporarily unavailable
        checkSeasonalURLs: function(path) {
            var seasonalPatterns = [
                { pattern: /specialty.*show/i, message: 'Looking for specialty show information? Check our <a href="/events/">events page</a>.' },
                { pattern: /christmas|holiday/i, message: 'Looking for holiday information? Check our <a href="/events/">events page</a> for seasonal activities.' },
                { pattern: /puppy.*available/i, message: 'Looking for available puppies? Visit our <a href="/breeders/">breeder directory</a>.' }
            ];
            
            seasonalPatterns.forEach(function(item) {
                if (item.pattern.test(path)) {
                    var urlAnalysis = document.getElementById('url-analysis');
                    var urlSuggestion = document.getElementById('url-suggestion');
                    if (urlAnalysis && urlSuggestion) {
                        urlSuggestion.innerHTML = item.message;
                        urlAnalysis.style.display = 'block';
                    }
                }
            });
        },
        
        // Track error metrics
        trackErrorMetrics: function() {
            var errorData = {
                path: window.location.pathname,
                referrer: document.referrer,
                timestamp: new Date().toISOString(),
                userAgent: navigator.userAgent
            };
            
            ErrorHandler.logError('404 Page Not Found', errorData);
        }
    };
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            ErrorHandler.init();
            Error404Handler.init();
        });
    } else {
        ErrorHandler.init();
        Error404Handler.init();
    }
    
    // Expose for debugging
    window.SWDErrorHandler = ErrorHandler;
    window.SWD404Handler = Error404Handler;
    
})();