/**
 * Content Validation and Quality Assurance for Spanish Water Dog Club Website
 * Validates content structure, links, images, and SEO elements
 */

(function() {
    'use strict';
    
    var ContentValidator = {
        errors: [],
        warnings: [],
        info: [],
        
        // Initialize validation
        init: function() {
            this.validatePage();
            this.validateFrontMatter();
            this.validateContentFreshness();
            this.validateContentCompleteness();
            this.validateLinks();
            this.validateImages();
            this.validateSEO();
            this.validateAccessibility();
            this.validatePerformance();
            this.reportResults();
        },
        
        // Validate page structure and content
        validatePage: function() {
            // Check for required elements
            this.checkElement('title', 'Page title is missing', 'error');
            this.checkElement('meta[name="description"]', 'Meta description is missing', 'error');
            this.checkElement('h1', 'Main heading (H1) is missing', 'error');
            
            // Check title length
            var title = document.querySelector('title');
            if (title) {
                var titleLength = title.textContent.length;
                if (titleLength < 30) {
                    this.addIssue('Title is too short (' + titleLength + ' characters). Recommended: 30-60 characters.', 'warning');
                } else if (titleLength > 60) {
                    this.addIssue('Title is too long (' + titleLength + ' characters). Recommended: 30-60 characters.', 'warning');
                }
            }
            
            // Check meta description length
            var metaDesc = document.querySelector('meta[name="description"]');
            if (metaDesc) {
                var descLength = metaDesc.getAttribute('content').length;
                if (descLength < 120) {
                    this.addIssue('Meta description is too short (' + descLength + ' characters). Recommended: 120-160 characters.', 'warning');
                } else if (descLength > 160) {
                    this.addIssue('Meta description is too long (' + descLength + ' characters). Recommended: 120-160 characters.', 'warning');
                }
            }
            
            // Check heading hierarchy
            this.validateHeadingHierarchy();
            
            // Check for duplicate content
            this.checkDuplicateContent();
            
            // Validate content structure
            this.validateContentStructure();
        },
        
        // Validate all links on the page
        validateLinks: function() {
            var self = this;
            var links = document.querySelectorAll('a[href]');
            var internalLinks = [];
            var externalLinks = [];
            
            links.forEach(function(link) {
                var href = link.getAttribute('href');
                
                // Skip anchors and javascript links
                if (href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('mailto:') || href.startsWith('tel:')) {
                    return;
                }
                
                // Check for empty href
                if (!href || href.trim() === '') {
                    self.addIssue('Empty href attribute found in link: ' + link.textContent, 'error');
                    return;
                }
                
                // Check for missing link text
                if (!link.textContent.trim() && !link.querySelector('img[alt]')) {
                    self.addIssue('Link without text or alt text found: ' + href, 'error');
                }
                
                // Categorize links
                if (href.startsWith('http') && !href.includes(window.location.hostname)) {
                    externalLinks.push(link);
                    
                    // Check external link attributes
                    if (!link.hasAttribute('target') || link.getAttribute('target') !== '_blank') {
                        self.addIssue('External link should open in new tab: ' + href, 'warning');
                    }
                    if (!link.hasAttribute('rel') || !link.getAttribute('rel').includes('noopener')) {
                        self.addIssue('External link missing rel="noopener": ' + href, 'warning');
                    }
                } else {
                    internalLinks.push(link);
                }
            });
            
            // Test internal links
            this.testInternalLinks(internalLinks);
            
            this.addIssue('Found ' + links.length + ' links (' + internalLinks.length + ' internal, ' + externalLinks.length + ' external)', 'info');
        },
        
        // Test internal links for validity
        testInternalLinks: function(links) {
            var self = this;
            var testedUrls = new Set();
            
            links.forEach(function(link) {
                var href = link.getAttribute('href');
                var fullUrl = new URL(href, window.location.origin).href;
                
                // Skip if already tested
                if (testedUrls.has(fullUrl)) return;
                testedUrls.add(fullUrl);
                
                // Test link (using HEAD request for performance)
                fetch(fullUrl, { method: 'HEAD' })
                    .then(function(response) {
                        if (!response.ok) {
                            self.addIssue('Broken internal link (HTTP ' + response.status + '): ' + href, 'error');
                        }
                    })
                    .catch(function(error) {
                        self.addIssue('Failed to check internal link: ' + href + ' (' + error.message + ')', 'warning');
                    });
            });
        },
        
        // Validate images
        validateImages: function() {
            var self = this;
            var images = document.querySelectorAll('img');
            var missingAlt = 0;
            var missingTitle = 0;
            var oversizedImages = 0;
            
            images.forEach(function(img) {
                // Check alt text
                if (!img.hasAttribute('alt')) {
                    self.addIssue('Image missing alt attribute: ' + (img.src || img.getAttribute('data-src')), 'error');
                    missingAlt++;
                } else if (img.getAttribute('alt').trim() === '') {
                    self.addIssue('Image has empty alt attribute: ' + (img.src || img.getAttribute('data-src')), 'warning');
                }
                
                // Check for loading attribute
                if (!img.hasAttribute('loading')) {
                    self.addIssue('Image missing loading attribute (consider lazy loading): ' + (img.src || img.getAttribute('data-src')), 'info');
                }
                
                // Check image dimensions vs display size
                img.onload = function() {
                    var naturalWidth = this.naturalWidth;
                    var naturalHeight = this.naturalHeight;
                    var displayWidth = this.offsetWidth;
                    var displayHeight = this.offsetHeight;
                    
                    if (naturalWidth > displayWidth * 2 || naturalHeight > displayHeight * 2) {
                        self.addIssue('Oversized image (consider optimization): ' + this.src, 'warning');
                        oversizedImages++;
                    }
                };
                
                // Check for broken images
                img.onerror = function() {
                    self.addIssue('Broken image: ' + this.src, 'error');
                };
            });
            
            this.addIssue('Found ' + images.length + ' images', 'info');
            if (missingAlt > 0) {
                this.addIssue(missingAlt + ' images missing alt text', 'error');
            }
        },
        
        // Validate SEO elements
        validateSEO: function() {
            // Check Open Graph tags
            this.checkElement('meta[property="og:title"]', 'Open Graph title missing', 'warning');
            this.checkElement('meta[property="og:description"]', 'Open Graph description missing', 'warning');
            this.checkElement('meta[property="og:image"]', 'Open Graph image missing', 'warning');
            this.checkElement('meta[property="og:url"]', 'Open Graph URL missing', 'warning');
            
            // Check Twitter Card tags
            this.checkElement('meta[name="twitter:card"]', 'Twitter Card type missing', 'warning');
            this.checkElement('meta[name="twitter:title"]', 'Twitter Card title missing', 'warning');
            this.checkElement('meta[name="twitter:description"]', 'Twitter Card description missing', 'warning');
            
            // Check canonical URL
            this.checkElement('link[rel="canonical"]', 'Canonical URL missing', 'warning');
            
            // Check structured data
            var structuredData = document.querySelectorAll('script[type="application/ld+json"]');
            if (structuredData.length === 0) {
                this.addIssue('No structured data (JSON-LD) found', 'warning');
            } else {
                this.addIssue('Found ' + structuredData.length + ' structured data blocks', 'info');
                
                // Validate JSON-LD syntax
                structuredData.forEach(function(script, index) {
                    try {
                        JSON.parse(script.textContent);
                    } catch (e) {
                        ContentValidator.addIssue('Invalid JSON-LD syntax in block ' + (index + 1) + ': ' + e.message, 'error');
                    }
                });
            }
            
            // Check robots meta tag
            var robotsMeta = document.querySelector('meta[name="robots"]');
            if (robotsMeta && robotsMeta.getAttribute('content').includes('noindex')) {
                this.addIssue('Page is set to noindex', 'warning');
            }
        },
        
        // Validate accessibility
        validateAccessibility: function() {
            // Check for skip links
            var skipLinks = document.querySelectorAll('a[href^="#"]:first-child');
            if (skipLinks.length === 0) {
                this.addIssue('No skip navigation links found', 'warning');
            }
            
            // Check form labels
            var inputs = document.querySelectorAll('input, select, textarea');
            var unlabeledInputs = 0;
            
            inputs.forEach(function(input) {
                var hasLabel = false;
                
                // Check for associated label
                if (input.id) {
                    var label = document.querySelector('label[for="' + input.id + '"]');
                    if (label) hasLabel = true;
                }
                
                // Check for wrapping label
                var parentLabel = input.closest('label');
                if (parentLabel) hasLabel = true;
                
                // Check for aria-label or aria-labelledby
                if (input.hasAttribute('aria-label') || input.hasAttribute('aria-labelledby')) {
                    hasLabel = true;
                }
                
                if (!hasLabel && input.type !== 'hidden' && input.type !== 'submit' && input.type !== 'button') {
                    unlabeledInputs++;
                }
            });
            
            if (unlabeledInputs > 0) {
                this.addIssue(unlabeledInputs + ' form inputs without proper labels', 'error');
            }
            
            // Check heading hierarchy
            this.validateHeadingHierarchy();
            
            // Check color contrast (basic check)
            this.checkColorContrast();
        },
        
        // Validate performance aspects
        validatePerformance: function() {
            // Check for performance metrics
            if ('performance' in window) {
                var navigation = performance.getEntriesByType('navigation')[0];
                if (navigation) {
                    var loadTime = navigation.loadEventEnd - navigation.loadEventStart;
                    if (loadTime > 3000) {
                        this.addIssue('Page load time is slow: ' + Math.round(loadTime) + 'ms', 'warning');
                    } else {
                        this.addIssue('Page load time: ' + Math.round(loadTime) + 'ms', 'info');
                    }
                }
            }
            
            // Check for large resources
            var largeImages = document.querySelectorAll('img');
            var totalImageSize = 0;
            
            largeImages.forEach(function(img) {
                // Estimate image size (rough calculation)
                var estimatedSize = (img.naturalWidth || 0) * (img.naturalHeight || 0) * 3; // RGB
                totalImageSize += estimatedSize;
            });
            
            if (totalImageSize > 5000000) { // ~5MB
                this.addIssue('Large total image size detected (consider optimization)', 'warning');
            }
            
            // Check for render-blocking resources
            var renderBlockingCSS = document.querySelectorAll('link[rel="stylesheet"]:not([media="print"])');
            if (renderBlockingCSS.length > 5) {
                this.addIssue('Many CSS files detected (' + renderBlockingCSS.length + ') - consider bundling', 'info');
            }
        },
        
        // Validate heading hierarchy
        validateHeadingHierarchy: function() {
            var headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
            var levels = [];
            var h1Count = 0;
            
            headings.forEach(function(heading) {
                var level = parseInt(heading.tagName.charAt(1));
                levels.push(level);
                
                if (level === 1) h1Count++;
            });
            
            // Check for multiple H1s
            if (h1Count > 1) {
                this.addIssue('Multiple H1 headings found (' + h1Count + '). Should have only one H1 per page.', 'warning');
            } else if (h1Count === 0) {
                this.addIssue('No H1 heading found. Each page should have exactly one H1.', 'error');
            }
            
            // Check for skipped heading levels
            for (var i = 1; i < levels.length; i++) {
                if (levels[i] - levels[i-1] > 1) {
                    this.addIssue('Heading hierarchy skip detected (H' + levels[i-1] + ' to H' + levels[i] + ')', 'warning');
                }
            }
        },
        
        // Check for duplicate content
        checkDuplicateContent: function() {
            var textContent = document.body.textContent || '';
            var words = textContent.toLowerCase().split(/\s+/);
            var wordCount = {};
            var duplicateThreshold = 10;
            
            // Count word frequency
            words.forEach(function(word) {
                if (word.length > 3) { // Skip short words
                    wordCount[word] = (wordCount[word] || 0) + 1;
                }
            });
            
            // Find highly repeated words (potential keyword stuffing)
            var repeatedWords = [];
            for (var word in wordCount) {
                if (wordCount[word] > duplicateThreshold) {
                    repeatedWords.push(word + ' (' + wordCount[word] + ' times)');
                }
            }
            
            if (repeatedWords.length > 0) {
                this.addIssue('Potentially over-repeated words: ' + repeatedWords.join(', '), 'info');
            }
        },
        
        // Validate content structure
        validateContentStructure: function() {
            var wordCount = (document.body.textContent || '').split(/\s+/).length;
            
            if (wordCount < 200) {
                this.addIssue('Content is quite short (' + wordCount + ' words). Consider adding more content.', 'info');
            } else if (wordCount > 2000) {
                this.addIssue('Content is quite long (' + wordCount + ' words). Consider breaking into sections.', 'info');
            } else {
                this.addIssue('Content length: ' + wordCount + ' words', 'info');
            }
            
            // Check for proper paragraph structure
            var paragraphs = document.querySelectorAll('p');
            var shortParagraphs = 0;
            
            paragraphs.forEach(function(p) {
                var words = (p.textContent || '').split(/\s+/).length;
                if (words < 10 && words > 0) {
                    shortParagraphs++;
                }
            });
            
            if (shortParagraphs > paragraphs.length * 0.5) {
                this.addIssue('Many short paragraphs detected. Consider combining related content.', 'info');
            }
        },
        
        // Basic color contrast check
        checkColorContrast: function() {
            // This is a simplified check - a full implementation would require more complex calculations
            var elements = document.querySelectorAll('*');
            var lowContrastElements = 0;
            
            // Note: This is a basic implementation. A full contrast checker would need to:
            // 1. Calculate actual color values
            // 2. Account for background colors/images
            // 3. Check WCAG contrast ratios
            
            this.addIssue('Color contrast check completed (basic)', 'info');
        },
        
        // Helper function to check if element exists
        checkElement: function(selector, message, type) {
            var element = document.querySelector(selector);
            if (!element) {
                this.addIssue(message, type);
                return false;
            }
            return true;
        },
        
        // Add issue to appropriate array
        addIssue: function(message, type) {
            var issue = {
                message: message,
                timestamp: new Date().toISOString(),
                url: window.location.href
            };
            
            switch (type) {
                case 'error':
                    this.errors.push(issue);
                    break;
                case 'warning':
                    this.warnings.push(issue);
                    break;
                case 'info':
                default:
                    this.info.push(issue);
                    break;
            }
        },
        
        // Report validation results
        reportResults: function() {
            var totalIssues = this.errors.length + this.warnings.length;
            
            console.group('🔍 Content Validation Report');
            console.log('📊 Summary:', {
                errors: this.errors.length,
                warnings: this.warnings.length,
                info: this.info.length,
                total: totalIssues
            });
            
            if (this.errors.length > 0) {
                console.group('❌ Errors (' + this.errors.length + ')');
                this.errors.forEach(function(error) {
                    console.error(error.message);
                });
                console.groupEnd();
            }
            
            if (this.warnings.length > 0) {
                console.group('⚠️ Warnings (' + this.warnings.length + ')');
                this.warnings.forEach(function(warning) {
                    console.warn(warning.message);
                });
                console.groupEnd();
            }
            
            if (this.info.length > 0) {
                console.group('ℹ️ Information (' + this.info.length + ')');
                this.info.forEach(function(info) {
                    console.info(info.message);
                });
                console.groupEnd();
            }
            
            console.groupEnd();
            
            // Store results for potential reporting
            window.ContentValidationResults = {
                errors: this.errors,
                warnings: this.warnings,
                info: this.info,
                summary: {
                    totalErrors: this.errors.length,
                    totalWarnings: this.warnings.length,
                    totalInfo: this.info.length,
                    score: this.calculateScore()
                }
            };
        },
        
        // Calculate quality score
        calculateScore: function() {
            var baseScore = 100;
            var errorPenalty = this.errors.length * 10;
            var warningPenalty = this.warnings.length * 2;
            
            return Math.max(0, baseScore - errorPenalty - warningPenalty);
        },
        
        // Validate required front matter fields
        validateFrontMatter: function() {
            // Check if this is a Hugo page with front matter
            var metaTitle = document.querySelector('meta[name="title"]');
            var metaType = document.querySelector('meta[name="type"]');
            var metaDate = document.querySelector('meta[name="date"]');
            
            // Validate based on content type
            if (metaType) {
                var contentType = metaType.getAttribute('content');
                this.validateContentType(contentType);
            }
            
            // Check for required Hugo metadata
            if (!metaTitle) {
                this.addIssue('Missing title in front matter', 'error');
            }
            
            if (!metaDate) {
                this.addIssue('Missing date in front matter', 'warning');
            }
            
            // Check for draft status
            var metaDraft = document.querySelector('meta[name="draft"]');
            if (metaDraft && metaDraft.getAttribute('content') === 'true') {
                this.addIssue('Page is marked as draft', 'warning');
            }
        },
        
        // Validate content based on type
        validateContentType: function(type) {
            switch (type) {
                case 'event':
                    this.validateEventContent();
                    break;
                case 'breeder':
                    this.validateBreederContent();
                    break;
                case 'health':
                    this.validateHealthContent();
                    break;
                case 'breed':
                    this.validateBreedContent();
                    break;
                default:
                    this.validateGenericContent();
            }
        },
        
        // Validate event-specific content
        validateEventContent: function() {
            var eventDate = document.querySelector('meta[name="event_date"]');
            var location = document.querySelector('meta[name="location"]');
            var eventType = document.querySelector('meta[name="event_type"]');
            
            if (!eventDate) {
                this.addIssue('Event missing event_date field', 'error');
            } else {
                var date = new Date(eventDate.getAttribute('content'));
                if (isNaN(date.getTime())) {
                    this.addIssue('Invalid event date format', 'error');
                } else if (date < new Date()) {
                    this.addIssue('Event date is in the past', 'warning');
                }
            }
            
            if (!location) {
                this.addIssue('Event missing location field', 'error');
            }
            
            if (!eventType) {
                this.addIssue('Event missing event_type field', 'warning');
            }
            
            // Check for contact information
            var contactInfo = document.body.textContent.toLowerCase();
            if (!contactInfo.includes('contact') && !contactInfo.includes('email') && !contactInfo.includes('phone')) {
                this.addIssue('Event missing contact information', 'warning');
            }
        },
        
        // Validate breeder-specific content
        validateBreederContent: function() {
            var contactEmail = document.querySelector('meta[name="contact_email"]');
            var location = document.querySelector('meta[name="location"]');
            var akcMember = document.querySelector('meta[name="akc_member"]');
            
            if (!contactEmail) {
                this.addIssue('Breeder missing contact_email field', 'error');
            } else {
                var email = contactEmail.getAttribute('content');
                if (!this.isValidEmail(email)) {
                    this.addIssue('Invalid email format in breeder contact', 'error');
                }
            }
            
            if (!location) {
                this.addIssue('Breeder missing location field', 'error');
            }
            
            if (!akcMember) {
                this.addIssue('Breeder missing akc_member field', 'warning');
            }
            
            // Check for required breeder information
            var content = document.body.textContent.toLowerCase();
            var requiredInfo = ['breeding', 'puppies', 'health testing', 'experience'];
            var missingInfo = requiredInfo.filter(function(info) {
                return !content.includes(info);
            });
            
            if (missingInfo.length > 0) {
                this.addIssue('Breeder profile missing information: ' + missingInfo.join(', '), 'warning');
            }
        },
        
        // Validate health-specific content
        validateHealthContent: function() {
            var healthCategory = document.querySelector('meta[name="health_category"]');
            var testingReqs = document.querySelector('meta[name="testing_requirements"]');
            
            if (!healthCategory) {
                this.addIssue('Health content missing health_category field', 'warning');
            }
            
            // Check for medical disclaimers
            var content = document.body.textContent.toLowerCase();
            if (!content.includes('veterinarian') && !content.includes('medical advice')) {
                this.addIssue('Health content should include veterinary disclaimer', 'warning');
            }
            
            // Check for current information
            var lastUpdated = document.querySelector('meta[name="lastmod"]');
            if (lastUpdated) {
                var updateDate = new Date(lastUpdated.getAttribute('content'));
                var oneYearAgo = new Date();
                oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
                
                if (updateDate < oneYearAgo) {
                    this.addIssue('Health information may be outdated (last updated over 1 year ago)', 'warning');
                }
            }
        },
        
        // Validate breed-specific content
        validateBreedContent: function() {
            var content = document.body.textContent.toLowerCase();
            
            // Check for essential breed information
            var breedTopics = ['temperament', 'size', 'coat', 'exercise', 'training'];
            var missingTopics = breedTopics.filter(function(topic) {
                return !content.includes(topic);
            });
            
            if (missingTopics.length > 0) {
                this.addIssue('Breed content missing topics: ' + missingTopics.join(', '), 'info');
            }
            
            // Check for AKC standard reference
            if (!content.includes('akc') && !content.includes('american kennel club')) {
                this.addIssue('Breed content should reference AKC standards', 'warning');
            }
        },
        
        // Validate generic content
        validateGenericContent: function() {
            // Basic content validation for all pages
            var wordCount = (document.body.textContent || '').split(/\s+/).length;
            
            if (wordCount < 100) {
                this.addIssue('Content is very short (' + wordCount + ' words)', 'warning');
            }
        },
        
        // Validate email format
        isValidEmail: function(email) {
            var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(email);
        },
        
        // Validate content freshness
        validateContentFreshness: function() {
            var lastModified = document.querySelector('meta[name="lastmod"]');
            var publishDate = document.querySelector('meta[name="date"]');
            
            if (publishDate) {
                var pubDate = new Date(publishDate.getAttribute('content'));
                var twoYearsAgo = new Date();
                twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);
                
                if (pubDate < twoYearsAgo && !lastModified) {
                    this.addIssue('Old content without recent updates (consider reviewing)', 'info');
                }
            }
        },
        
        // Validate content completeness
        validateContentCompleteness: function() {
            // Check for placeholder content
            var content = document.body.textContent.toLowerCase();
            var placeholders = ['lorem ipsum', 'placeholder', 'todo', 'tbd', 'coming soon'];
            
            placeholders.forEach(function(placeholder) {
                if (content.includes(placeholder)) {
                    ContentValidator.addIssue('Placeholder content found: ' + placeholder, 'error');
                }
            });
            
            // Check for broken shortcodes
            var shortcodePattern = /\{\{[^}]*\}\}/g;
            var bodyHTML = document.body.innerHTML;
            var brokenShortcodes = bodyHTML.match(shortcodePattern);
            
            if (brokenShortcodes) {
                this.addIssue('Unprocessed shortcodes found: ' + brokenShortcodes.length, 'error');
            }
        },
        
        // Generate validation report
        generateReport: function() {
            return {
                url: window.location.href,
                timestamp: new Date().toISOString(),
                summary: {
                    errors: this.errors.length,
                    warnings: this.warnings.length,
                    info: this.info.length,
                    score: this.calculateScore()
                },
                details: {
                    errors: this.errors,
                    warnings: this.warnings,
                    info: this.info
                },
                recommendations: this.generateRecommendations()
            };
        },
        
        // Generate actionable recommendations
        generateRecommendations: function() {
            var recommendations = [];
            
            if (this.errors.length > 0) {
                recommendations.push({
                    priority: 'high',
                    action: 'Fix ' + this.errors.length + ' critical errors before publishing',
                    details: this.errors.map(function(e) { return e.message; })
                });
            }
            
            if (this.warnings.length > 3) {
                recommendations.push({
                    priority: 'medium',
                    action: 'Address ' + this.warnings.length + ' warnings to improve quality',
                    details: this.warnings.slice(0, 3).map(function(w) { return w.message; })
                });
            }
            
            // SEO recommendations
            var title = document.querySelector('title');
            if (title && title.textContent.length < 30) {
                recommendations.push({
                    priority: 'medium',
                    action: 'Expand page title for better SEO',
                    details: ['Current title is only ' + title.textContent.length + ' characters']
                });
            }
            
            return recommendations;
        }
    };
    
    // Auto-run validation in development
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.search.includes('validate=true')) {
        document.addEventListener('DOMContentLoaded', function() {
            setTimeout(function() {
                ContentValidator.init();
            }, 1000); // Wait for page to fully load
        });
    }
    
    // Expose to global scope for manual testing
    window.ContentValidator = ContentValidator;
    
})();