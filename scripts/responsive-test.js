#!/usr/bin/env node

/**
 * Responsive Design Test Suite
 * Tests responsive behavior across different device types
 */

const fs = require('fs');
const path = require('path');

class ResponsiveDesignTester {
    constructor() {
        this.siteRoot = path.join(__dirname, '..');
        this.publicDir = path.join(this.siteRoot, 'public');
        this.staticDir = path.join(this.siteRoot, 'static');
        this.results = {
            mobile: { passed: [], failed: [], warnings: [] },
            tablet: { passed: [], failed: [], warnings: [] },
            desktop: { passed: [], failed: [], warnings: [] }
        };
    }

    log(message, type = 'info', device = null) {
        const timestamp = new Date().toISOString();
        const prefix = {
            'error': '❌',
            'warning': '⚠️',
            'success': '✅',
            'info': 'ℹ️'
        }[type] || 'ℹ️';
        
        const devicePrefix = device ? `[${device.toUpperCase()}] ` : '';
        console.log(`[${timestamp}] ${prefix} ${devicePrefix}${message}`);
        
        if (device && type !== 'info') {
            this.results[device][type === 'error' ? 'failed' : type === 'warning' ? 'warnings' : 'passed'].push(message);
        }
    }

    // Test CSS media queries
    testMediaQueries() {
        this.log('Testing CSS media queries...', 'info');
        
        const cssPath = path.join(this.staticDir, 'css', 'custom.css');
        if (!fs.existsSync(cssPath)) {
            this.log('Custom CSS file not found', 'error');
            return false;
        }

        const cssContent = fs.readFileSync(cssPath, 'utf8');
        
        // Define breakpoints to test
        const breakpoints = {
            mobile: ['max-width: 767px', 'max-width: 768px', 'max-width: 575px'],
            tablet: ['min-width: 768px', 'max-width: 1024px', 'max-width: 991px'],
            desktop: ['min-width: 992px', 'min-width: 1200px', 'min-width: 1024px']
        };

        let allBreakpointsFound = true;

        Object.keys(breakpoints).forEach(device => {
            this.log(`Testing ${device} breakpoints...`, 'info');
            
            let deviceBreakpointFound = false;
            breakpoints[device].forEach(breakpoint => {
                if (cssContent.includes(breakpoint)) {
                    this.log(`Breakpoint found: ${breakpoint}`, 'success', device);
                    deviceBreakpointFound = true;
                }
            });

            if (!deviceBreakpointFound) {
                this.log(`No breakpoints found for ${device}`, 'warning', device);
                allBreakpointsFound = false;
            }
        });

        return allBreakpointsFound;
    }

