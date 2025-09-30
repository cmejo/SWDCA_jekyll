#!/usr/bin/env node

/**
 * Responsive Design Verification Script
 * Tests responsive design across different device types and screen sizes
 */

const fs = require('fs');
const path = require('path');

class ResponsiveVerifier {
    constructor() {
        this.siteRoot = path.join(__dirname, '..');
        this.results = {
            passed: [],
            warnings: [],
            errors: []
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
        
        if (type === 'error') this.results.errors.push(message);
        else if (type === 'warning') this.results.warnings.push(message);
        else if (type === 'success') this.results.passed.push(message);
    }

    // Test CSS Media Queries
    testMediaQueries() {
        this.log('Testing CSS media queries...', 'info');
        
        try {
            const customCSSPath = path.join(this.siteRoot, 'static', 'css', 'custom.css');
            
            if (!fs.existsSync(customCSSPath)) {
                this.log('Custom CSS file not found', 'warning');
                return false;
            }

            const cssContent = fs.readFileSync(customCSSPath, 'utf8');
            
            // Check for standard breakpoints
            const breakpoints = [
                { name: 'Mobile', pattern: /@media.*max-width.*768px/i },
                { name: 'Tablet', pattern: /@media.*min-width.*768px.*max-width.*992px/i },
                { name: 'Desktop', pattern: /@media.*min-width.*992px/i },
                { name: 'Large Desktop', pattern: /@media.*min-width.*1200px/i }
            ];

            let foundBreakpoints = 0;
            for (const breakpoint of breakpoints) {
                if (breakpoint.pattern.test(cssContent)) {
                    this.log(`${breakpoint.name} breakpoint found`, 'success');
                    foundBreakpoints++;
                } else {
                    this.log(`${breakpoint.name} breakpoint missing`, 'warning');
                }
            }

            // Check for responsive utilities
            const responsiveClasses = [
                'hidden-xs', 'hidden-sm', 'hidden-md', 'hidden-lg',
                'visible-xs', 'visible-sm', 'visible-md', 'visible-lg',
                'col-xs-', 'col-sm-', 'col-md-', 'col-lg-'
            ];

            let foundClasses = 0;
            for (const className of responsiveClasses) {
                if (cssContent.includes(className)) {
                    foundClasses++;
                }
            }

            this.log(`Found ${foundClasses} responsive utility classes`, foundClasses > 0 ? 'success' : 'warning');
            
            return foundBreakpoints >= 2;
        } catch (error) {
            this.log(`Media query test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test Mobile Navigation
    testMobileNavigation() {
        this.log('Testing mobile navigation...', 'info');
        
        try {
            // Check mobile navigation JavaScript
            const mobileNavPath = path.join(this.siteRoot, 'static', 'js', 'mobile-nav.js');
            
            if (!fs.existsSync(mobileNavPath)) {
                this.log('Mobile navigation script not found', 'warning');
                return false;
            }

            const navContent = fs.readFileSync(mobileNavPath, 'utf8');
            
            // Check for mobile navigation features
            const mobileFeatures = [
                'hamburger', 'toggle', 'menu', 'mobile', 'responsive',
                'click', 'touch', 'collapse', 'expand'
            ];

            let foundFeatures = 0;
            for (const feature of mobileFeatures) {
                if (navContent.toLowerCase().includes(feature)) {
                    foundFeatures++;
                }
            }

            this.log(`Mobile navigation has ${foundFeatures} responsive features`, 'success');

            // Check navigation layout template
            const navLayoutPath = path.join(this.siteRoot, 'layouts', 'partials', 'nav.html');
            if (fs.existsSync(navLayoutPath)) {
                const navLayout = fs.readFileSync(navLayoutPath, 'utf8');
                
                // Check for responsive navigation elements
                const navElements = [
                    'navbar-toggle', 'navbar-collapse', 'hamburger',
                    'mobile-menu', 'responsive-nav'
                ];

                let foundElements = 0;
                for (const element of navElements) {
                    if (navLayout.includes(element)) {
                        foundElements++;
                    }
                }

                this.log(`Navigation template has ${foundElements} responsive elements`, 'success');
            }

            return foundFeatures >= 3;
        } catch (error) {
            this.log(`Mobile navigation test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test Image Responsiveness
    testImageResponsiveness() {
        this.log('Testing image responsiveness...', 'info');
        
        try {
            // Check for responsive image classes in CSS
            const customCSSPath = path.join(this.siteRoot, 'static', 'css', 'custom.css');
            
            if (fs.existsSync(customCSSPath)) {
                const cssContent = fs.readFileSync(customCSSPath, 'utf8');
                
                // Check for responsive image styles
                const imageClasses = [
                    'img-responsive', 'img-fluid', 'responsive-img',
                    'max-width: 100%', 'height: auto'
                ];

                let foundImageStyles = 0;
                for (const imageClass of imageClasses) {
                    if (cssContent.includes(imageClass)) {
                        foundImageStyles++;
                        this.log(`Responsive image style found: ${imageClass}`, 'success');
                    }
                }

                if (foundImageStyles === 0) {
                    this.log('No responsive image styles found', 'warning');
                }
            }

            // Check layout templates for responsive image usage
            const layoutsDir = path.join(this.siteRoot, 'layouts');
            const layoutFiles = this.getAllFiles(layoutsDir, '.html');
            
            let responsiveImageCount = 0;
            for (const layoutFile of layoutFiles) {
                const content = fs.readFileSync(layoutFile, 'utf8');
                if (content.includes('img-responsive') || 
                    content.includes('img-fluid') || 
                    content.includes('class="responsive')) {
                    responsiveImageCount++;
                }
            }

            this.log(`${responsiveImageCount} layout files use responsive images`, 'success');
            
            return true;
        } catch (error) {
            this.log(`Image responsiveness test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test Viewport Configuration
    testViewportConfiguration() {
        this.log('Testing viewport configuration...', 'info');
        
        try {
            // Check head partial for viewport meta tag
            const headPartialPath = path.join(this.siteRoot, 'layouts', 'partials', 'head.html');
            
            if (!fs.existsSync(headPartialPath)) {
                this.log('Head partial not found', 'warning');
                return false;
            }

            const headContent = fs.readFileSync(headPartialPath, 'utf8');
            
            // Check for viewport meta tag
            if (headContent.includes('name="viewport"')) {
                this.log('Viewport meta tag found', 'success');
                
                // Check for proper viewport configuration
                if (headContent.includes('width=device-width') && 
                    headContent.includes('initial-scale=1')) {
                    this.log('Proper viewport configuration found', 'success');
                    return true;
                } else {
                    this.log('Viewport configuration incomplete', 'warning');
                    return false;
                }
            } else {
                this.log('Viewport meta tag missing', 'error');
                return false;
            }
        } catch (error) {
            this.log(`Viewport configuration test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test Touch-Friendly Elements
    testTouchFriendly() {
        this.log('Testing touch-friendly elements...', 'info');
        
        try {
            const customCSSPath = path.join(this.siteRoot, 'static', 'css', 'custom.css');
            
            if (fs.existsSync(customCSSPath)) {
                const cssContent = fs.readFileSync(customCSSPath, 'utf8');
                
                // Check for touch-friendly sizing
                const touchFeatures = [
                    'min-height: 44px', 'min-height: 48px', 'padding: 12px',
                    'touch-action', 'tap-highlight', 'user-select'
                ];

                let foundTouchFeatures = 0;
                for (const feature of touchFeatures) {
                    if (cssContent.includes(feature)) {
                        foundTouchFeatures++;
                        this.log(`Touch-friendly feature found: ${feature}`, 'success');
                    }
                }

                if (foundTouchFeatures === 0) {
                    this.log('No specific touch-friendly styles found', 'warning');
                }
            }

            // Check for touch event handling in JavaScript
            const jsFiles = this.getAllFiles(path.join(this.siteRoot, 'static', 'js'), '.js');
            let touchEventCount = 0;
            
            for (const jsFile of jsFiles) {
                const content = fs.readFileSync(jsFile, 'utf8');
                if (content.includes('touchstart') || 
                    content.includes('touchend') || 
                    content.includes('touchmove')) {
                    touchEventCount++;
                }
            }

            this.log(`${touchEventCount} JavaScript files handle touch events`, 'success');
            
            return true;
        } catch (error) {
            this.log(`Touch-friendly test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test Bootstrap Grid System
    testBootstrapGrid() {
        this.log('Testing Bootstrap grid system usage...', 'info');
        
        try {
            const layoutsDir = path.join(this.siteRoot, 'layouts');
            const layoutFiles = this.getAllFiles(layoutsDir, '.html');
            
            let gridUsageCount = 0;
            const gridClasses = ['container', 'row', 'col-', 'col-xs-', 'col-sm-', 'col-md-', 'col-lg-'];
            
            for (const layoutFile of layoutFiles) {
                const content = fs.readFileSync(layoutFile, 'utf8');
                let hasGrid = false;
                
                for (const gridClass of gridClasses) {
                    if (content.includes(gridClass)) {
                        hasGrid = true;
                        break;
                    }
                }
                
                if (hasGrid) {
                    gridUsageCount++;
                }
            }

            this.log(`${gridUsageCount} layout files use Bootstrap grid system`, 'success');
            
            // Check for proper grid structure in key layouts
            const keyLayouts = ['index.html', '_default/single.html', '_default/list.html'];
            for (const layout of keyLayouts) {
                const layoutPath = path.join(this.siteRoot, 'layouts', layout);
                if (fs.existsSync(layoutPath)) {
                    const content = fs.readFileSync(layoutPath, 'utf8');
                    if (content.includes('container') && content.includes('row')) {
                        this.log(`Proper grid structure in ${layout}`, 'success');
                    } else {
                        this.log(`Grid structure missing in ${layout}`, 'warning');
                    }
                }
            }
            
            return gridUsageCount > 0;
        } catch (error) {
            this.log(`Bootstrap grid test failed: ${error.message}`, 'error');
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

    // Run all responsive design tests
    async runAllTests() {
        this.log('Starting responsive design verification...', 'info');
        this.log('='.repeat(50), 'info');
        
        const tests = [
            { name: 'Media Queries', method: this.testMediaQueries },
            { name: 'Mobile Navigation', method: this.testMobileNavigation },
            { name: 'Image Responsiveness', method: this.testImageResponsiveness },
            { name: 'Viewport Configuration', method: this.testViewportConfiguration },
            { name: 'Touch-Friendly Elements', method: this.testTouchFriendly },
            { name: 'Bootstrap Grid System', method: this.testBootstrapGrid }
        ];

        let passedTests = 0;
        
        for (const test of tests) {
            this.log(`\n--- ${test.name} Test ---`, 'info');
            try {
                const result = test.method.call(this);
                if (result) {
                    passedTests++;
                    this.log(`${test.name} test passed`, 'success');
                } else {
                    this.log(`${test.name} test failed`, 'error');
                }
            } catch (error) {
                this.log(`${test.name} test error: ${error.message}`, 'error');
            }
        }

        // Final report
        this.log('\n' + '='.repeat(50), 'info');
        this.log('RESPONSIVE DESIGN VERIFICATION RESULTS', 'info');
        this.log('='.repeat(50), 'info');
        this.log(`Tests Passed: ${passedTests}/${tests.length}`, passedTests === tests.length ? 'success' : 'warning');
        this.log(`Successful Checks: ${this.results.passed.length}`, 'success');
        this.log(`Warnings: ${this.results.warnings.length}`, this.results.warnings.length > 0 ? 'warning' : 'success');
        this.log(`Errors: ${this.results.errors.length}`, this.results.errors.length > 0 ? 'error' : 'success');

        const success = this.results.errors.length === 0 && passedTests >= tests.length * 0.7;
        this.log(`\nOverall Result: ${success ? 'PASS' : 'FAIL'}`, success ? 'success' : 'error');
        
        return success;
    }
}

// Run the tests if this script is executed directly
if (require.main === module) {
    const verifier = new ResponsiveVerifier();
    verifier.runAllTests().then(success => {
        process.exit(success ? 0 : 1);
    }).catch(error => {
        console.error('Responsive verification failed:', error);
        process.exit(1);
    });
}

module.exports = ResponsiveVerifier;