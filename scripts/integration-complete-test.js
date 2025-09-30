#!/usr/bin/env node

/**
 * Complete Integration Test Suite for Spanish Water Dog Club Website
 * Tests all components, layouts, shortcodes, navigation, and functionality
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
        this.configFile = path.join(this.siteRoot, 'config.yaml');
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

    // Test 1: Configuration and Structure
    testConfiguration() {
        this.log('Testing site configuration...', 'info');
        
        try {
            // Check config file exists
            if (!fs.existsSync(this.configFile)) {
                this.log('config.yaml file not found', 'error');
                return false;
            }

            // Check required directories
            const requiredDirs = ['content', 'layouts', 'static', 'themes'];
            for (const dir of requiredDirs) {
                const dirPath = path.join(this.siteRoot, dir);
                if (!fs.existsSync(dirPath)) {
                    this.log(`Required directory missing: ${dir}`, 'error');
                } else {
                    this.log(`Directory exists: ${dir}`, 'success');
                }
            }

            // Check theme installation
            const themePath = path.join(this.siteRoot, 'themes', 'hugo-universal-theme');
            if (!fs.existsSync(themePath)) {
                this.log('Hugo Universal theme not found', 'error');
            } else {
                this.log('Hugo Universal theme installed', 'success');
            }

            return true;
        } catch (error) {
            this.log(`Configuration test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test 2: Content Structure and Archetypes
    testContentStructure() {
        this.log('Testing content structure...', 'info');
        
        try {
            const requiredSections = [
                'breed', 'health', 'training', 'membership', 
                'events', 'breeders', 'resources', 'contact'
            ];

            for (const section of requiredSections) {
                const sectionPath = path.join(this.contentDir, section);
                if (!fs.existsSync(sectionPath)) {
                    this.log(`Content section missing: ${section}`, 'error');
                } else {
                    // Check for _index.md
                    const indexPath = path.join(sectionPath, '_index.md');
                    if (!fs.existsSync(indexPath)) {
                        this.log(`Section index missing: ${section}/_index.md`, 'warning');
                    } else {
                        this.log(`Content section complete: ${section}`, 'success');
                    }
                }
            }

            // Check archetypes
            const archetypesDir = path.join(this.siteRoot, 'archetypes');
            if (fs.existsSync(archetypesDir)) {
                const archetypes = fs.readdirSync(archetypesDir);
                this.log(`Found ${archetypes.length} archetypes: ${archetypes.join(', ')}`, 'success');
            }

            return true;
        } catch (error) {
            this.log(`Content structure test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test 3: Layout Templates
    testLayouts() {
        this.log('Testing layout templates...', 'info');
        
        try {
            const requiredLayouts = [
                '_default/single.html',
                '_default/list.html',
                'index.html',
                '404.html'
            ];

            for (const layout of requiredLayouts) {
                const layoutPath = path.join(this.layoutsDir, layout);
                if (!fs.existsSync(layoutPath)) {
                    this.log(`Layout missing: ${layout}`, 'error');
                } else {
                    this.log(`Layout exists: ${layout}`, 'success');
                }
            }

            // Check section-specific layouts
            const sectionLayouts = [
                'breed', 'health', 'training', 'membership',
                'events', 'breeders', 'resources', 'contact'
            ];

            for (const section of sectionLayouts) {
                const sectionLayoutDir = path.join(this.layoutsDir, section);
                if (fs.existsSync(sectionLayoutDir)) {
                    const layouts = fs.readdirSync(sectionLayoutDir);
                    this.log(`Section ${section} has ${layouts.length} custom layouts`, 'success');
                }
            }

            // Check partials
            const partialsDir = path.join(this.layoutsDir, 'partials');
            if (fs.existsSync(partialsDir)) {
                const partials = fs.readdirSync(partialsDir);
                this.log(`Found ${partials.length} partial templates`, 'success');
            }

            return true;
        } catch (error) {
            this.log(`Layout test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test 4: Shortcodes
    testShortcodes() {
        this.log('Testing shortcodes...', 'info');
        
        try {
            const shortcodesDir = path.join(this.layoutsDir, 'shortcodes');
            if (!fs.existsSync(shortcodesDir)) {
                this.log('Shortcodes directory not found', 'warning');
                return true;
            }

            const shortcodes = fs.readdirSync(shortcodesDir);
            const expectedShortcodes = [
                'gallery.html',
                'testimonial.html',
                'health-test.html',
                'event-calendar.html',
                'breeder-card.html'
            ];

            for (const shortcode of expectedShortcodes) {
                if (shortcodes.includes(shortcode)) {
                    this.log(`Shortcode exists: ${shortcode}`, 'success');
                } else {
                    this.log(`Shortcode missing: ${shortcode}`, 'warning');
                }
            }

            // Test shortcode syntax
            for (const shortcode of shortcodes) {
                const shortcodePath = path.join(shortcodesDir, shortcode);
                const content = fs.readFileSync(shortcodePath, 'utf8');
                
                // Basic syntax check
                if (content.includes('{{') && content.includes('}}')) {
                    this.log(`Shortcode syntax valid: ${shortcode}`, 'success');
                } else {
                    this.log(`Shortcode syntax issue: ${shortcode}`, 'warning');
                }
            }

            return true;
        } catch (error) {
            this.log(`Shortcode test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test 5: Static Assets
    testStaticAssets() {
        this.log('Testing static assets...', 'info');
        
        try {
            const requiredAssets = [
                'css/custom.css',
                'js/accessibility.js',
                'js/mobile-nav.js',
                'js/search.js',
                'js/contact-form.js'
            ];

            for (const asset of requiredAssets) {
                const assetPath = path.join(this.staticDir, asset);
                if (!fs.existsSync(assetPath)) {
                    this.log(`Static asset missing: ${asset}`, 'warning');
                } else {
                    this.log(`Static asset exists: ${asset}`, 'success');
                }
            }

            // Check for images directory
            const imgDir = path.join(this.staticDir, 'img');
            if (fs.existsSync(imgDir)) {
                const images = fs.readdirSync(imgDir);
                this.log(`Found ${images.length} images in static/img`, 'success');
            }

            return true;
        } catch (error) {
            this.log(`Static assets test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test 6: Navigation Structure
    testNavigation() {
        this.log('Testing navigation structure...', 'info');
        
        try {
            // Read config to check menu structure
            const configContent = fs.readFileSync(this.configFile, 'utf8');
            
            // Check for main menu items
            const mainMenuItems = [
                'Home', 'About the Breed', 'Health', 'Training',
                'Membership', 'Events', 'Breeders', 'Resources', 'Contact'
            ];

            for (const item of mainMenuItems) {
                if (configContent.includes(item)) {
                    this.log(`Navigation item configured: ${item}`, 'success');
                } else {
                    this.log(`Navigation item missing: ${item}`, 'warning');
                }
            }

            // Check for submenu structure
            const submenus = ['breed:', 'health:', 'training:', 'membership:', 'events:', 'breeders:', 'resources:'];
            for (const submenu of submenus) {
                if (configContent.includes(submenu)) {
                    this.log(`Submenu configured: ${submenu.replace(':', '')}`, 'success');
                }
            }

            return true;
        } catch (error) {
            this.log(`Navigation test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test 7: SEO Configuration
    testSEOConfiguration() {
        this.log('Testing SEO configuration...', 'info');
        
        try {
            const configContent = fs.readFileSync(this.configFile, 'utf8');
            
            // Check for SEO essentials
            const seoElements = [
                'enableRobotsTXT: true',
                'sitemap:',
                'opengraph:',
                'twitter:',
                'organization:'
            ];

            for (const element of seoElements) {
                if (configContent.includes(element)) {
                    this.log(`SEO element configured: ${element}`, 'success');
                } else {
                    this.log(`SEO element missing: ${element}`, 'warning');
                }
            }

            // Check for robots.txt
            const robotsPath = path.join(this.staticDir, 'robots.txt');
            if (fs.existsSync(robotsPath)) {
                this.log('robots.txt exists', 'success');
            }

            return true;
        } catch (error) {
            this.log(`SEO configuration test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test 8: Responsive Design Elements
    testResponsiveDesign() {
        this.log('Testing responsive design elements...', 'info');
        
        try {
            // Check custom CSS for responsive elements
            const customCSSPath = path.join(this.staticDir, 'css', 'custom.css');
            if (fs.existsSync(customCSSPath)) {
                const cssContent = fs.readFileSync(customCSSPath, 'utf8');
                
                // Check for media queries
                const mediaQueries = cssContent.match(/@media[^{]+\{/g);
                if (mediaQueries && mediaQueries.length > 0) {
                    this.log(`Found ${mediaQueries.length} media queries in custom CSS`, 'success');
                } else {
                    this.log('No media queries found in custom CSS', 'warning');
                }

                // Check for responsive classes
                const responsiveClasses = ['hidden-xs', 'hidden-sm', 'hidden-md', 'hidden-lg', 'visible-xs', 'visible-sm'];
                for (const className of responsiveClasses) {
                    if (cssContent.includes(className)) {
                        this.log(`Responsive class found: ${className}`, 'success');
                    }
                }
            }

            // Check mobile navigation
            const mobileNavPath = path.join(this.staticDir, 'js', 'mobile-nav.js');
            if (fs.existsSync(mobileNavPath)) {
                this.log('Mobile navigation script exists', 'success');
            }

            return true;
        } catch (error) {
            this.log(`Responsive design test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test 9: Accessibility Features
    testAccessibility() {
        this.log('Testing accessibility features...', 'info');
        
        try {
            // Check accessibility JavaScript
            const a11yPath = path.join(this.staticDir, 'js', 'accessibility.js');
            if (fs.existsSync(a11yPath)) {
                this.log('Accessibility script exists', 'success');
                
                const a11yContent = fs.readFileSync(a11yPath, 'utf8');
                
                // Check for accessibility features
                const a11yFeatures = ['aria-label', 'tabindex', 'focus', 'keyboard', 'screen reader'];
                for (const feature of a11yFeatures) {
                    if (a11yContent.toLowerCase().includes(feature.toLowerCase())) {
                        this.log(`Accessibility feature implemented: ${feature}`, 'success');
                    }
                }
            }

            // Check layouts for accessibility attributes
            const layoutFiles = this.getAllFiles(this.layoutsDir, '.html');
            let accessibilityCount = 0;
            
            for (const layoutFile of layoutFiles) {
                const content = fs.readFileSync(layoutFile, 'utf8');
                if (content.includes('aria-') || content.includes('role=') || content.includes('tabindex')) {
                    accessibilityCount++;
                }
            }
            
            this.log(`${accessibilityCount} layout files contain accessibility attributes`, 'success');

            return true;
        } catch (error) {
            this.log(`Accessibility test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test 10: Hugo Build Test
    testHugoBuild() {
        this.log('Testing Hugo build process...', 'info');
        
        try {
            // Change to site directory
            process.chdir(this.siteRoot);
            
            // Run Hugo build
            this.log('Running Hugo build...', 'info');
            const buildOutput = execSync('hugo --minify --gc --cleanDestinationDir', { 
                encoding: 'utf8',
                timeout: 30000 
            });
            
            this.log('Hugo build completed successfully', 'success');
            
            // Check if public directory was created
            const publicDir = path.join(this.siteRoot, 'public');
            if (fs.existsSync(publicDir)) {
                const files = this.getAllFiles(publicDir, '.html');
                this.log(`Generated ${files.length} HTML files`, 'success');
                
                // Check for key pages
                const keyPages = ['index.html', '404.html', 'sitemap.xml'];
                for (const page of keyPages) {
                    const pagePath = path.join(publicDir, page);
                    if (fs.existsSync(pagePath)) {
                        this.log(`Key page generated: ${page}`, 'success');
                    } else {
                        this.log(`Key page missing: ${page}`, 'error');
                    }
                }
            }

            return true;
        } catch (error) {
            this.log(`Hugo build failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Helper method to get all files with specific extension
    getAllFiles(dir, ext) {
        const files = [];
        
        function traverse(currentDir) {
            if (!fs.existsSync(currentDir)) return;
            
            const items = fs.readdirSync(currentDir);
            for (const item of items) {
                const itemPath = path.join(currentDir, item);
                const stat = fs.statSync(itemPath);
                
                if (stat.isDirectory()) {
                    traverse(itemPath);
                } else if (item.endsWith(ext)) {
                    files.push(itemPath);
                }
            }
        }
        
        traverse(dir);
        return files;
    }

    // Run all tests
    async runAllTests() {
        this.log('Starting complete integration test suite...', 'info');
        this.log('='.repeat(60), 'info');
        
        const tests = [
            { name: 'Configuration', method: this.testConfiguration },
            { name: 'Content Structure', method: this.testContentStructure },
            { name: 'Layout Templates', method: this.testLayouts },
            { name: 'Shortcodes', method: this.testShortcodes },
            { name: 'Static Assets', method: this.testStaticAssets },
            { name: 'Navigation', method: this.testNavigation },
            { name: 'SEO Configuration', method: this.testSEOConfiguration },
            { name: 'Responsive Design', method: this.testResponsiveDesign },
            { name: 'Accessibility', method: this.testAccessibility },
            { name: 'Hugo Build', method: this.testHugoBuild }
        ];

        let passedTests = 0;
        
        for (const test of tests) {
            this.log(`\n--- Running ${test.name} Test ---`, 'info');
            try {
                const result = test.method.call(this);
                if (result) {
                    passedTests++;
                    this.log(`${test.name} test completed`, 'success');
                } else {
                    this.log(`${test.name} test failed`, 'error');
                }
            } catch (error) {
                this.log(`${test.name} test threw error: ${error.message}`, 'error');
            }
        }

        // Final report
        this.log('\n' + '='.repeat(60), 'info');
        this.log('INTEGRATION TEST RESULTS', 'info');
        this.log('='.repeat(60), 'info');
        this.log(`Tests Passed: ${passedTests}/${tests.length}`, passedTests === tests.length ? 'success' : 'warning');
        this.log(`Successful Checks: ${this.passed.length}`, 'success');
        this.log(`Warnings: ${this.warnings.length}`, this.warnings.length > 0 ? 'warning' : 'success');
        this.log(`Errors: ${this.errors.length}`, this.errors.length > 0 ? 'error' : 'success');

        if (this.errors.length > 0) {
            this.log('\nERRORS FOUND:', 'error');
            this.errors.forEach(error => this.log(`  - ${error}`, 'error'));
        }

        if (this.warnings.length > 0) {
            this.log('\nWARNINGS:', 'warning');
            this.warnings.forEach(warning => this.log(`  - ${warning}`, 'warning'));
        }

        const success = this.errors.length === 0 && passedTests >= tests.length * 0.8;
        this.log(`\nOverall Result: ${success ? 'PASS' : 'FAIL'}`, success ? 'success' : 'error');
        
        return success;
    }
}

// Run the tests if this script is executed directly
if (require.main === module) {
    const tester = new IntegrationTester();
    tester.runAllTests().then(success => {
        process.exit(success ? 0 : 1);
    }).catch(error => {
        console.error('Test suite failed:', error);
        process.exit(1);
    });
}

module.exports = IntegrationTester;