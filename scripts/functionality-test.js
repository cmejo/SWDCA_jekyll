#!/usr/bin/env node

/**
 * Functionality Test Suite
 * Tests all interactive features, search, navigation, and user interactions
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class FunctionalityTester {
    constructor() {
        this.siteRoot = path.join(__dirname, '..');
        this.publicDir = path.join(this.siteRoot, 'public');
        this.staticDir = path.join(this.siteRoot, 'static');
        this.contentDir = path.join(this.siteRoot, 'content');
        this.results = {
            passed: [],
            failed: [],
            warnings: []
        };
    }

    log(message, type = 'info') {
        const timestamp = new Date().toISOString();
        const prefix = {
            'error': '❌ ERROR',
            'warning': '⚠️  WARNING',
            'success': '✅ SUCCESS',
            'info': 'ℹ️  INFO'
        }[type] || 'ℹ️  INFO';
        
        console.log(`[${timestamp}] ${prefix}: ${message}`);
        
        if (type === 'error') this.results.failed.push(message);
        else if (type === 'warning') this.results.warnings.push(message);
        else if (type === 'success') this.results.passed.push(message);
    }

    // Test search functionality
    testSearchFunctionality() {
        this.log('Testing search functionality...', 'info');
        
        try {
            // Check for search page
            const searchPagePath = path.join(this.publicDir, 'search', 'index.html');
            if (fs.existsSync(searchPagePath)) {
                this.log('Search page found', 'success');
                
                const searchContent = fs.readFileSync(searchPagePath, 'utf8');
                
                // Check for search form elements
                if (searchContent.includes('type="search"') || searchContent.includes('id="search"')) {
                    this.log('Search form found', 'success');
                } else {
                    this.log('Search form not found', 'warning');
                }
                
                // Check for search results container
                if (searchContent.includes('search-results') || searchContent.includes('results')) {
                    this.log('Search results container found', 'success');
                } else {
                    this.log('Search results container not found', 'warning');
                }
            } else {
                this.log('Search page not found', 'warning');
            }

            // Check for search JavaScript
            const searchJSPath = path.join(this.staticDir, 'js', 'search.js');
            if (fs.existsSync(searchJSPath)) {
                this.log('Search JavaScript found', 'success');
                
                const searchJS = fs.readFileSync(searchJSPath, 'utf8');
                if (searchJS.includes('search') && searchJS.length > 100) {
                    this.log('Search JavaScript has content', 'success');
                } else {
                    this.log('Search JavaScript appears incomplete', 'warning');
                }
            } else {
                this.log('Search JavaScript not found', 'warning');
            }

            // Check for search index (JSON feed)
            const searchIndexPath = path.join(this.publicDir, 'feed.json');
            if (fs.existsSync(searchIndexPath)) {
                this.log('Search index (JSON feed) found', 'success');
            } else {
                this.log('Search index (JSON feed) not found', 'warning');
            }

            return true;
        } catch (error) {
            this.log(`Search functionality test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test navigation functionality
    testNavigationFunctionality() {
        this.log('Testing navigation functionality...', 'info');
        
        try {
            const indexPath = path.join(this.publicDir, 'index.html');
            if (!fs.existsSync(indexPath)) {
                this.log('Built site not found', 'error');
                return false;
            }

            const indexContent = fs.readFileSync(indexPath, 'utf8');
            
            // Test main navigation links
            const mainSections = [
                '/breed/',
                '/health/',
                '/training/',
                '/membership/',
                '/events/',
                '/breeders/',
                '/resources/',
                '/contact/'
            ];

            let navLinksFound = 0;
            mainSections.forEach(section => {
                if (indexContent.includes(`href="${section}"`)) {
                    this.log(`Navigation link found: ${section}`, 'success');
                    navLinksFound++;
                } else {
                    this.log(`Navigation link missing: ${section}`, 'warning');
                }
            });

            // Check for dropdown/submenu functionality
            if (indexContent.includes('dropdown') || indexContent.includes('submenu')) {
                this.log('Dropdown/submenu elements found', 'success');
            } else {
                this.log('No dropdown/submenu elements found', 'warning');
            }

            // Check for mobile navigation
            const mobileNavJS = path.join(this.staticDir, 'js', 'mobile-nav.js');
            if (fs.existsSync(mobileNavJS)) {
                this.log('Mobile navigation JavaScript found', 'success');
            } else {
                this.log('Mobile navigation JavaScript not found', 'warning');
            }

            return navLinksFound >= 6; // At least 6 main sections should be linked
        } catch (error) {
            this.log(`Navigation functionality test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test shortcode functionality
    testShortcodeFunctionality() {
        this.log('Testing shortcode functionality...', 'info');
        
        try {
            // Check if shortcodes are being rendered in built pages
            const breedPages = [
                path.join(this.publicDir, 'breed', 'index.html'),
                path.join(this.publicDir, 'breed', 'breed-standard', 'index.html')
            ];

            let shortcodesWorking = false;

            breedPages.forEach(pagePath => {
                if (fs.existsSync(pagePath)) {
                    const pageContent = fs.readFileSync(pagePath, 'utf8');
                    
                    // Check for rendered shortcode content (not raw shortcode syntax)
                    if (!pageContent.includes('{{<') && !pageContent.includes('{%')) {
                        this.log(`Shortcodes appear to be rendered in: ${path.basename(pagePath)}`, 'success');
                        shortcodesWorking = true;
                    }
                    
                    // Check for specific shortcode output
                    const shortcodeElements = [
                        'gallery',
                        'testimonial',
                        'health-test',
                        'event-calendar',
                        'breeder-card'
                    ];

                    shortcodeElements.forEach(element => {
                        if (pageContent.includes(element) || pageContent.includes(`class="${element}"`)) {
                            this.log(`Shortcode element found: ${element}`, 'success');
                            shortcodesWorking = true;
                        }
                    });
                }
            });

            if (!shortcodesWorking) {
                this.log('No shortcode functionality detected', 'warning');
            }

            return true;
        } catch (error) {
            this.log(`Shortcode functionality test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test form functionality
    testFormFunctionality() {
        this.log('Testing form functionality...', 'info');
        
        try {
            // Check for contact forms
            const contactPages = [
                path.join(this.publicDir, 'contact', 'index.html'),
                path.join(this.publicDir, 'membership', 'index.html')
            ];

            let formsFound = false;

            contactPages.forEach(pagePath => {
                if (fs.existsSync(pagePath)) {
                    const pageContent = fs.readFileSync(pagePath, 'utf8');
                    
                    if (pageContent.includes('<form')) {
                        this.log(`Form found in: ${path.basename(path.dirname(pagePath))}`, 'success');
                        formsFound = true;
                        
                        // Check for form validation
                        if (pageContent.includes('required') || pageContent.includes('validation')) {
                            this.log('Form validation attributes found', 'success');
                        }
                        
                        // Check for accessibility attributes
                        if (pageContent.includes('aria-label') || pageContent.includes('for=')) {
                            this.log('Form accessibility attributes found', 'success');
                        }
                    }
                }
            });

            // Check for form JavaScript
            const formJS = path.join(this.staticDir, 'js', 'contact-form.js');
            if (fs.existsSync(formJS)) {
                this.log('Form JavaScript found', 'success');
                formsFound = true;
            }

            if (!formsFound) {
                this.log('No forms found', 'warning');
            }

            return true;
        } catch (error) {
            this.log(`Form functionality test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test image gallery functionality
    testImageGalleryFunctionality() {
        this.log('Testing image gallery functionality...', 'info');
        
        try {
            // Check for gallery pages
            const galleryPages = [
                path.join(this.publicDir, 'breed', 'index.html'),
                path.join(this.publicDir, 'events', 'index.html')
            ];

            let galleriesFound = false;

            galleryPages.forEach(pagePath => {
                if (fs.existsSync(pagePath)) {
                    const pageContent = fs.readFileSync(pagePath, 'utf8');
                    
                    // Check for gallery elements
                    const galleryElements = [
                        'gallery',
                        'lightbox',
                        'carousel',
                        'slider',
                        'thumbnail'
                    ];

                    galleryElements.forEach(element => {
                        if (pageContent.includes(element)) {
                            this.log(`Gallery element found: ${element}`, 'success');
                            galleriesFound = true;
                        }
                    });
                }
            });

            if (!galleriesFound) {
                this.log('No gallery functionality detected', 'warning');
            }

            return true;
        } catch (error) {
            this.log(`Image gallery test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test accessibility features
    testAccessibilityFeatures() {
        this.log('Testing accessibility features...', 'info');
        
        try {
            const indexPath = path.join(this.publicDir, 'index.html');
            if (!fs.existsSync(indexPath)) {
                this.log('Built site not found', 'error');
                return false;
            }

            const indexContent = fs.readFileSync(indexPath, 'utf8');
            
            // Check for accessibility JavaScript
            const a11yJS = path.join(this.staticDir, 'js', 'accessibility.js');
            if (fs.existsSync(a11yJS)) {
                this.log('Accessibility JavaScript found', 'success');
            } else {
                this.log('Accessibility JavaScript not found', 'warning');
            }

            // Check for skip links
            if (indexContent.includes('skip-link') || indexContent.includes('skip to')) {
                this.log('Skip navigation links found', 'success');
            } else {
                this.log('Skip navigation links not found', 'warning');
            }

            // Check for ARIA landmarks
            const ariaLandmarks = ['main', 'navigation', 'banner', 'contentinfo', 'complementary'];
            let landmarksFound = 0;
            
            ariaLandmarks.forEach(landmark => {
                if (indexContent.includes(`role="${landmark}"`) || indexContent.includes(`<${landmark}`)) {
                    this.log(`ARIA landmark found: ${landmark}`, 'success');
                    landmarksFound++;
                }
            });

            return landmarksFound >= 2; // At least main and navigation should be present
        } catch (error) {
            this.log(`Accessibility features test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test performance features
    testPerformanceFeatures() {
        this.log('Testing performance features...', 'info');
        
        try {
            // Check for performance JavaScript
            const perfJS = path.join(this.staticDir, 'js', 'performance.js');
            if (fs.existsSync(perfJS)) {
                this.log('Performance JavaScript found', 'success');
            }

            // Check for service worker
            const swPath = path.join(this.staticDir, 'sw.js');
            if (fs.existsSync(swPath)) {
                this.log('Service worker found', 'success');
            }

            // Check for manifest
            const manifestPath = path.join(this.publicDir, 'manifest.json');
            if (fs.existsSync(manifestPath)) {
                this.log('Web app manifest found', 'success');
            }

            // Check for minified assets
            const cssFiles = fs.readdirSync(path.join(this.publicDir, 'css')).filter(f => f.endsWith('.css'));
            const jsFiles = fs.readdirSync(path.join(this.publicDir, 'js')).filter(f => f.endsWith('.js'));

            if (cssFiles.length > 0) {
                this.log(`CSS files found: ${cssFiles.length}`, 'success');
            }

            if (jsFiles.length > 0) {
                this.log(`JavaScript files found: ${jsFiles.length}`, 'success');
            }

            return true;
        } catch (error) {
            this.log(`Performance features test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Run all functionality tests
    async runAllTests() {
        this.log('Starting functionality tests...', 'info');
        this.log('='.repeat(60), 'info');

        const tests = [
            { name: 'Search Functionality', fn: () => this.testSearchFunctionality() },
            { name: 'Navigation Functionality', fn: () => this.testNavigationFunctionality() },
            { name: 'Shortcode Functionality', fn: () => this.testShortcodeFunctionality() },
            { name: 'Form Functionality', fn: () => this.testFormFunctionality() },
            { name: 'Image Gallery Functionality', fn: () => this.testImageGalleryFunctionality() },
            { name: 'Accessibility Features', fn: () => this.testAccessibilityFeatures() },
            { name: 'Performance Features', fn: () => this.testPerformanceFeatures() }
        ];

        let allTestsPassed = true;

        for (const test of tests) {
            this.log(`\nRunning ${test.name} test...`, 'info');
            const result = test.fn();
            if (!result) {
                allTestsPassed = false;
            }
        }

        // Summary
        this.log('\n' + '='.repeat(60), 'info');
        this.log('FUNCTIONALITY TEST SUMMARY', 'info');
        this.log('='.repeat(60), 'info');
        this.log(`✅ Passed: ${this.results.passed.length}`, 'success');
        this.log(`⚠️  Warnings: ${this.results.warnings.length}`, 'warning');
        this.log(`❌ Errors: ${this.results.failed.length}`, 'error');

        if (this.results.failed.length > 0) {
            this.log('\nERRORS FOUND:', 'error');
            this.results.failed.forEach(error => this.log(`  - ${error}`, 'error'));
        }

        if (this.results.warnings.length > 0) {
            this.log('\nWARNINGS:', 'warning');
            this.results.warnings.forEach(warning => this.log(`  - ${warning}`, 'warning'));
        }

        this.log(`\nOverall Result: ${allTestsPassed ? 'PASS' : 'FAIL'}`, 
                 allTestsPassed ? 'success' : 'error');

        return allTestsPassed;
    }
}

// Run tests if called directly
if (require.main === module) {
    const tester = new FunctionalityTester();
    tester.runAllTests().then(success => {
        process.exit(success ? 0 : 1);
    }).catch(error => {
        console.error('Functionality test runner failed:', error);
        process.exit(1);
    });
}

module.exports = FunctionalityTester;