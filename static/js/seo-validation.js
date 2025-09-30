/**
 * SEO Validation and Testing Script
 * Validates SEO elements and structured data on page load
 */

(function() {
    'use strict';
    
    // SEO validation configuration
    const SEO_CONFIG = {
        title: {
            minLength: 30,
            maxLength: 60,
            required: true
        },
        description: {
            minLength: 120,
            maxLength: 160,
            required: true
        },
        keywords: {
            minCount: 3,
            maxCount: 10,
            required: false
        },
        headings: {
            h1Count: 1,
            required: true
        },
        images: {
            altTextRequired: true,
            maxSizeKB: 500
        },
        links: {
            maxInternalLinks: 100,
            maxExternalLinks: 20
        }
    };
    
    // SEO validation results
    let seoResults = {
        title: { valid: false, issues: [] },
        description: { valid: false, issues: [] },
        keywords: { valid: true, issues: [] },
        headings: { valid: false, issues: [] },
        images: { valid: true, issues: [] },
        links: { valid: true, issues: [] },
        structuredData: { valid: true, issues: [] },
        openGraph: { valid: true, issues: [] },
        twitterCard: { valid: true, issues: [] }
    };
    
    /**
     * Validate page title
     */
    function validateTitle() {
        const title = document.title;
        const config = SEO_CONFIG.title;
        
        if (!title || title.trim() === '') {
            seoResults.title.issues.push('Title is missing');
            return;
        }
        
        if (title.length < config.minLength) {
            seoResults.title.issues.push(`Title too short (${title.length} chars, min: ${config.minLength})`);
        }
        
        if (title.length > config.maxLength) {
            seoResults.title.issues.push(`Title too long (${title.length} chars, max: ${config.maxLength})`);
        }
        
        // Check for duplicate words
        const words = title.toLowerCase().split(/\s+/);
        const duplicates = words.filter((word, index) => words.indexOf(word) !== index);
        if (duplicates.length > 0) {
            seoResults.title.issues.push(`Duplicate words in title: ${duplicates.join(', ')}`);
        }
        
        seoResults.title.valid = seoResults.title.issues.length === 0;
    }
    
    /**
     * Validate meta description
     */
    function validateDescription() {
        const descMeta = document.querySelector('meta[name="description"]');
        const config = SEO_CONFIG.description;
        
        if (!descMeta || !descMeta.content) {
            seoResults.description.issues.push('Meta description is missing');
            return;
        }
        
        const description = descMeta.content;
        
        if (description.length < config.minLength) {
            seoResults.description.issues.push(`Description too short (${description.length} chars, min: ${config.minLength})`);
        }
        
        if (description.length > config.maxLength) {
            seoResults.description.issues.push(`Description too long (${description.length} chars, max: ${config.maxLength})`);
        }
        
        seoResults.description.valid = seoResults.description.issues.length === 0;
    }
    
    /**
     * Validate keywords
     */
    function validateKeywords() {
        const keywordsMeta = document.querySelector('meta[name="keywords"]');
        const config = SEO_CONFIG.keywords;
        
        if (!keywordsMeta || !keywordsMeta.content) {
            if (config.required) {
                seoResults.keywords.issues.push('Meta keywords are missing');
            }
            return;
        }
        
        const keywords = keywordsMeta.content.split(',').map(k => k.trim()).filter(k => k);
        
        if (keywords.length < config.minCount) {
            seoResults.keywords.issues.push(`Too few keywords (${keywords.length}, min: ${config.minCount})`);
        }
        
        if (keywords.length > config.maxCount) {
            seoResults.keywords.issues.push(`Too many keywords (${keywords.length}, max: ${config.maxCount})`);
        }
        
        seoResults.keywords.valid = seoResults.keywords.issues.length === 0;
    }
    
    /**
     * Validate heading structure
     */
    function validateHeadings() {
        const h1Elements = document.querySelectorAll('h1');
        const config = SEO_CONFIG.headings;
        
        if (h1Elements.length === 0) {
            seoResults.headings.issues.push('No H1 heading found');
        } else if (h1Elements.length > config.h1Count) {
            seoResults.headings.issues.push(`Multiple H1 headings found (${h1Elements.length})`);
        }
        
        // Check heading hierarchy
        const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
        let previousLevel = 0;
        
        headings.forEach((heading, index) => {
            const level = parseInt(heading.tagName.charAt(1));
            
            if (index === 0 && level !== 1) {
                seoResults.headings.issues.push('First heading should be H1');
            }
            
            if (level > previousLevel + 1) {
                seoResults.headings.issues.push(`Heading hierarchy skip: ${heading.tagName} after H${previousLevel}`);
            }
            
            previousLevel = level;
        });
        
        seoResults.headings.valid = seoResults.headings.issues.length === 0;
    }
    
    /**
     * Validate images
     */
    function validateImages() {
        const images = document.querySelectorAll('img');
        const config = SEO_CONFIG.images;
        
        images.forEach((img, index) => {
            // Check alt text
            if (config.altTextRequired && (!img.alt || img.alt.trim() === '')) {
                seoResults.images.issues.push(`Image ${index + 1} missing alt text: ${img.src}`);
            }
            
            // Check if alt text is too long
            if (img.alt && img.alt.length > 125) {
                seoResults.images.issues.push(`Image ${index + 1} alt text too long (${img.alt.length} chars)`);
            }
            
            // Check for lazy loading
            if (!img.loading && !img.dataset.src) {
                seoResults.images.issues.push(`Image ${index + 1} not optimized for lazy loading`);
            }
        });
        
        seoResults.images.valid = seoResults.images.issues.length === 0;
    }
    
    /**
     * Validate links
     */
    function validateLinks() {
        const links = document.querySelectorAll('a[href]');
        const config = SEO_CONFIG.links;
        let internalLinks = 0;
        let externalLinks = 0;
        
        links.forEach((link) => {
            const href = link.href;
            
            if (href.startsWith(window.location.origin)) {
                internalLinks++;
            } else if (href.startsWith('http')) {
                externalLinks++;
                
                // Check if external links have proper attributes
                if (!link.rel || !link.rel.includes('noopener')) {
                    seoResults.links.issues.push(`External link missing rel="noopener": ${href}`);
                }
            }
            
            // Check for empty link text
            if (!link.textContent.trim() && !link.querySelector('img[alt]')) {
                seoResults.links.issues.push(`Link with empty text: ${href}`);
            }
        });
        
        if (internalLinks > config.maxInternalLinks) {
            seoResults.links.issues.push(`Too many internal links (${internalLinks}, max: ${config.maxInternalLinks})`);
        }
        
        if (externalLinks > config.maxExternalLinks) {
            seoResults.links.issues.push(`Too many external links (${externalLinks}, max: ${config.maxExternalLinks})`);
        }
        
        seoResults.links.valid = seoResults.links.issues.length === 0;
    }
    
    /**
     * Validate structured data
     */
    function validateStructuredData() {
        const jsonLdScripts = document.querySelectorAll('script[type="application/ld+json"]');
        
        if (jsonLdScripts.length === 0) {
            seoResults.structuredData.issues.push('No structured data found');
            seoResults.structuredData.valid = false;
            return;
        }
        
        jsonLdScripts.forEach((script, index) => {
            try {
                const data = JSON.parse(script.textContent);
                
                // Basic validation
                if (!data['@context']) {
                    seoResults.structuredData.issues.push(`Structured data ${index + 1} missing @context`);
                }
                
                if (!data['@type']) {
                    seoResults.structuredData.issues.push(`Structured data ${index + 1} missing @type`);
                }
                
            } catch (error) {
                seoResults.structuredData.issues.push(`Invalid JSON-LD in script ${index + 1}: ${error.message}`);
            }
        });
        
        seoResults.structuredData.valid = seoResults.structuredData.issues.length === 0;
    }
    
    /**
     * Validate Open Graph tags
     */
    function validateOpenGraph() {
        const requiredOgTags = ['og:title', 'og:description', 'og:type', 'og:url'];
        
        requiredOgTags.forEach(tag => {
            const meta = document.querySelector(`meta[property="${tag}"]`);
            if (!meta || !meta.content) {
                seoResults.openGraph.issues.push(`Missing ${tag} meta tag`);
            }
        });
        
        // Check og:image
        const ogImage = document.querySelector('meta[property="og:image"]');
        if (!ogImage || !ogImage.content) {
            seoResults.openGraph.issues.push('Missing og:image meta tag');
        }
        
        seoResults.openGraph.valid = seoResults.openGraph.issues.length === 0;
    }
    
    /**
     * Validate Twitter Card tags
     */
    function validateTwitterCard() {
        const requiredTwitterTags = ['twitter:card', 'twitter:title', 'twitter:description'];
        
        requiredTwitterTags.forEach(tag => {
            const meta = document.querySelector(`meta[name="${tag}"]`);
            if (!meta || !meta.content) {
                seoResults.twitterCard.issues.push(`Missing ${tag} meta tag`);
            }
        });
        
        seoResults.twitterCard.valid = seoResults.twitterCard.issues.length === 0;
    }
    
    /**
     * Run all SEO validations
     */
    function runSEOValidation() {
        validateTitle();
        validateDescription();
        validateKeywords();
        validateHeadings();
        validateImages();
        validateLinks();
        validateStructuredData();
        validateOpenGraph();
        validateTwitterCard();
        
        return seoResults;
    }
    
    /**
     * Display SEO results in console (development only)
     */
    function displaySEOResults(results) {
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            console.group('🔍 SEO Validation Results');
            
            Object.keys(results).forEach(category => {
                const result = results[category];
                const status = result.valid ? '✅' : '❌';
                
                console.group(`${status} ${category.toUpperCase()}`);
                
                if (result.issues.length > 0) {
                    result.issues.forEach(issue => {
                        console.warn(`⚠️ ${issue}`);
                    });
                } else {
                    console.log('✅ No issues found');
                }
                
                console.groupEnd();
            });
            
            console.groupEnd();
        }
    }
    
    /**
     * Initialize SEO validation on page load
     */
    function initSEOValidation() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', function() {
                setTimeout(() => {
                    const results = runSEOValidation();
                    displaySEOResults(results);
                }, 1000);
            });
        } else {
            setTimeout(() => {
                const results = runSEOValidation();
                displaySEOResults(results);
            }, 1000);
        }
    }
    
    // Export for external use
    window.SEOValidator = {
        validate: runSEOValidation,
        results: seoResults,
        config: SEO_CONFIG
    };
    
    // Initialize
    initSEOValidation();
    
})();