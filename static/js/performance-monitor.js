/**
 * Performance Monitoring Dashboard for Spanish Water Dog Club Website
 * Provides insights into site performance and optimization opportunities
 */

(function() {
    'use strict';

    const PerformanceMonitor = {
        // Initialize performance monitoring
        init: function() {
            if (!this.isSupported()) {
                console.warn('Performance monitoring not supported in this browser');
                return;
            }

            this.collectMetrics();
            this.monitorCoreWebVitals();
            this.trackResourceLoading();
            this.monitorUserInteractions();
            
            // Report metrics after page load
            window.addEventListener('load', () => {
                setTimeout(() => {
                    this.generateReport();
                }, 1000);
            });
        },

        // Check if performance APIs are supported
        isSupported: function() {
            return 'performance' in window && 
                   'PerformanceObserver' in window &&
                   'mark' in performance &&
                   'measure' in performance;
        },

        // Collect basic performance metrics
        collectMetrics: function() {
            this.metrics = {
                navigation: {},
                resources: [],
                vitals: {},
                interactions: [],
                errors: []
            };

            // Navigation timing
            const navTiming = performance.getEntriesByType('navigation')[0];
            if (navTiming) {
                this.metrics.navigation = {
                    dnsLookup: navTiming.domainLookupEnd - navTiming.domainLookupStart,
                    tcpConnection: navTiming.connectEnd - navTiming.connectStart,
                    tlsHandshake: navTiming.secureConnectionStart > 0 ? 
                        navTiming.connectEnd - navTiming.secureConnectionStart : 0,
                    request: navTiming.responseStart - navTiming.requestStart,
                    response: navTiming.responseEnd - navTiming.responseStart,
                    domProcessing: navTiming.domContentLoadedEventStart - navTiming.responseEnd,
                    loadEvent: navTiming.loadEventEnd - navTiming.loadEventStart,
                    totalTime: navTiming.loadEventEnd - navTiming.navigationStart,
                    redirectTime: navTiming.redirectEnd - navTiming.redirectStart,
                    cacheHit: navTiming.transferSize === 0 && navTiming.decodedBodySize > 0
                };
            }
        },

        // Monitor Core Web Vitals
        monitorCoreWebVitals: function() {
            // Largest Contentful Paint (LCP)
            new PerformanceObserver((entryList) => {
                const entries = entryList.getEntries();
                const lastEntry = entries[entries.length - 1];
                this.metrics.vitals.lcp = {
                    value: lastEntry.startTime,
                    element: lastEntry.element ? lastEntry.element.tagName : 'unknown',
                    rating: this.rateLCP(lastEntry.startTime)
                };
            }).observe({entryTypes: ['largest-contentful-paint']});

            // First Input Delay (FID)
            new PerformanceObserver((entryList) => {
                const firstInput = entryList.getEntries()[0];
                if (firstInput) {
                    const fid = firstInput.processingStart - firstInput.startTime;
                    this.metrics.vitals.fid = {
                        value: fid,
                        rating: this.rateFID(fid)
                    };
                }
            }).observe({type: 'first-input', buffered: true});

            // Cumulative Layout Shift (CLS)
            let clsValue = 0;
            new PerformanceObserver((entryList) => {
                for (const entry of entryList.getEntries()) {
                    if (!entry.hadRecentInput) {
                        clsValue += entry.value;
                    }
                }
                this.metrics.vitals.cls = {
                    value: clsValue,
                    rating: this.rateCLS(clsValue)
                };
            }).observe({type: 'layout-shift', buffered: true});

            // First Contentful Paint (FCP)
            new PerformanceObserver((entryList) => {
                const entries = entryList.getEntries();
                const fcp = entries.find(entry => entry.name === 'first-contentful-paint');
                if (fcp) {
                    this.metrics.vitals.fcp = {
                        value: fcp.startTime,
                        rating: this.rateFCP(fcp.startTime)
                    };
                }
            }).observe({entryTypes: ['paint']});
        },

        // Track resource loading performance
        trackResourceLoading: function() {
            new PerformanceObserver((entryList) => {
                for (const entry of entryList.getEntries()) {
                    this.metrics.resources.push({
                        name: entry.name,
                        type: this.getResourceType(entry.name),
                        duration: entry.duration,
                        size: entry.transferSize || 0,
                        cached: entry.transferSize === 0 && entry.decodedBodySize > 0,
                        protocol: entry.nextHopProtocol || 'unknown'
                    });
                }
            }).observe({entryTypes: ['resource']});
        },

        // Monitor user interactions
        monitorUserInteractions: function() {
            // Track click interactions
            document.addEventListener('click', (event) => {
                this.metrics.interactions.push({
                    type: 'click',
                    element: event.target.tagName,
                    timestamp: performance.now()
                });
            });

            // Track form submissions
            document.addEventListener('submit', (event) => {
                this.metrics.interactions.push({
                    type: 'form_submit',
                    element: event.target.tagName,
                    timestamp: performance.now()
                });
            });
        },

        // Rate Core Web Vitals
        rateLCP: function(value) {
            if (value <= 2500) return 'good';
            if (value <= 4000) return 'needs-improvement';
            return 'poor';
        },

        rateFID: function(value) {
            if (value <= 100) return 'good';
            if (value <= 300) return 'needs-improvement';
            return 'poor';
        },

        rateCLS: function(value) {
            if (value <= 0.1) return 'good';
            if (value <= 0.25) return 'needs-improvement';
            return 'poor';
        },

        rateFCP: function(value) {
            if (value <= 1800) return 'good';
            if (value <= 3000) return 'needs-improvement';
            return 'poor';
        },

        // Determine resource type
        getResourceType: function(url) {
            if (url.includes('.css')) return 'css';
            if (url.includes('.js')) return 'javascript';
            if (url.match(/\.(jpg|jpeg|png|gif|webp|svg)$/)) return 'image';
            if (url.match(/\.(woff|woff2|ttf|eot)$/)) return 'font';
            return 'other';
        },

        // Generate performance report
        generateReport: function() {
            const report = {
                timestamp: new Date().toISOString(),
                url: window.location.href,
                userAgent: navigator.userAgent,
                connection: this.getConnectionInfo(),
                metrics: this.metrics,
                recommendations: this.generateRecommendations()
            };

            // Log to console for development
            console.group('🚀 Performance Report');
            console.log('Navigation Timing:', this.metrics.navigation);
            console.log('Core Web Vitals:', this.metrics.vitals);
            console.log('Resource Loading:', this.metrics.resources);
            console.log('Recommendations:', report.recommendations);
            console.groupEnd();

            // Store report for potential sending to analytics
            this.lastReport = report;

            // Display performance badge if enabled
            if (this.shouldShowBadge()) {
                this.showPerformanceBadge();
            }

            return report;
        },

        // Get connection information
        getConnectionInfo: function() {
            if ('connection' in navigator) {
                const conn = navigator.connection;
                return {
                    effectiveType: conn.effectiveType,
                    downlink: conn.downlink,
                    rtt: conn.rtt,
                    saveData: conn.saveData
                };
            }
            return null;
        },

        // Generate performance recommendations
        generateRecommendations: function() {
            const recommendations = [];

            // Check LCP
            if (this.metrics.vitals.lcp && this.metrics.vitals.lcp.rating !== 'good') {
                recommendations.push({
                    type: 'lcp',
                    priority: 'high',
                    message: 'Largest Contentful Paint is slow. Consider optimizing images and critical resources.',
                    value: this.metrics.vitals.lcp.value
                });
            }

            // Check FID
            if (this.metrics.vitals.fid && this.metrics.vitals.fid.rating !== 'good') {
                recommendations.push({
                    type: 'fid',
                    priority: 'high',
                    message: 'First Input Delay is high. Consider reducing JavaScript execution time.',
                    value: this.metrics.vitals.fid.value
                });
            }

            // Check CLS
            if (this.metrics.vitals.cls && this.metrics.vitals.cls.rating !== 'good') {
                recommendations.push({
                    type: 'cls',
                    priority: 'medium',
                    message: 'Cumulative Layout Shift is high. Ensure images have dimensions and avoid dynamic content insertion.',
                    value: this.metrics.vitals.cls.value
                });
            }

            // Check resource sizes
            const largeResources = this.metrics.resources.filter(r => r.size > 100000);
            if (largeResources.length > 0) {
                recommendations.push({
                    type: 'resource-size',
                    priority: 'medium',
                    message: `${largeResources.length} resources are larger than 100KB. Consider compression or optimization.`,
                    resources: largeResources.map(r => ({ name: r.name, size: r.size }))
                });
            }

            // Check uncached resources
            const uncachedResources = this.metrics.resources.filter(r => !r.cached);
            if (uncachedResources.length > 5) {
                recommendations.push({
                    type: 'caching',
                    priority: 'low',
                    message: 'Many resources are not cached. Implement better caching strategies.',
                    count: uncachedResources.length
                });
            }

            return recommendations;
        },

        // Check if performance badge should be shown
        shouldShowBadge: function() {
            return localStorage.getItem('swdclub-show-perf-badge') === 'true' ||
                   window.location.search.includes('perf=1');
        },

        // Show performance badge
        showPerformanceBadge: function() {
            const badge = document.createElement('div');
            badge.id = 'performance-badge';
            badge.innerHTML = `
                <div style="position: fixed; top: 10px; right: 10px; background: #333; color: white; padding: 10px; border-radius: 5px; font-size: 12px; z-index: 10000; max-width: 200px;">
                    <strong>Performance</strong><br>
                    LCP: ${this.metrics.vitals.lcp ? Math.round(this.metrics.vitals.lcp.value) + 'ms' : 'N/A'}<br>
                    FID: ${this.metrics.vitals.fid ? Math.round(this.metrics.vitals.fid.value) + 'ms' : 'N/A'}<br>
                    CLS: ${this.metrics.vitals.cls ? this.metrics.vitals.cls.value.toFixed(3) : 'N/A'}<br>
                    <button onclick="this.parentElement.parentElement.remove()" style="background: #666; color: white; border: none; padding: 2px 5px; margin-top: 5px; cursor: pointer;">×</button>
                </div>
            `;
            document.body.appendChild(badge);
        },

        // Export report (for admin use)
        exportReport: function() {
            const report = this.lastReport || this.generateReport();
            const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `performance-report-${Date.now()}.json`;
            a.click();
            URL.revokeObjectURL(url);
        }
    };

    // Initialize performance monitoring
    PerformanceMonitor.init();

    // Expose for admin use
    window.SWDPerformanceMonitor = PerformanceMonitor;

    // Admin commands
    if (window.location.search.includes('admin=1')) {
        console.log('Performance monitoring admin mode enabled');
        console.log('Available commands:');
        console.log('- SWDPerformanceMonitor.generateReport()');
        console.log('- SWDPerformanceMonitor.exportReport()');
        console.log('- localStorage.setItem("swdclub-show-perf-badge", "true") to show performance badge');
    }

})();