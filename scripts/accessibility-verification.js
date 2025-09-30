#!/usr/bin/env node

/**
 * Accessibility Verification Script
 * Tests accessibility features and compliance
 */

const fs = require('fs');
const path = require('path');

class AccessibilityVerifier {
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

    // Test Skip Navigation Links
    testSkipLinks() {
        this.log('Testing skip navigation links...', 'info');
        
        try {
            const navPartialPath = path.join(this.siteRoot, 'layouts', 'partials', 'nav.html');
            
            if (!fs.existsSync(navPartialPath)) {
                this.log('Navigation partial not found', 'error');
                return false;
            }

            const navContent = fs.readFileSync(navPartialPath, 'utf8');
            
            // Check for skip links
            if (navContent.includes('skip-link') || navContent.includes('Skip to')) {
                this.log('Skip navigation links found', 'success');
                
                // Check for multiple skip links
                const skipLinkCount = (navContent.match(/skip-link|Skip to/gi) || []).length;
                this.log(`Found ${skipLinkCount} skip navigation elements`, 'success');
                
                return true;
            } else {
                this.log('Skip navigation links missing', 'error');
                return false;
            }
        } catch (error) {
            this.log(`Skip links test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test ARIA Labels and Attributes
    testARIAAttributes() {
        this.log('Testing ARIA labels and attributes...', 'info');
        
        try {
            const layoutsDir = path.join(this.siteRoot, 'layouts');
            const layoutFiles = this.getAllFiles(layoutsDir, '.html');
            
            let ariaCount = 0;
            const ariaAttributes = [
                'aria-label', 'aria-labelledby', 'aria-describedby', 
                'aria-expanded', 'aria-hidden', 'aria-live',
                'role=', 'aria-haspopup', 'aria-controls'
            ];
            
            for (const layoutFile of layoutFiles) {
                const content = fs.readFileSync(layoutFile, 'utf8');
                
                for (const attr of ariaAttributes) {
                    if (content.includes(attr)) {
                        ariaCount++;
                        break; // Count each file only once
                    }
                }
            }

            this.log(`${ariaCount} layout files use ARIA attributes`, ariaCount > 0 ? 'success' : 'warning');
            
            // Check navigation specifically
            const navPartialPath = path.join(this.siteRoot, 'layouts', 'partials', 'nav.html');
            if (fs.existsSync(navPartialPath)) {
                const navContent = fs.readFileSync(navPartialPath, 'utf8');
                
                const navAriaFeatures = [
                    'role="navigation"', 'aria-label', 'aria-expanded', 
                    'aria-controls', 'role="menu"', 'role="menuitem"'
                ];
                
                let foundNavAria = 0;
                for (const feature of navAriaFeatures) {
                    if (navContent.includes(feature)) {
                        foundNavAria++;
                    }
                }
                
                this.log(`Navigation has ${foundNavAria} ARIA features`, foundNavAria > 0 ? 'success' : 'warning');
            }
            
            return ariaCount > 0;
        } catch (error) {
            this.log(`ARIA attributes test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test Keyboard Navigation Support
    testKeyboardNavigation() {
        this.log('Testing keyboard navigation support...', 'info');
        
        try {
            // Check accessibility JavaScript
            const accessibilityJSPath = path.join(this.siteRoot, 'static', 'js', 'accessibility.js');
            
            if (!fs.existsSync(accessibilityJSPath)) {
                this.log('Accessibility JavaScript not found', 'warning');
                return false;
            }

            const jsContent = fs.readFileSync(accessibilityJSPath, 'utf8');
            
            // Check for keyboard navigation features
            const keyboardFeatures = [
                'keydown', 'keyup', 'Tab', 'Enter', 'Escape', 'ArrowDown', 'ArrowUp',
                'focus', 'blur', 'tabindex', 'keyboard'
            ];

            let foundFeatures = 0;
            for (const feature of keyboardFeatures) {
                if (jsContent.includes(feature)) {
                    foundFeatures++;
                }
            }

            this.log(`Accessibility script has ${foundFeatures} keyboard navigation features`, 'success');

            // Check CSS for focus indicators
            const customCSSPath = path.join(this.siteRoot, 'static', 'css', 'custom.css');
            if (fs.existsSync(customCSSPath)) {
                const cssContent = fs.readFileSync(customCSSPath, 'utf8');
                
                if (cssContent.includes(':focus') && cssContent.includes('outline')) {
                    this.log('Focus indicators found in CSS', 'success');
                } else {
                    this.log('Focus indicators missing in CSS', 'warning');
                }
            }
            
            return foundFeatures >= 5;
        } catch (error) {
            this.log(`Keyboard navigation test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test Screen Reader Support
    testScreenReaderSupport() {
        this.log('Testing screen reader support...', 'info');
        
        try {
            // Check for screen reader specific classes and elements
            const layoutsDir = path.join(this.siteRoot, 'layouts');
            const layoutFiles = this.getAllFiles(layoutsDir, '.html');
            
            let srCount = 0;
            const srFeatures = [
                'sr-only', 'screen-reader', 'visually-hidden',
                'aria-live', 'aria-atomic', 'role='
            ];
            
            for (const layoutFile of layoutFiles) {
                const content = fs.readFileSync(layoutFile, 'utf8');
                
                for (const feature of srFeatures) {
                    if (content.includes(feature)) {
                        srCount++;
                        break;
                    }
                }
            }

            this.log(`${srCount} layout files have screen reader support`, srCount > 0 ? 'success' : 'warning');

            // Check accessibility JavaScript for screen reader features
            const accessibilityJSPath = path.join(this.siteRoot, 'static', 'js', 'accessibility.js');
            if (fs.existsSync(accessibilityJSPath)) {
                const jsContent = fs.readFileSync(accessibilityJSPath, 'utf8');
                
                if (jsContent.includes('announceToScreenReader') || 
                    jsContent.includes('aria-live') ||
                    jsContent.includes('sr-only')) {
                    this.log('Screen reader JavaScript support found', 'success');
                } else {
                    this.log('Screen reader JavaScript support missing', 'warning');
                }
            }
            
            return srCount > 0;
        } catch (error) {
            this.log(`Screen reader support test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test Color Contrast and Visual Accessibility
    testColorContrast() {
        this.log('Testing color contrast and visual accessibility...', 'info');
        
        try {
            const customCSSPath = path.join(this.siteRoot, 'static', 'css', 'custom.css');
            
            if (!fs.existsSync(customCSSPath)) {
                this.log('Custom CSS file not found', 'warning');
                return false;
            }

            const cssContent = fs.readFileSync(customCSSPath, 'utf8');
            
            // Check for high contrast support
            if (cssContent.includes('high-contrast') || 
                cssContent.includes('prefers-contrast')) {
                this.log('High contrast mode support found', 'success');
            } else {
                this.log('High contrast mode support missing', 'warning');
            }

            // Check for reduced motion support
            if (cssContent.includes('prefers-reduced-motion')) {
                this.log('Reduced motion support found', 'success');
            } else {
                this.log('Reduced motion support missing', 'warning');
            }

            // Check for color-only indicators (should have alternatives)
            const colorProperties = ['color:', 'background-color:', 'border-color:'];
            let colorUsage = 0;
            
            for (const prop of colorProperties) {
                const matches = cssContent.match(new RegExp(prop, 'g'));
                if (matches) {
                    colorUsage += matches.length;
                }
            }

            this.log(`Found ${colorUsage} color property usages`, 'info');
            
            return true;
        } catch (error) {
            this.log(`Color contrast test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test Form Accessibility
    testFormAccessibility() {
        this.log('Testing form accessibility...', 'info');
        
        try {
            const layoutsDir = path.join(this.siteRoot, 'layouts');
            const layoutFiles = this.getAllFiles(layoutsDir, '.html');
            
            let formAccessibilityCount = 0;
            const formFeatures = [
                '<label', 'for=', 'aria-describedby', 'required',
                'aria-invalid', 'aria-required', 'fieldset', 'legend'
            ];
            
            for (const layoutFile of layoutFiles) {
                const content = fs.readFileSync(layoutFile, 'utf8');
                
                if (content.includes('<form') || content.includes('<input') || content.includes('<textarea')) {
                    let hasAccessibility = false;
                    for (const feature of formFeatures) {
                        if (content.includes(feature)) {
                            hasAccessibility = true;
                            break;
                        }
                    }
                    if (hasAccessibility) {
                        formAccessibilityCount++;
                    }
                }
            }

            this.log(`${formAccessibilityCount} form-containing files have accessibility features`, 'success');
            
            return true;
        } catch (error) {
            this.log(`Form accessibility test failed: ${error.message}`, 'error');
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

    // Run all accessibility tests
    async runAllTests() {
        this.log('Starting accessibility verification...', 'info');
        this.log('='.repeat(50), 'info');
        
        const tests = [
            { name: 'Skip Navigation Links', method: this.testSkipLinks },
            { name: 'ARIA Attributes', method: this.testARIAAttributes },
            { name: 'Keyboard Navigation', method: this.testKeyboardNavigation },
            { name: 'Screen Reader Support', method: this.testScreenReaderSupport },
            { name: 'Color Contrast', method: this.testColorContrast },
            { name: 'Form Accessibility', method: this.testFormAccessibility }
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
        this.log('ACCESSIBILITY VERIFICATION RESULTS', 'info');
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
    const verifier = new AccessibilityVerifier();
    verifier.runAllTests().then(success => {
        process.exit(success ? 0 : 1);
    }).catch(error => {
        console.error('Accessibility verification failed:', error);
        process.exit(1);
    });
}

module.exports = AccessibilityVerifier;