/**
 * Broken Link Detection for Spanish Water Dog Club Website
 * Automatically checks internal and external links for validity
 */

(function() {
    'use strict';
    
    var LinkChecker = {
        checkedUrls: new Set(),
        brokenLinks: [],
        workingLinks: [],
        pendingChecks: 0,
        maxConcurrentChecks: 5,
        checkQueue: [],
        
        // Initialize link checking
        init: function() {
            this.scanPageLinks();
        },
        
        // Scan all links on the current page
        scanPageLinks: function() {
            var self = this;
            var links = document.querySelectorAll('a[href]');
            var linkData = [];
            
            console.log('🔗 Starting link check for', links.length, 'links');
            
            links.forEach(function(link) {
                var href = link.getAttribute('href');
                var linkInfo = {
                    element: link,
                    href: href,
                    text: link.textContent.trim(),
                    type: self.getLinkType(href)
                };
                
                // Skip certain link types
                if (self.shouldSkipLink(href)) {
                    return;
                }
                
                linkData.push(linkInfo);
            });
            
            // Process links
            this.processLinks(linkData);
        },
        
        // Determine link type
        getLinkType: function(href) {
            if (href.startsWith('#')) return 'anchor';
            if (href.startsWith('mailto:')) return 'email';
            if (href.startsWith('tel:')) return 'phone';
            if (href.startsWith('javascript:')) return 'javascript';
            if (href.startsWith('http') && !href.includes(window.location.hostname)) return 'external';
            return 'internal';
        },
        
        // Check if link should be skipped
        shouldSkipLink: function(href) {
            return !href || 
                   href.trim() === '' || 
                   href === '#' ||
                   href.startsWith('javascript:') ||
                   href.startsWith('mailto:') ||
                   href.startsWith('tel:');
        },
        
        // Process array of links
        processLinks: function(links) {
            var self = this;
            
            // Separate internal and external links
            var internalLinks = links.filter(function(link) {
                return link.type === 'internal' || link.type === 'anchor';
            });
            
            var externalLinks = links.filter(function(link) {
                return link.type === 'external';
            });
            
            console.log('📊 Link breakdown:', {
                internal: internalLinks.length,
                external: externalLinks.length,
                total: links.length
            });
            
            // Check internal links first (faster)
            this.checkInternalLinks(internalLinks);
            
            // Check external links with rate limiting
            this.checkExternalLinks(externalLinks);
        },
        
        // Check internal links
        checkInternalLinks: function(links) {
            var self = this;
            
            links.forEach(function(linkInfo) {
                self.checkInternalLink(linkInfo);
            });
        },
        
        // Check single internal link
        checkInternalLink: function(linkInfo) {
            var self = this;
            var href = linkInfo.href;
            
            // Handle anchor links
            if (href.startsWith('#')) {
                var targetId = href.substring(1);
                var targetElement = document.getElementById(targetId);
                
                if (!targetElement) {
                    this.reportBrokenLink(linkInfo, 'Anchor target not found');
                } else {
                    this.reportWorkingLink(linkInfo);
                }
                return;
            }
            
            // Skip if already checked
            var fullUrl = new URL(href, window.location.origin).href;
            if (this.checkedUrls.has(fullUrl)) {
                return;
            }
            
            this.checkedUrls.add(fullUrl);
            this.pendingChecks++;
            
            // Use HEAD request for performance
            fetch(fullUrl, { 
                method: 'HEAD',
                cache: 'no-cache'
            })
            .then(function(response) {
                self.pendingChecks--;
                
                if (response.ok) {
                    self.reportWorkingLink(linkInfo);
                } else {
                    self.reportBrokenLink(linkInfo, 'HTTP ' + response.status + ' ' + response.statusText);
                }
                
                self.checkComplete();
            })
            .catch(function(error) {
                self.pendingChecks--;
                self.reportBrokenLink(linkInfo, error.message);
                self.checkComplete();
            });
        },
        
        // Check external links with rate limiting
        checkExternalLinks: function(links) {
            var self = this;
            
            // Add to queue
            links.forEach(function(linkInfo) {
                self.checkQueue.push(linkInfo);
            });
            
            // Process queue
            this.processQueue();
        },
        
        // Process check queue with concurrency control
        processQueue: function() {
            var self = this;
            
            while (this.pendingChecks < this.maxConcurrentChecks && this.checkQueue.length > 0) {
                var linkInfo = this.checkQueue.shift();
                this.checkExternalLink(linkInfo);
            }
            
            // Continue processing if queue not empty
            if (this.checkQueue.length > 0) {
                setTimeout(function() {
                    self.processQueue();
                }, 1000); // Wait 1 second between batches
            }
        },
        
        // Check single external link
        checkExternalLink: function(linkInfo) {
            var self = this;
            var href = linkInfo.href;
            
            // Skip if already checked
            if (this.checkedUrls.has(href)) {
                return;
            }
            
            this.checkedUrls.add(href);
            this.pendingChecks++;
            
            // Use a more lenient approach for external links
            fetch(href, { 
                method: 'HEAD',
                mode: 'no-cors', // Avoid CORS issues
                cache: 'no-cache'
            })
            .then(function(response) {
                self.pendingChecks--;
                
                // no-cors mode returns opaque response, so we assume it's working
                // if no error was thrown
                self.reportWorkingLink(linkInfo);
                self.checkComplete();
                self.processQueue();
            })
            .catch(function(error) {
                self.pendingChecks--;
                
                // For external links, try a GET request as fallback
                fetch(href, { 
                    method: 'GET',
                    mode: 'no-cors',
                    cache: 'no-cache'
                })
                .then(function() {
                    self.reportWorkingLink(linkInfo);
                })
                .catch(function() {
                    self.reportBrokenLink(linkInfo, 'Connection failed: ' + error.message);
                })
                .finally(function() {
                    self.checkComplete();
                    self.processQueue();
                });
            });
        },
        
        // Report broken link
        reportBrokenLink: function(linkInfo, reason) {
            var brokenLink = {
                href: linkInfo.href,
                text: linkInfo.text,
                type: linkInfo.type,
                reason: reason,
                element: linkInfo.element,
                timestamp: new Date().toISOString()
            };
            
            this.brokenLinks.push(brokenLink);
            
            // Add visual indicator
            if (linkInfo.element) {
                linkInfo.element.classList.add('broken-link');
                linkInfo.element.title = 'Broken link: ' + reason;
            }
            
            console.error('❌ Broken link:', linkInfo.href, '-', reason);
        },
        
        // Report working link
        reportWorkingLink: function(linkInfo) {
            this.workingLinks.push({
                href: linkInfo.href,
                text: linkInfo.text,
                type: linkInfo.type,
                timestamp: new Date().toISOString()
            });
            
            // Add visual indicator
            if (linkInfo.element) {
                linkInfo.element.classList.add('working-link');
            }
        },
        
        // Check if all checks are complete
        checkComplete: function() {
            if (this.pendingChecks === 0 && this.checkQueue.length === 0) {
                this.generateReport();
            }
        },
        
        // Generate final report
        generateReport: function() {
            var totalLinks = this.brokenLinks.length + this.workingLinks.length;
            var brokenCount = this.brokenLinks.length;
            var workingCount = this.workingLinks.length;
            
            console.group('🔗 Link Check Report');
            console.log('📊 Summary:', {
                total: totalLinks,
                working: workingCount,
                broken: brokenCount,
                successRate: totalLinks > 0 ? Math.round((workingCount / totalLinks) * 100) + '%' : '0%'
            });
            
            if (brokenCount > 0) {
                console.group('❌ Broken Links (' + brokenCount + ')');
                this.brokenLinks.forEach(function(link) {
                    console.error(link.href, '-', link.reason);
                });
                console.groupEnd();
                
                // Show notification for broken links
                this.showBrokenLinkNotification();
            } else {
                console.log('✅ All links are working!');
            }
            
            console.groupEnd();
            
            // Store results globally
            window.LinkCheckResults = {
                summary: {
                    total: totalLinks,
                    working: workingCount,
                    broken: brokenCount,
                    successRate: totalLinks > 0 ? (workingCount / totalLinks) * 100 : 0
                },
                brokenLinks: this.brokenLinks,
                workingLinks: this.workingLinks,
                timestamp: new Date().toISOString()
            };
            
            // Add CSS for visual indicators
            this.addLinkCheckCSS();
        },
        
        // Show notification for broken links
        showBrokenLinkNotification: function() {
            if (this.brokenLinks.length === 0) return;
            
            var notification = document.createElement('div');
            notification.className = 'link-check-notification';
            notification.innerHTML = `
                <div class="notification-content">
                    <strong>⚠️ Broken Links Detected</strong>
                    <p>Found ${this.brokenLinks.length} broken link(s) on this page.</p>
                    <button onclick="console.table(window.LinkCheckResults.brokenLinks)">View Details</button>
                    <button onclick="this.parentNode.parentNode.remove()">Dismiss</button>
                </div>
            `;
            
            document.body.appendChild(notification);
            
            // Auto-remove after 10 seconds
            setTimeout(function() {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 10000);
        },
        
        // Add CSS for link checking visual indicators
        addLinkCheckCSS: function() {
            if (document.getElementById('link-check-css')) return;
            
            var style = document.createElement('style');
            style.id = 'link-check-css';
            style.textContent = `
                .broken-link {
                    border-bottom: 2px solid #dc3545 !important;
                    background-color: rgba(220, 53, 69, 0.1) !important;
                }
                
                .working-link {
                    border-bottom: 1px solid #28a745 !important;
                }
                
                .link-check-notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: #fff;
                    border: 1px solid #dc3545;
                    border-radius: 4px;
                    padding: 15px;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                    z-index: 10000;
                    max-width: 300px;
                }
                
                .notification-content strong {
                    color: #dc3545;
                    display: block;
                    margin-bottom: 5px;
                }
                
                .notification-content button {
                    background: #007cba;
                    color: white;
                    border: none;
                    padding: 5px 10px;
                    margin: 5px 5px 0 0;
                    border-radius: 3px;
                    cursor: pointer;
                    font-size: 12px;
                }
                
                .notification-content button:hover {
                    background: #005a8b;
                }
                
                @media (max-width: 768px) {
                    .link-check-notification {
                        top: 10px;
                        right: 10px;
                        left: 10px;
                        max-width: none;
                    }
                }
            `;
            
            document.head.appendChild(style);
        },
        
        // Manual link check trigger
        checkAllLinks: function() {
            this.checkedUrls.clear();
            this.brokenLinks = [];
            this.workingLinks = [];
            this.pendingChecks = 0;
            this.checkQueue = [];
            
            // Remove existing indicators
            document.querySelectorAll('.broken-link, .working-link').forEach(function(el) {
                el.classList.remove('broken-link', 'working-link');
                el.removeAttribute('title');
            });
            
            this.init();
        }
    };
    
    // Auto-run in development or when requested
    if (window.location.hostname === 'localhost' || 
        window.location.hostname === '127.0.0.1' || 
        window.location.search.includes('checklinks=true')) {
        
        document.addEventListener('DOMContentLoaded', function() {
            setTimeout(function() {
                LinkChecker.init();
            }, 2000); // Wait for page to fully load
        });
    }
    
    // Expose to global scope
    window.LinkChecker = LinkChecker;
    
})();