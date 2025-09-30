/**
 * Performance Optimization Script for Spanish Water Dog Club Website
 * Handles lazy loading, image optimization, and performance enhancements
 */

(function() {
    'use strict';

    // Performance optimization utilities
    const Performance = {
        // Lazy loading for images
        initLazyLoading: function() {
            // Check if Intersection Observer is supported
            if ('IntersectionObserver' in window) {
                const imageObserver = new IntersectionObserver((entries, observer) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            const img = entry.target;
                            this.loadImage(img);
                            observer.unobserve(img);
                        }
                    });
                }, {
                    rootMargin: '50px 0px',
                    threshold: 0.01
                });

                // Observe all lazy images
                document.querySelectorAll('img[data-src]').forEach(img => {
                    imageObserver.observe(img);
                });
            } else {
                // Fallback for browsers without Intersection Observer
                this.loadAllImages();
            }
        },

        // Load individual image
        loadImage: function(img) {
            const src = img.getAttribute('data-src');
            if (!src) return;

            // Create a new image to preload
            const imageLoader = new Image();
            
            imageLoader.onload = () => {
                img.src = src;
                img.classList.add('loaded');
                img.removeAttribute('data-src');
                
                // Remove lazy loading placeholder
                img.classList.remove('lazy-loading');
                
                // Trigger fade-in animation
                if (img.classList.contains('lazy-image')) {
                    img.style.opacity = '1';
                }
            };

            imageLoader.onerror = () => {
                // Handle image load error
                img.classList.add('error');
                img.alt = 'Image failed to load';
            };

            imageLoader.src = src;
        },

        // Fallback: load all images immediately
        loadAllImages: function() {
            document.querySelectorAll('img[data-src]').forEach(img => {
                this.loadImage(img);
            });
        },

        // Optimize images based on device capabilities
        optimizeImages: function() {
            const images = document.querySelectorAll('img');
            const isHighDPI = window.devicePixelRatio > 1;
            const isSlowConnection = this.isSlowConnection();

            images.forEach(img => {
                // Add loading attribute for native lazy loading support
                if (!img.hasAttribute('loading')) {
                    img.setAttribute('loading', 'lazy');
                }

                // Optimize image quality based on connection speed
                if (isSlowConnection && img.hasAttribute('data-src-low')) {
                    img.setAttribute('data-src', img.getAttribute('data-src-low'));
                } else if (isHighDPI && img.hasAttribute('data-src-2x')) {
                    img.setAttribute('data-src', img.getAttribute('data-src-2x'));
                }
            });
        },

        // Detect slow connection
        isSlowConnection: function() {
            if ('connection' in navigator) {
                const connection = navigator.connection;
                return connection.effectiveType === 'slow-2g' || 
                       connection.effectiveType === '2g' ||
                       connection.saveData === true;
            }
            return false;
        },

        // Preload critical resources
        preloadCriticalResources: function() {
            const criticalImages = document.querySelectorAll('img[data-critical="true"]');
            criticalImages.forEach(img => {
                const src = img.getAttribute('data-src') || img.src;
                if (src) {
                    const link = document.createElement('link');
                    link.rel = 'preload';
                    link.as = 'image';
                    link.href = src;
                    document.head.appendChild(link);
                }
            });
        },

        // Optimize CSS delivery
        optimizeCSS: function() {
            // Load non-critical CSS asynchronously
            const nonCriticalCSS = document.querySelectorAll('link[data-critical="false"]');
            nonCriticalCSS.forEach(link => {
                link.media = 'print';
                link.onload = function() {
                    this.media = 'all';
                };
            });
        },

        // Debounce function for performance
        debounce: function(func, wait, immediate) {
            let timeout;
            return function executedFunction() {
                const context = this;
                const args = arguments;
                const later = function() {
                    timeout = null;
                    if (!immediate) func.apply(context, args);
                };
                const callNow = immediate && !timeout;
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
                if (callNow) func.apply(context, args);
            };
        },

        // Throttle function for scroll events
        throttle: function(func, limit) {
            let inThrottle;
            return function() {
                const args = arguments;
                const context = this;
                if (!inThrottle) {
                    func.apply(context, args);
                    inThrottle = true;
                    setTimeout(() => inThrottle = false, limit);
                }
            };
        },

        // Initialize fade-in animations on scroll
        initScrollAnimations: function() {
            if ('IntersectionObserver' in window) {
                const animationObserver = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('visible');
                        }
                    });
                }, {
                    threshold: 0.1,
                    rootMargin: '0px 0px -50px 0px'
                });

                document.querySelectorAll('.fade-in').forEach(el => {
                    animationObserver.observe(el);
                });
            }
        },

        // Optimize form performance
        optimizeForms: function() {
            const forms = document.querySelectorAll('form');
            forms.forEach(form => {
                // Add loading states
                form.addEventListener('submit', function() {
                    const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
                    if (submitBtn) {
                        submitBtn.classList.add('loading');
                        submitBtn.disabled = true;
                    }
                });

                // Optimize input validation
                const inputs = form.querySelectorAll('input, textarea, select');
                inputs.forEach(input => {
                    const debouncedValidation = this.debounce(() => {
                        if (input.checkValidity()) {
                            input.classList.remove('error');
                            input.classList.add('valid');
                        } else {
                            input.classList.remove('valid');
                            input.classList.add('error');
                        }
                    }, 300);

                    input.addEventListener('input', debouncedValidation);
                });
            });
        },

        // Cache management
        initCaching: function() {
            // Service worker registration for caching
            if ('serviceWorker' in navigator) {
                window.addEventListener('load', () => {
                    navigator.serviceWorker.register('/sw.js')
                        .then(registration => {
                            console.log('SW registered: ', registration);
                        })
                        .catch(registrationError => {
                            console.log('SW registration failed: ', registrationError);
                        });
                });
            }
        },

        // Resource hints
        addResourceHints: function() {
            // DNS prefetch for external domains
            const externalDomains = [
                'fonts.googleapis.com',
                'fonts.gstatic.com',
                'cdnjs.cloudflare.com'
            ];

            externalDomains.forEach(domain => {
                const link = document.createElement('link');
                link.rel = 'dns-prefetch';
                link.href = `//${domain}`;
                document.head.appendChild(link);
            });

            // Preconnect to critical external resources
            const criticalDomains = ['fonts.googleapis.com'];
            criticalDomains.forEach(domain => {
                const link = document.createElement('link');
                link.rel = 'preconnect';
                link.href = `https://${domain}`;
                link.crossOrigin = 'anonymous';
                document.head.appendChild(link);
            });
        },

        // Initialize all performance optimizations
        init: function() {
            // Wait for DOM to be ready
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => {
                    this.runOptimizations();
                });
            } else {
                this.runOptimizations();
            }
        },

        // Run all optimizations
        runOptimizations: function() {
            this.addResourceHints();
            this.preloadCriticalResources();
            this.optimizeImages();
            this.initLazyLoading();
            this.optimizeCSS();
            this.initScrollAnimations();
            this.optimizeForms();
            this.initCaching();

            // Performance monitoring
            this.monitorPerformance();
        },

        // Performance monitoring
        monitorPerformance: function() {
            // Monitor Core Web Vitals
            if ('web-vitals' in window) {
                // This would require the web-vitals library
                // For now, we'll use basic performance API
            }

            // Basic performance monitoring
            window.addEventListener('load', () => {
                setTimeout(() => {
                    const perfData = performance.getEntriesByType('navigation')[0];
                    if (perfData) {
                        console.log('Page Load Time:', perfData.loadEventEnd - perfData.loadEventStart);
                        console.log('DOM Content Loaded:', perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart);
                    }
                }, 0);
            });
        }
    };

    // Initialize performance optimizations
    Performance.init();

    // Expose Performance object globally for debugging
    window.SWDPerformance = Performance;

})();

