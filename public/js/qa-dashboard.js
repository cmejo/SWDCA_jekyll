/**
 * Quality Assurance Dashboard for Spanish Water Dog Club Website
 * Combines all validation tools into a unified dashboard
 */

(function() {
    'use strict';
    
    var QADashboard = {
        isVisible: false,
        results: {},
        
        // Initialize QA Dashboard
        init: function() {
            this.createDashboard();
            this.bindEvents();
            this.runAllChecks();
        },
        
        // Create dashboard UI
        createDashboard: function() {
            var dashboard = document.createElement('div');
            dashboard.id = 'qa-dashboard';
            dashboard.innerHTML = `
                <div class="qa-header">
                    <h3>🔍 Quality Assurance Dashboard</h3>
                    <div class="qa-controls">
                        <button id="qa-refresh" class="qa-btn qa-btn-primary">Refresh All</button>
                        <button id="qa-export" class="qa-btn qa-btn-secondary">Export Report</button>
                        <button id="qa-close" class="qa-btn qa-btn-close">×</button>
                    </div>
                </div>
                
                <div class="qa-content">
                    <div class="qa-summary">
                        <div class="qa-score-card">
                            <div class="qa-score" id="qa-overall-score">--</div>
                            <div class="qa-score-label">Overall Score</div>
                        </div>
                        <div class="qa-stats">
                            <div class="qa-stat">
                                <span class="qa-stat-value" id="qa-errors">--</span>
                                <span class="qa-stat-label">Errors</span>
                            </div>
                            <div class="qa-stat">
                                <span class="qa-stat-value" id="qa-warnings">--</span>
                                <span class="qa-stat-label">Warnings</span>
                            </div>
                            <div class="qa-stat">
                                <span class="qa-stat-value" id="qa-info">--</span>
                                <span class="qa-stat-label">Info</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="qa-sections">
                        <div class="qa-section" id="content-validation">
                            <h4>📝 Content Validation</h4>
                            <div class="qa-status qa-loading">Running checks...</div>
                            <div class="qa-details"></div>
                        </div>
                        
                        <div class="qa-section" id="link-checking">
                            <h4>🔗 Link Checking</h4>
                            <div class="qa-status qa-loading">Checking links...</div>
                            <div class="qa-details"></div>
                        </div>
                        
                        <div class="qa-section" id="image-optimization">
                            <h4>🖼️ Image Optimization</h4>
                            <div class="qa-status qa-loading">Analyzing images...</div>
                            <div class="qa-details"></div>
                        </div>
                        
                        <div class="qa-section" id="seo-analysis">
                            <h4>🎯 SEO Analysis</h4>
                            <div class="qa-status qa-loading">Analyzing SEO...</div>
                            <div class="qa-details"></div>
                        </div>
                        
                        <div class="qa-section" id="accessibility-check">
                            <h4>♿ Accessibility</h4>
                            <div class="qa-status qa-loading">Checking accessibility...</div>
                            <div class="qa-details"></div>
                        </div>
                        
                        <div class="qa-section" id="performance-check">
                            <h4>⚡ Performance</h4>
                            <div class="qa-status qa-loading">Measuring performance...</div>
                            <div class="qa-details"></div>
                        </div>
                    </div>
                </div>
            `;
            
            document.body.appendChild(dashboard);
            this.addDashboardCSS();
        },
        
        // Add CSS for dashboard
        addDashboardCSS: function() {
            if (document.getElementById('qa-dashboard-css')) return;
            
            var style = document.createElement('style');
            style.id = 'qa-dashboard-css';
            style.textContent = `
                #qa-dashboard {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    width: 400px;
                    max-height: 80vh;
                    background: white;
                    border: 1px solid #ddd;
                    border-radius: 8px;
                    box-shadow: 0 4px 20px rgba(0,0,0,0.15);
                    z-index: 10000;
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    font-size: 14px;
                    overflow: hidden;
                    transform: translateX(420px);
                    transition: transform 0.3s ease;
                }
                
                #qa-dashboard.visible {
                    transform: translateX(0);
                }
                
                .qa-header {
                    background: #007cba;
                    color: white;
                    padding: 15px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                
                .qa-header h3 {
                    margin: 0;
                    font-size: 16px;
                }
                
                .qa-controls {
                    display: flex;
                    gap: 8px;
                }
                
                .qa-btn {
                    padding: 6px 12px;
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 12px;
                    transition: background-color 0.2s;
                }
                
                .qa-btn-primary {
                    background: rgba(255,255,255,0.2);
                    color: white;
                }
                
                .qa-btn-primary:hover {
                    background: rgba(255,255,255,0.3);
                }
                
                .qa-btn-secondary {
                    background: rgba(255,255,255,0.1);
                    color: white;
                }
                
                .qa-btn-secondary:hover {
                    background: rgba(255,255,255,0.2);
                }
                
                .qa-btn-close {
                    background: rgba(255,255,255,0.1);
                    color: white;
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 18px;
                    line-height: 1;
                }
                
                .qa-btn-close:hover {
                    background: rgba(255,255,255,0.2);
                }
                
                .qa-content {
                    max-height: calc(80vh - 60px);
                    overflow-y: auto;
                }
                
                .qa-summary {
                    padding: 20px;
                    border-bottom: 1px solid #eee;
                    display: flex;
                    align-items: center;
                    gap: 20px;
                }
                
                .qa-score-card {
                    text-align: center;
                }
                
                .qa-score {
                    font-size: 36px;
                    font-weight: bold;
                    color: #28a745;
                }
                
                .qa-score.warning {
                    color: #ffc107;
                }
                
                .qa-score.error {
                    color: #dc3545;
                }
                
                .qa-score-label {
                    font-size: 12px;
                    color: #666;
                    margin-top: 5px;
                }
                
                .qa-stats {
                    display: flex;
                    gap: 15px;
                }
                
                .qa-stat {
                    text-align: center;
                }
                
                .qa-stat-value {
                    display: block;
                    font-size: 20px;
                    font-weight: bold;
                    color: #333;
                }
                
                .qa-stat-label {
                    font-size: 11px;
                    color: #666;
                    text-transform: uppercase;
                }
                
                .qa-section {
                    padding: 15px 20px;
                    border-bottom: 1px solid #f0f0f0;
                }
                
                .qa-section:last-child {
                    border-bottom: none;
                }
                
                .qa-section h4 {
                    margin: 0 0 10px 0;
                    font-size: 14px;
                    color: #333;
                }
                
                .qa-status {
                    padding: 8px 12px;
                    border-radius: 4px;
                    font-size: 12px;
                    margin-bottom: 10px;
                }
                
                .qa-loading {
                    background: #e3f2fd;
                    color: #1976d2;
                }
                
                .qa-success {
                    background: #e8f5e8;
                    color: #2e7d32;
                }
                
                .qa-warning {
                    background: #fff3e0;
                    color: #f57c00;
                }
                
                .qa-error {
                    background: #ffebee;
                    color: #c62828;
                }
                
                .qa-details {
                    font-size: 12px;
                    color: #666;
                }
                
                .qa-details ul {
                    margin: 5px 0;
                    padding-left: 20px;
                }
                
                .qa-details li {
                    margin-bottom: 3px;
                }
                
                .qa-toggle {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: #007cba;
                    color: white;
                    border: none;
                    border-radius: 50%;
                    width: 50px;
                    height: 50px;
                    cursor: pointer;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.2);
                    z-index: 9999;
                    font-size: 20px;
                    transition: all 0.3s ease;
                }
                
                .qa-toggle:hover {
                    background: #005a8b;
                    transform: scale(1.1);
                }
                
                .qa-toggle.hidden {
                    display: none;
                }
                
                @media (max-width: 768px) {
                    #qa-dashboard {
                        width: calc(100vw - 40px);
                        right: 20px;
                        left: 20px;
                        transform: translateY(-100vh);
                    }
                    
                    #qa-dashboard.visible {
                        transform: translateY(0);
                    }
                }
            `;
            
            document.head.appendChild(style);
        },
        
        // Bind dashboard events
        bindEvents: function() {
            var self = this;
            
            // Close button
            document.getElementById('qa-close').addEventListener('click', function() {
                self.hide();
            });
            
            // Refresh button
            document.getElementById('qa-refresh').addEventListener('click', function() {
                self.runAllChecks();
            });
            
            // Export button
            document.getElementById('qa-export').addEventListener('click', function() {
                self.exportReport();
            });
            
            // Escape key to close
            document.addEventListener('keydown', function(e) {
                if (e.key === 'Escape' && self.isVisible) {
                    self.hide();
                }
            });
        },
        
        // Show dashboard
        show: function() {
            document.getElementById('qa-dashboard').classList.add('visible');
            this.isVisible = true;
        },
        
        // Hide dashboard
        hide: function() {
            document.getElementById('qa-dashboard').classList.remove('visible');
            this.isVisible = false;
        },
        
        // Toggle dashboard visibility
        toggle: function() {
            if (this.isVisible) {
                this.hide();
            } else {
                this.show();
            }
        },
        
        // Run all quality checks
        runAllChecks: function() {
            var self = this;
            
            // Reset results
            this.results = {};
            
            // Run content validation
            if (window.ContentValidator) {
                setTimeout(function() {
                    ContentValidator.init();
                    self.updateContentValidation();
                }, 100);
            }
            
            // Run link checking
            if (window.LinkChecker) {
                setTimeout(function() {
                    LinkChecker.checkAllLinks();
                    self.updateLinkChecking();
                }, 500);
            }
            
            // Run image optimization
            if (window.ImageOptimizer) {
                setTimeout(function() {
                    ImageOptimizer.checkAllImages();
                    self.updateImageOptimization();
                }, 1000);
            }
            
            // Run SEO analysis
            setTimeout(function() {
                self.runSEOAnalysis();
            }, 1500);
            
            // Run accessibility check
            setTimeout(function() {
                self.runAccessibilityCheck();
            }, 2000);
            
            // Run performance check
            setTimeout(function() {
                self.runPerformanceCheck();
            }, 2500);
            
            // Update summary after all checks
            setTimeout(function() {
                self.updateSummary();
            }, 3000);
        },
        
        // Update content validation section
        updateContentValidation: function() {
            var results = window.ContentValidationResults;
            if (!results) return;
            
            var section = document.getElementById('content-validation');
            var status = section.querySelector('.qa-status');
            var details = section.querySelector('.qa-details');
            
            var totalIssues = results.summary.totalErrors + results.summary.totalWarnings;
            
            if (results.summary.totalErrors > 0) {
                status.className = 'qa-status qa-error';
                status.textContent = `${results.summary.totalErrors} errors, ${results.summary.totalWarnings} warnings`;
            } else if (results.summary.totalWarnings > 0) {
                status.className = 'qa-status qa-warning';
                status.textContent = `${results.summary.totalWarnings} warnings`;
            } else {
                status.className = 'qa-status qa-success';
                status.textContent = 'All checks passed';
            }
            
            details.innerHTML = `
                <div>Score: ${results.summary.score}/100</div>
                <div>Total issues: ${totalIssues}</div>
            `;
            
            this.results.contentValidation = results.summary;
        },
        
        // Update link checking section
        updateLinkChecking: function() {
            setTimeout(() => {
                var results = window.LinkCheckResults;
                if (!results) return;
                
                var section = document.getElementById('link-checking');
                var status = section.querySelector('.qa-status');
                var details = section.querySelector('.qa-details');
                
                if (results.summary.broken > 0) {
                    status.className = 'qa-status qa-error';
                    status.textContent = `${results.summary.broken} broken links found`;
                } else {
                    status.className = 'qa-status qa-success';
                    status.textContent = 'All links working';
                }
                
                details.innerHTML = `
                    <div>Total links: ${results.summary.total}</div>
                    <div>Working: ${results.summary.working}</div>
                    <div>Broken: ${results.summary.broken}</div>
                    <div>Success rate: ${Math.round(results.summary.successRate)}%</div>
                `;
                
                this.results.linkChecking = results.summary;
                this.updateSummary();
            }, 2000);
        },
        
        // Update image optimization section
        updateImageOptimization: function() {
            setTimeout(() => {
                var results = window.ImageOptimizationResults;
                if (!results) return;
                
                var section = document.getElementById('image-optimization');
                var status = section.querySelector('.qa-status');
                var details = section.querySelector('.qa-details');
                
                var totalIssues = results.summary.oversizedCount + results.summary.missingAltCount + results.summary.unoptimizedCount;
                
                if (totalIssues > 0) {
                    status.className = 'qa-status qa-warning';
                    status.textContent = `${totalIssues} optimization issues`;
                } else {
                    status.className = 'qa-status qa-success';
                    status.textContent = 'Images well optimized';
                }
                
                details.innerHTML = `
                    <div>Total images: ${results.summary.totalImages}</div>
                    <div>Oversized: ${results.summary.oversizedCount}</div>
                    <div>Missing alt: ${results.summary.missingAltCount}</div>
                    <div>Total size: ${results.summary.totalSizeFormatted}</div>
                `;
                
                this.results.imageOptimization = results.summary;
                this.updateSummary();
            }, 2000);
        },
        
        // Run SEO analysis
        runSEOAnalysis: function() {
            var seoScore = 100;
            var issues = [];
            
            // Check basic SEO elements
            if (!document.querySelector('title')) {
                issues.push('Missing title tag');
                seoScore -= 20;
            }
            
            if (!document.querySelector('meta[name="description"]')) {
                issues.push('Missing meta description');
                seoScore -= 15;
            }
            
            if (!document.querySelector('h1')) {
                issues.push('Missing H1 tag');
                seoScore -= 15;
            }
            
            if (!document.querySelector('link[rel="canonical"]')) {
                issues.push('Missing canonical URL');
                seoScore -= 10;
            }
            
            var section = document.getElementById('seo-analysis');
            var status = section.querySelector('.qa-status');
            var details = section.querySelector('.qa-details');
            
            if (seoScore >= 90) {
                status.className = 'qa-status qa-success';
                status.textContent = 'SEO optimized';
            } else if (seoScore >= 70) {
                status.className = 'qa-status qa-warning';
                status.textContent = 'SEO needs improvement';
            } else {
                status.className = 'qa-status qa-error';
                status.textContent = 'SEO issues found';
            }
            
            details.innerHTML = `
                <div>SEO Score: ${seoScore}/100</div>
                <div>Issues: ${issues.length}</div>
                ${issues.length > 0 ? '<ul><li>' + issues.join('</li><li>') + '</li></ul>' : ''}
            `;
            
            this.results.seoAnalysis = { score: seoScore, issues: issues.length };
        },
        
        // Run accessibility check
        runAccessibilityCheck: function() {
            var a11yScore = 100;
            var issues = [];
            
            // Check for images without alt text
            var imagesWithoutAlt = document.querySelectorAll('img:not([alt])').length;
            if (imagesWithoutAlt > 0) {
                issues.push(`${imagesWithoutAlt} images without alt text`);
                a11yScore -= imagesWithoutAlt * 5;
            }
            
            // Check for form inputs without labels
            var unlabeledInputs = 0;
            document.querySelectorAll('input, select, textarea').forEach(function(input) {
                if (input.type === 'hidden' || input.type === 'submit') return;
                
                var hasLabel = input.id && document.querySelector(`label[for="${input.id}"]`) ||
                              input.closest('label') ||
                              input.hasAttribute('aria-label') ||
                              input.hasAttribute('aria-labelledby');
                
                if (!hasLabel) unlabeledInputs++;
            });
            
            if (unlabeledInputs > 0) {
                issues.push(`${unlabeledInputs} form inputs without labels`);
                a11yScore -= unlabeledInputs * 10;
            }
            
            var section = document.getElementById('accessibility-check');
            var status = section.querySelector('.qa-status');
            var details = section.querySelector('.qa-details');
            
            if (a11yScore >= 90) {
                status.className = 'qa-status qa-success';
                status.textContent = 'Accessibility compliant';
            } else if (a11yScore >= 70) {
                status.className = 'qa-status qa-warning';
                status.textContent = 'Accessibility issues';
            } else {
                status.className = 'qa-status qa-error';
                status.textContent = 'Major accessibility issues';
            }
            
            details.innerHTML = `
                <div>A11y Score: ${Math.max(0, a11yScore)}/100</div>
                <div>Issues: ${issues.length}</div>
                ${issues.length > 0 ? '<ul><li>' + issues.join('</li><li>') + '</li></ul>' : ''}
            `;
            
            this.results.accessibility = { score: Math.max(0, a11yScore), issues: issues.length };
        },
        
        // Run performance check
        runPerformanceCheck: function() {
            var perfScore = 100;
            var metrics = {};
            
            if ('performance' in window) {
                var navigation = performance.getEntriesByType('navigation')[0];
                if (navigation) {
                    var loadTime = navigation.loadEventEnd - navigation.loadEventStart;
                    metrics.loadTime = Math.round(loadTime);
                    
                    if (loadTime > 3000) {
                        perfScore -= 30;
                    } else if (loadTime > 2000) {
                        perfScore -= 15;
                    }
                }
                
                // Check for large resources
                var resources = performance.getEntriesByType('resource');
                var largeResources = resources.filter(r => r.transferSize > 500000).length;
                if (largeResources > 0) {
                    perfScore -= largeResources * 10;
                }
                metrics.largeResources = largeResources;
            }
            
            var section = document.getElementById('performance-check');
            var status = section.querySelector('.qa-status');
            var details = section.querySelector('.qa-details');
            
            if (perfScore >= 90) {
                status.className = 'qa-status qa-success';
                status.textContent = 'Good performance';
            } else if (perfScore >= 70) {
                status.className = 'qa-status qa-warning';
                status.textContent = 'Performance issues';
            } else {
                status.className = 'qa-status qa-error';
                status.textContent = 'Poor performance';
            }
            
            details.innerHTML = `
                <div>Performance Score: ${Math.max(0, perfScore)}/100</div>
                ${metrics.loadTime ? `<div>Load Time: ${metrics.loadTime}ms</div>` : ''}
                ${metrics.largeResources ? `<div>Large Resources: ${metrics.largeResources}</div>` : ''}
            `;
            
            this.results.performance = { score: Math.max(0, perfScore), metrics: metrics };
        },
        
        // Update overall summary
        updateSummary: function() {
            var totalErrors = 0;
            var totalWarnings = 0;
            var totalInfo = 0;
            var scores = [];
            
            // Collect data from all results
            if (this.results.contentValidation) {
                totalErrors += this.results.contentValidation.totalErrors || 0;
                totalWarnings += this.results.contentValidation.totalWarnings || 0;
                totalInfo += this.results.contentValidation.totalInfo || 0;
                scores.push(this.results.contentValidation.score || 0);
            }
            
            if (this.results.linkChecking) {
                if (this.results.linkChecking.broken > 0) totalErrors += this.results.linkChecking.broken;
                scores.push(this.results.linkChecking.successRate || 0);
            }
            
            if (this.results.imageOptimization) {
                totalWarnings += this.results.imageOptimization.imagesWithIssues || 0;
            }
            
            if (this.results.seoAnalysis) {
                scores.push(this.results.seoAnalysis.score || 0);
            }
            
            if (this.results.accessibility) {
                scores.push(this.results.accessibility.score || 0);
            }
            
            if (this.results.performance) {
                scores.push(this.results.performance.score || 0);
            }
            
            // Calculate overall score
            var overallScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
            
            // Update UI
            var scoreElement = document.getElementById('qa-overall-score');
            scoreElement.textContent = overallScore;
            scoreElement.className = 'qa-score';
            
            if (overallScore >= 90) {
                scoreElement.classList.add('success');
            } else if (overallScore >= 70) {
                scoreElement.classList.add('warning');
            } else {
                scoreElement.classList.add('error');
            }
            
            document.getElementById('qa-errors').textContent = totalErrors;
            document.getElementById('qa-warnings').textContent = totalWarnings;
            document.getElementById('qa-info').textContent = totalInfo;
        },
        
        // Export comprehensive report
        exportReport: function() {
            var report = {
                url: window.location.href,
                timestamp: new Date().toISOString(),
                summary: {
                    overallScore: parseInt(document.getElementById('qa-overall-score').textContent) || 0,
                    totalErrors: parseInt(document.getElementById('qa-errors').textContent) || 0,
                    totalWarnings: parseInt(document.getElementById('qa-warnings').textContent) || 0,
                    totalInfo: parseInt(document.getElementById('qa-info').textContent) || 0
                },
                results: this.results,
                rawData: {
                    contentValidation: window.ContentValidationResults,
                    linkChecking: window.LinkCheckResults,
                    imageOptimization: window.ImageOptimizationResults
                }
            };
            
            // Create downloadable file
            var blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = `qa-report-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
    };
    
    // Create toggle button
    function createToggleButton() {
        var toggle = document.createElement('button');
        toggle.className = 'qa-toggle';
        toggle.innerHTML = '🔍';
        toggle.title = 'Quality Assurance Dashboard';
        toggle.addEventListener('click', function() {
            if (document.getElementById('qa-dashboard')) {
                QADashboard.toggle();
            } else {
                QADashboard.init();
                QADashboard.show();
            }
            this.classList.add('hidden');
        });
        
        document.body.appendChild(toggle);
    }
    
    // Auto-initialize in development
    if (window.location.hostname === 'localhost' || 
        window.location.hostname === '127.0.0.1' || 
        window.location.search.includes('qa=true')) {
        
        document.addEventListener('DOMContentLoaded', function() {
            createToggleButton();
            
            // Auto-open if requested
            if (window.location.search.includes('qa=open')) {
                setTimeout(function() {
                    QADashboard.init();
                    QADashboard.show();
                }, 1000);
            }
        });
    }
    
    // Expose to global scope
    window.QADashboard = QADashboard;
    
})();