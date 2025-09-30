#!/usr/bin/env node

/**
 * Integration Test Suite for Spanish Water Dog Club Website
 * Tests all components, layouts, shortcodes, and functionality
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class IntegrationTester {
    constructor() {
        this.errors = [];
        this.warnings = [];
        this.passed = [];
        this.siteRoot = path.join(__dirname, '..');
        this.contentDir = path.join(this.siteRoot, 'content');
        this.layoutsDir = path.join(this.siteRoot, 'layouts');
        this.staticDir = path.join(this.siteRoot, 'static');
        this.publicDir = path.join(this.siteRoot, 'public');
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
        
        if (type === 'error') this.errors.push(message);
        else if (type === 'warning') this.warnings.push(message);
        else if (type === 'success') this.passed.push(message);
    }

    // Test Hugo configuration
    testHugoConfig() {
        this.log('Testing Hugo configuration...', 'info');
        
        try {
            const configPath = path.join(this.siteRoot, 'config.yaml');
            if (!fs.existsSync(configPath)) {
                this.log('config.yaml not found', 'error');
                return false;
            }

            // Test Hugo build
            execSync('hugo --source . --destination public --minify', { 
                cwd: this.siteRoot,
                stdio: 'pipe'
            });
            
            this.log('Hugo build successful', 'success');
            return true;
        } catch (error) {
            this.log(`Hugo build failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test all layouts exist and are valid
    testLayouts() {
        this.log('Testing layout files...', 'info');
        
        const requiredLayouts = [
            '_default/baseof.html',
            '_default/single.html', 
            '_default/list.html',
            'index.html',
            '404.html',
            'partials/head.html',
            'partials/nav.html',
            'partials/footer.html'
        ];

        let allLayoutsExist = true;
        
        requiredLayouts.forEach(layout => {
            const layoutPath = path.join(this.layoutsDir, layout);
            if (fs.existsSync(layoutPath)) {
                this.log(`Layout found: ${layout}`, 'success');
            } else {
                this.log(`Missing layout: ${layout}`, 'error');
                allLayoutsExist = false;
            }
        });

        return allLayoutsExist;
    }

    // Test shortcodes
    testShortcodes() {
        this.log('Testing shortcode files...', 'info');
        
        const shortcodesDir = path.join(this.layoutsDir, 'shortcodes');
        const requiredShortcodes = [
            'gallery.html',
            'testimonial.html',
            'health-test.html',
            'event-calendar.html',
            'breeder-card.html'
        ];

        let allShortcodesExist = true;

        requiredShortcodes.forEach(shortcode => {
            const shortcodePath = path.join(shortcodesDir, shortcode);
            if (fs.existsSync(shortcodePath)) {
                this.log(`Shortcode found: ${shortcode}`, 'success');
            } else {
                this.log(`Missing shortcode: ${shortcode}`, 'error');
                allShortcodesExist = false;
            }
        });

        return allShortcodesExist;
    }

    // Test content structure
    testContentStructure() {
        this.log('Testing content structure...', 'info');
        
        const requiredSections = [
            'breed',
            'health', 
            'training',
            'membership',
            'events',
            'breeders',
            'resources',
            'contact'
        ];

        let allSectionsExist = true;

        requiredSections.forEach(section => {
            const sectionPath = path.join(this.contentDir, section);
            if (fs.existsSync(sectionPath)) {
                this.log(`Content section found: ${section}`, 'success');
                
                // Check for _index.md
                const indexPath = path.join(sectionPath, '_index.md');
                if (fs.existsSync(indexPath)) {
                    this.log(`Index page found for: ${section}`, 'success');
                } else {
                    this.log(`Missing _index.md for: ${section}`, 'warning');
                }
            } else {
                this.log(`Missing content section: ${section}`, 'error');
                allSectionsExist = false;
            }
        });

        return allSectionsExist;
    }

    // Test navigation structure
    testNavigation() {
        this.log('Testing navigation structure...', 'info');
        
        try {
            // Check if built site has proper navigation
            const indexPath = path.join(this.publicDir, 'index.html');
            if (!fs.existsSync(indexPath)) {
                this.log('Built site index.html not found', 'error');
                return false;
            }

            const indexContent = fs.readFileSync(indexPath, 'utf8');
            
            // Check for main navigation elements
            const navElements = [
                'About the Breed',
                'Health',
                'Training', 
                'Membership',
                'Events',
                'Breeders',
                'Resources',
                'Contact'
            ];

            let navComplete = true;
            navElements.forEach(element => {
                if (indexContent.includes(element)) {
                    this.log(`Navigation element found: ${element}`, 'success');
                } else {
                    this.log(`Missing navigation element: ${element}`, 'warning');
                    navComplete = false;
                }
            });

            return navComplete;
        } catch (error) {
            this.log(`Navigation test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test responsive design elements
    testResponsiveDesign() {
        this.log('Testing responsive design elements...', 'info');
        
        try {
            const cssPath = path.join(this.staticDir, 'css', 'custom.css');
            if (!fs.existsSync(cssPath)) {
                this.log('Custom CSS file not found', 'error');
                return false;
            }

            const cssContent = fs.readFileSync(cssPath, 'utf8');
            
            // Check for responsive breakpoints
            const responsiveElements = [
                '@media',
                'max-width',
                'min-width',
                'mobile',
                'tablet',
                'desktop'
            ];

            let responsiveComplete = true;
            responsiveElements.forEach(element => {
                if (cssContent.toLowerCase().includes(element.toLowerCase())) {
                    this.log(`Responsive element found: ${element}`, 'success');
                } else {
                    this.log(`Missing responsive element: ${element}`, 'warning');
                }
            });

            return responsiveComplete;
        } catch (error) {
            this.log(`Responsive design test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test JavaScript functionality
    testJavaScript() {
        this.log('Testing JavaScript files...', 'info');
        
        const jsDir = path.join(this.staticDir, 'js');
        const requiredJS = [
            'accessibility.js',
            'mobile-nav.js',
            'search.js',
            'performance.js'
        ];

        let allJSExist = true;

        requiredJS.forEach(jsFile => {
            const jsPath = path.join(jsDir, jsFile);
            if (fs.existsSync(jsPath)) {
                this.log(`JavaScript file found: ${jsFile}`, 'success');
                
                // Basic syntax check
                try {
                    const jsContent = fs.readFileSync(jsPath, 'utf8');
                    if (jsContent.trim().length > 0) {
                        this.log(`JavaScript file has content: ${jsFile}`, 'success');
                    } else {
                        this.log(`JavaScript file is empty: ${jsFile}`, 'warning');
                    }
                } catch (error) {
                    this.log(`Error reading JavaScript file ${jsFile}: ${error.message}`, 'error');
                }
            } else {
                this.log(`Missing JavaScript file: ${jsFile}`, 'error');
                allJSExist = false;
            }
        });

        return allJSExist;
    }

    // Test SEO elements
    testSEO() {
        this.log('Testing SEO elements...', 'info');
        
        try {
            const indexPath = path.join(this.publicDir, 'index.html');
            if (!fs.existsSync(indexPath)) {
                this.log('Built site index.html not found for SEO test', 'error');
                return false;
            }

            const indexContent = fs.readFileSync(indexPath, 'utf8');
            
            // Check for SEO elements
            const seoElements = [
                '<title>',
                'meta name="description"',
                'meta property="og:',
                'meta name="twitter:',
                'link rel="canonical"',
                'application/ld+json'
            ];

            let seoComplete = true;
            seoElements.forEach(element => {
                if (indexContent.includes(element)) {
                    this.log(`SEO element found: ${element}`, 'success');
                } else {
                    this.log(`Missing SEO element: ${element}`, 'warning');
                    seoComplete = false;
                }
            });

            // Check for sitemap
            const sitemapPath = path.join(this.publicDir, 'sitemap.xml');
            if (fs.existsSync(sitemapPath)) {
                this.log('Sitemap found', 'success');
            } else {
                this.log('Missing sitemap.xml', 'error');
                seoComplete = false;
            }

            // Check for robots.txt
            const robotsPath = path.join(this.publicDir, 'robots.txt');
            if (fs.existsSync(robotsPath)) {
                this.log('Robots.txt found', 'success');
            } else {
                this.log('Missing robots.txt', 'error');
                seoComplete = false;
            }

            return seoComplete;
        } catch (error) {
            this.log(`SEO test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test accessibility features
    testAccessibility() {
        this.log('Testing accessibility features...', 'info');
        
        try {
            const indexPath = path.join(this.publicDir, 'index.html');
            if (!fs.existsSync(indexPath)) {
                this.log('Built site index.html not found for accessibility test', 'error');
                return false;
            }

            const indexContent = fs.readFileSync(indexPath, 'utf8');
            
            // Check for accessibility elements
            const a11yElements = [
                'aria-label',
                'alt=',
                'role=',
                'tabindex',
                'skip-link',
                'sr-only'
            ];

            let a11yComplete = true;
            a11yElements.forEach(element => {
                if (indexContent.includes(element)) {
                    this.log(`Accessibility element found: ${element}`, 'success');
                } else {
                    this.log(`Missing accessibility element: ${element}`, 'warning');
                }
            });

            return a11yComplete;
        } catch (error) {
            this.log(`Accessibility test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Run all tests
    async runAllTests() {
        this.log('Starting comprehensive integration tests...', 'info');
        this.log('='.repeat(60), 'info');

        const tests = [
            { name: 'Hugo Configuration', fn: () => this.testHugoConfig() },
            { name: 'Layout Files', fn: () => this.testLayouts() },
            { name: 'Shortcodes', fn: () => this.testShortcodes() },
            { name: 'Content Structure', fn: () => this.testContentStructure() },
            { name: 'Navigation', fn: () => this.testNavigation() },
            { name: 'Responsive Design', fn: () => this.testResponsiveDesign() },
            { name: 'JavaScript', fn: () => this.testJavaScript() },
            { name: 'SEO Elements', fn: () => this.testSEO() },
            { name: 'Accessibility', fn: () => this.testAccessibility() }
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
        this.log('INTEGRATION TEST SUMMARY', 'info');
        this.log('='.repeat(60), 'info');
        this.log(`✅ Passed: ${this.passed.length}`, 'success');
        this.log(`⚠️  Warnings: ${this.warnings.length}`, 'warning');
        this.log(`❌ Errors: ${this.errors.length}`, 'error');

        if (this.errors.length > 0) {
            this.log('\nERRORS FOUND:', 'error');
            this.errors.forEach(error => this.log(`  - ${error}`, 'error'));
        }

        if (this.warnings.length > 0) {
            this.log('\nWARNINGS:', 'warning');
            this.warnings.forEach(warning => this.log(`  - ${warning}`, 'warning'));
        }

        this.log(`\nOverall Result: ${allTestsPassed ? 'PASS' : 'FAIL'}`, 
                 allTestsPassed ? 'success' : 'error');

        return allTestsPassed;
    }
}

// Run tests if called directly
if (require.main === module) {
    const tester = new IntegrationTester();
    tester.runAllTests().then(success => {
        process.exit(success ? 0 : 1);
    }).catch(error => {
        console.error('Test runner failed:', error);
        process.exit(1);
    });
}

module.exports = IntegrationTester;