// Additional utility functions for Hugo integration
(function() {
    'use strict';

    // Hugo-specific optimizations
    const HugoOptimizations = {
        // Optimize Hugo's built-in features
        optimizeHugoFeatures: function() {
            // Optimize search functionality if present
            const searchForm = document.querySelector('#search-form');
            if (searchForm) {
                this.optimizeSearch(searchForm);
            }

            // Optimize pagination
            const pagination = document.querySelector('.pagination');
            if (pagination) {
                this.optimizePagination(pagination);
            }

            // Optimize taxonomy pages
            this.optimizeTaxonomies();
        },

        // Optimize search functionality
        optimizeSearch: function(searchForm) {
            const searchInput = searchForm.querySelector('input[type="search"]');
            if (searchInput) {
                const debouncedSearch = Performance.debounce((query) => {
                    if (query.length > 2) {
                        this.performSearch(query);
                    }
                }, 300);

                searchInput.addEventListener('input', (e) => {
                    debouncedSearch(e.target.value);
                });
            }
        },

        // Perform search (placeholder for actual search implementation)
        performSearch: function(query) {
            // This would integrate with Hugo's search functionality
            console.log('Searching for:', query);
        },

        // Optimize pagination
        optimizePagination: function(pagination) {
            const links = pagination.querySelectorAll('a');
            links.forEach(link => {
                // Preload next page on hover
                link.addEventListener('mouseenter', () => {
                    const prefetchLink = document.createElement('link');
                    prefetchLink.rel = 'prefetch';
                    prefetchLink.href = link.href;
                    document.head.appendChild(prefetchLink);
                }, { once: true });
            });
        },

        // Optimize taxonomy pages
        optimizeTaxonomies: function() {
            const taxonomyFilters = document.querySelectorAll('.taxonomy-filter');
            taxonomyFilters.forEach(filter => {
                filter.addEventListener('change', Performance.debounce(() => {
                    this.filterContent(filter);
                }, 200));
            });
        },

        // Filter content (placeholder)
        filterContent: function(filter) {
            // This would implement client-side filtering
            console.log('Filtering content:', filter.value);
        },

        // Initialize Hugo optimizations
        init: function() {
            document.addEventListener('DOMContentLoaded', () => {
                this.optimizeHugoFeatures();
            });
        }
    };

    // Initialize Hugo optimizations
    HugoOptimizations.init();

})();