    // Test responsive navigation
    testResponsiveNavigation() {
        this.log('Testing responsive navigation...', 'info');
        
        try {
            const indexPath = path.join(this.publicDir, 'index.html');
            if (!fs.existsSync(indexPath)) {
                this.log('Built site not found', 'error');
                return false;
            }

            const indexContent = fs.readFileSync(indexPath, 'utf8');
            
            // Check for mobile navigation elements
            const mobileNavElements = [
                'navbar-toggle',
                'hamburger',
                'mobile-menu',
                'collapse',
                'navbar-collapse'
            ];

            let mobileNavFound = false;
            mobileNavElements.forEach(element => {
                if (indexContent.includes(element)) {
                    this.log(`Mobile nav element found: ${element}`, 'success', 'mobile');
                    mobileNavFound = true;
                }
            });

            if (!mobileNavFound) {
                this.log('No mobile navigation elements found', 'warning', 'mobile');
            }

            // Check for responsive classes
            const responsiveClasses = [
                'hidden-xs',
                'hidden-sm', 
                'hidden-md',
                'hidden-lg',
                'visible-xs',
                'visible-sm',
                'visible-md',
                'visible-lg',
                'd-none',
                'd-block',
                'd-sm-none',
                'd-md-block'
            ];

            let responsiveClassesFound = false;
            responsiveClasses.forEach(className => {
                if (indexContent.includes(className)) {
                    this.log(`Responsive class found: ${className}`, 'success', 'mobile');
                    responsiveClassesFound = true;
                }
            });

            return mobileNavFound || responsiveClassesFound;
        } catch (error) {
            this.log(`Navigation test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test image responsiveness
    testResponsiveImages() {
        this.log('Testing responsive images...', 'info');
        
        try {
            const indexPath = path.join(this.publicDir, 'index.html');
            if (!fs.existsSync(indexPath)) {
                this.log('Built site not found', 'error');
                return false;
            }

            const indexContent = fs.readFileSync(indexPath, 'utf8');
            
            // Check for responsive image classes and attributes
            const responsiveImageElements = [
                'img-responsive',
                'img-fluid',
                'class="img-',
                'srcset=',
                'sizes=',
                'loading="lazy"'
            ];

            let responsiveImagesFound = false;
            responsiveImageElements.forEach(element => {
                if (indexContent.includes(element)) {
                    this.log(`Responsive image element found: ${element}`, 'success', 'mobile');
                    responsiveImagesFound = true;
                }
            });

            if (!responsiveImagesFound) {
                this.log('No responsive image elements found', 'warning', 'mobile');
            }

            return responsiveImagesFound;
        } catch (error) {
            this.log(`Image responsiveness test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test grid system
    testGridSystem() {
        this.log('Testing grid system...', 'info');
        
        try {
            const indexPath = path.join(this.publicDir, 'index.html');
            if (!fs.existsSync(indexPath)) {
                this.log('Built site not found', 'error');
                return false;
            }

            const indexContent = fs.readFileSync(indexPath, 'utf8');
            
            // Check for Bootstrap grid classes
            const gridClasses = [
                'col-xs-',
                'col-sm-',
                'col-md-',
                'col-lg-',
                'col-xl-',
                'container',
                'container-fluid',
                'row'
            ];

            let gridSystemFound = false;
            gridClasses.forEach(gridClass => {
                if (indexContent.includes(gridClass)) {
                    this.log(`Grid class found: ${gridClass}`, 'success', 'desktop');
                    gridSystemFound = true;
                }
            });

            if (!gridSystemFound) {
                this.log('No grid system classes found', 'warning', 'desktop');
            }

            return gridSystemFound;
        } catch (error) {
            this.log(`Grid system test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test touch-friendly elements
    testTouchFriendly() {
        this.log('Testing touch-friendly elements...', 'info');
        
        const cssPath = path.join(this.staticDir, 'css', 'custom.css');
        if (!fs.existsSync(cssPath)) {
            this.log('Custom CSS file not found', 'error');
            return false;
        }

        const cssContent = fs.readFileSync(cssPath, 'utf8');
        
        // Check for touch-friendly CSS properties
        const touchElements = [
            'min-height: 44px',
            'min-height: 48px', 
            'padding:',
            'margin:',
            'touch-action',
            'user-select',
            '-webkit-tap-highlight-color'
        ];

        let touchFriendlyFound = false;
        touchElements.forEach(element => {
            if (cssContent.includes(element)) {
                this.log(`Touch-friendly element found: ${element}`, 'success', 'mobile');
                touchFriendlyFound = true;
            }
        });

        if (!touchFriendlyFound) {
            this.log('No touch-friendly elements found', 'warning', 'mobile');
        }

        return touchFriendlyFound;
    }

    // Test viewport meta tag
    testViewportMeta() {
        this.log('Testing viewport meta tag...', 'info');
        
        try {
            const indexPath = path.join(this.publicDir, 'index.html');
            if (!fs.existsSync(indexPath)) {
                this.log('Built site not found', 'error');
                return false;
            }

            const indexContent = fs.readFileSync(indexPath, 'utf8');
            
            if (indexContent.includes('name="viewport"')) {
                this.log('Viewport meta tag found', 'success', 'mobile');
                
                // Check for proper viewport settings
                if (indexContent.includes('width=device-width')) {
                    this.log('Device-width viewport setting found', 'success', 'mobile');
                } else {
                    this.log('Device-width viewport setting missing', 'warning', 'mobile');
                }
                
                if (indexContent.includes('initial-scale=1')) {
                    this.log('Initial-scale viewport setting found', 'success', 'mobile');
                } else {
                    this.log('Initial-scale viewport setting missing', 'warning', 'mobile');
                }
                
                return true;
            } else {
                this.log('Viewport meta tag missing', 'error', 'mobile');
                return false;
            }
        } catch (error) {
            this.log(`Viewport test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Run all responsive tests
    async runAllTests() {
        this.log('Starting responsive design tests...', 'info');
        this.log('='.repeat(60), 'info');

        const tests = [
            { name: 'Media Queries', fn: () => this.testMediaQueries() },
            { name: 'Responsive Navigation', fn: () => this.testResponsiveNavigation() },
            { name: 'Responsive Images', fn: () => this.testResponsiveImages() },
            { name: 'Grid System', fn: () => this.testGridSystem() },
            { name: 'Touch-Friendly Elements', fn: () => this.testTouchFriendly() },
            { name: 'Viewport Meta Tag', fn: () => this.testViewportMeta() }
        ];

        let allTestsPassed = true;

        for (const test of tests) {
            this.log(`\nRunning ${test.name} test...`, 'info');
            const result = test.fn();
            if (!result) {
                allTestsPassed = false;
            }
        }

        // Summary by device
        this.log('\n' + '='.repeat(60), 'info');
        this.log('RESPONSIVE DESIGN TEST SUMMARY', 'info');
        this.log('='.repeat(60), 'info');

        ['mobile', 'tablet', 'desktop'].forEach(device => {
            const deviceResults = this.results[device];
            this.log(`\n${device.toUpperCase()} RESULTS:`, 'info');
            this.log(`  ✅ Passed: ${deviceResults.passed.length}`, 'success');
            this.log(`  ⚠️  Warnings: ${deviceResults.warnings.length}`, 'warning');
            this.log(`  ❌ Failed: ${deviceResults.failed.length}`, 'error');
        });

        this.log(`\nOverall Result: ${allTestsPassed ? 'PASS' : 'FAIL'}`, 
                 allTestsPassed ? 'success' : 'error');

        return allTestsPassed;
    }
}

// Run tests if called directly
if (require.main === module) {
    const tester = new ResponsiveDesignTester();
    tester.runAllTests().then(success => {
        process.exit(success ? 0 : 1);
    }).catch(error => {
        console.error('Responsive test runner failed:', error);
        process.exit(1);
    });
}

module.exports = ResponsiveDesignTester;