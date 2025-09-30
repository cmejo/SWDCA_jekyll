#!/usr/bin/env node

/**
 * Navigation Testing Script
 * Tests navigation structure, links, and interactive features
 */

const fs = require('fs');
const path = require('path');

class NavigationTester {
    constructor() {
        this.siteRoot = path.join(__dirname, '..');
        this.results = {
            passed: [],
            warnings: [],
            errors: []
        };
        this.config = null;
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

    // Load site configuration
    loadConfig() {
        try {
            const configPath = path.join(this.siteRoot, 'config.yaml');
            const configContent = fs.readFileSync(configPath, 'utf8');
            // Simple config parsing - just check for menu structure
            this.config = { content: configContent };
            this.log('Configuration loaded successfully', 'success');
            return true;
        } catch (error) {
            this.log(`Failed to load configuration: ${error.message}`, 'error');
            return false;
        }
    }

    // Test main navigation menu structure
    testMainNavigation() {
        this.log('Testing main navigation structure...', 'info');
        
        try {
            if (!this.config || !this.config.content) {
                this.log('Configuration content not found', 'error');
                return false;
            }

            const configContent = this.config.content;
            const expectedItems = [
                'Home', 'About the Breed', 'Health', 'Training',
                'Membership', 'Events', 'Breeders', 'Resources', 'Contact'
            ];

            let foundItems = 0;
            for (const expectedItem of expectedItems) {
                if (configContent.includes(`name: "${expectedItem}"`) || 
                    configContent.includes(`name: '${expectedItem}'`) ||
                    configContent.includes(`name: ${expectedItem}`)) {
                    this.log(`Main menu item found: ${expectedItem}`, 'success');
                    foundItems++;
                } else {
                    this.log(`Main menu item missing: ${expectedItem}`, 'warning');
                }
            }

            this.log(`Found ${foundItems}/${expectedItems.length} expected main menu items`, 'info');
            return foundItems >= expectedItems.length * 0.8;
        } catch (error) {
            this.log(`Main navigation test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test submenu structure
    testSubmenus() {
        this.log('Testing submenu structure...', 'info');
        
        try {
            const expectedSubmenus = ['breed:', 'health:', 'training:', 'membership:', 'events:', 'breeders:', 'resources:'];
            let foundSubmenus = 0;

            for (const submenuName of expectedSubmenus) {
                if (this.config.content.includes(submenuName)) {
                    this.log(`Submenu found: ${submenuName.replace(':', '')}`, 'success');
                    foundSubmenus++;
                } else {
                    this.log(`Submenu missing: ${submenuName.replace(':', '')}`, 'warning');
                }
            }

            this.log(`Found ${foundSubmenus}/${expectedSubmenus.length} expected submenus`, 'info');
            return foundSubmenus >= expectedSubmenus.length * 0.7;
        } catch (error) {
            this.log(`Submenu test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test navigation template
    testNavigationTemplate() {
        this.log('Testing navigation template...', 'info');
        
        try {
            const navTemplatePath = path.join(this.siteRoot, 'layouts', 'partials', 'nav.html');
            
            if (!fs.existsSync(navTemplatePath)) {
                this.log('Navigation template not found', 'error');
                return false;
            }

            const navContent = fs.readFileSync(navTemplatePath, 'utf8');
            
            // Check for navigation structure elements
            const navElements = [
                'navbar', 'nav', 'menu', 'navigation',
                'navbar-nav', 'navbar-brand', 'navbar-toggle'
            ];

            let foundElements = 0;
            for (const element of navElements) {
                if (navContent.includes(element)) {
                    foundElements++;
                    this.log(`Navigation element found: ${element}`, 'success');
                }
            }

            // Check for Hugo menu functions
            const hugoMenuFunctions = [
                '.Site.Menus.main', 'range .Site.Menus', 'hasChildren', '.URL', '.Name'
            ];

            let foundFunctions = 0;
            for (const func of hugoMenuFunctions) {
                if (navContent.includes(func)) {
                    foundFunctions++;
                    this.log(`Hugo menu function found: ${func}`, 'success');
                }
            }

            // Check for accessibility attributes
            const a11yAttributes = [
                'aria-label', 'aria-expanded', 'role="navigation"', 
                'aria-controls', 'aria-haspopup'
            ];

            let foundA11y = 0;
            for (const attr of a11yAttributes) {
                if (navContent.includes(attr)) {
                    foundA11y++;
                    this.log(`Accessibility attribute found: ${attr}`, 'success');
                }
            }

            this.log(`Navigation template has ${foundElements} nav elements, ${foundFunctions} Hugo functions, ${foundA11y} a11y attributes`, 'info');
            
            return foundElements >= 3 && foundFunctions >= 2;
        } catch (error) {
            this.log(`Navigation template test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test content page navigation
    testContentNavigation() {
        this.log('Testing content page navigation...', 'info');
        
        try {
            const contentDir = path.join(this.siteRoot, 'content');
            const sections = ['breed', 'health', 'training', 'membership', 'events', 'breeders', 'resources', 'contact'];
            
            let validSections = 0;
            
            for (const section of sections) {
                const sectionPath = path.join(contentDir, section);
                
                if (fs.existsSync(sectionPath)) {
                    // Check for _index.md
                    const indexPath = path.join(sectionPath, '_index.md');
                    if (fs.existsSync(indexPath)) {
                        const indexContent = fs.readFileSync(indexPath, 'utf8');
                        
                        // Check front matter for menu configuration
                        if (indexContent.includes('menu:') || indexContent.includes('weight:')) {
                            this.log(`Section ${section} has menu configuration`, 'success');
                            validSections++;
                        } else {
                            this.log(`Section ${section} missing menu configuration`, 'warning');
                        }
                    } else {
                        this.log(`Section ${section} missing _index.md`, 'warning');
                    }
                } else {
                    this.log(`Content section missing: ${section}`, 'warning');
                }
            }

            this.log(`${validSections}/${sections.length} sections have proper navigation setup`, 'info');
            return validSections >= sections.length * 0.7;
        } catch (error) {
            this.log(`Content navigation test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test breadcrumb navigation
    testBreadcrumbs() {
        this.log('Testing breadcrumb navigation...', 'info');
        
        try {
            // Check if breadcrumbs are enabled in config
            if (this.config.params && this.config.params.enable_breadcrumbs) {
                this.log('Breadcrumbs enabled in configuration', 'success');
            } else {
                this.log('Breadcrumbs not enabled in configuration', 'warning');
            }

            // Check for breadcrumb partial
            const breadcrumbPath = path.join(this.siteRoot, 'layouts', 'partials', 'breadcrumbs.html');
            if (fs.existsSync(breadcrumbPath)) {
                this.log('Breadcrumb partial template found', 'success');
                
                const breadcrumbContent = fs.readFileSync(breadcrumbPath, 'utf8');
                
                // Check for breadcrumb structure
                const breadcrumbElements = [
                    'breadcrumb', 'nav', 'ol', 'li', 'aria-label="breadcrumb"'
                ];

                let foundElements = 0;
                for (const element of breadcrumbElements) {
                    if (breadcrumbContent.includes(element)) {
                        foundElements++;
                    }
                }

                this.log(`Breadcrumb template has ${foundElements} structural elements`, 'success');
            } else {
                this.log('Breadcrumb partial template not found', 'warning');
            }

            return true;
        } catch (error) {
            this.log(`Breadcrumb test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test mobile navigation
    testMobileNavigation() {
        this.log('Testing mobile navigation...', 'info');
        
        try {
            // Check mobile navigation JavaScript
            const mobileNavPath = path.join(this.siteRoot, 'static', 'js', 'mobile-nav.js');
            
            if (fs.existsSync(mobileNavPath)) {
                this.log('Mobile navigation script found', 'success');
                
                const mobileNavContent = fs.readFileSync(mobileNavPath, 'utf8');
                
                // Check for mobile navigation features
                const mobileFeatures = [
                    'toggle', 'hamburger', 'collapse', 'expand', 'mobile-menu',
                    'navbar-toggle', 'click', 'touchstart'
                ];

                let foundFeatures = 0;
                for (const feature of mobileFeatures) {
                    if (mobileNavContent.toLowerCase().includes(feature.toLowerCase())) {
                        foundFeatures++;
                    }
                }

                this.log(`Mobile navigation has ${foundFeatures} interactive features`, 'success');
            } else {
                this.log('Mobile navigation script not found', 'warning');
            }

            // Check navigation template for mobile elements
            const navTemplatePath = path.join(this.siteRoot, 'layouts', 'partials', 'nav.html');
            if (fs.existsSync(navTemplatePath)) {
                const navContent = fs.readFileSync(navTemplatePath, 'utf8');
                
                const mobileElements = [
                    'navbar-toggle', 'navbar-collapse', 'hamburger',
                    'mobile-menu', 'hidden-xs', 'visible-xs'
                ];

                let foundMobileElements = 0;
                for (const element of mobileElements) {
                    if (navContent.includes(element)) {
                        foundMobileElements++;
                    }
                }

                this.log(`Navigation template has ${foundMobileElements} mobile-specific elements`, 'success');
            }

            return true;
        } catch (error) {
            this.log(`Mobile navigation test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Test search functionality
    testSearchNavigation() {
        this.log('Testing search navigation...', 'info');
        
        try {
            // Check for search page
            const searchPagePath = path.join(this.siteRoot, 'content', 'search.md');
            if (fs.existsSync(searchPagePath)) {
                this.log('Search page found', 'success');
            } else {
                this.log('Search page not found', 'warning');
            }

            // Check for search template
            const searchTemplatePath = path.join(this.siteRoot, 'layouts', '_default', 'search.html');
            if (fs.existsSync(searchTemplatePath)) {
                this.log('Search template found', 'success');
            } else {
                this.log('Search template not found', 'warning');
            }

            // Check for search JavaScript
            const searchJSPath = path.join(this.siteRoot, 'static', 'js', 'search.js');
            if (fs.existsSync(searchJSPath)) {
                this.log('Search JavaScript found', 'success');
                
                const searchContent = fs.readFileSync(searchJSPath, 'utf8');
                
                // Check for search functionality
                const searchFeatures = [
                    'search', 'query', 'results', 'filter', 'index'
                ];

                let foundFeatures = 0;
                for (const feature of searchFeatures) {
                    if (searchContent.toLowerCase().includes(feature)) {
                        foundFeatures++;
                    }
                }

                this.log(`Search script has ${foundFeatures} search features`, 'success');
            } else {
                this.log('Search JavaScript not found', 'warning');
            }

            return true;
        } catch (error) {
            this.log(`Search navigation test failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Run all navigation tests
    async runAllTests() {
        this.log('Starting navigation testing...', 'info');
        this.log('='.repeat(50), 'info');
        
        // Load configuration first
        if (!this.loadConfig()) {
            this.log('Cannot proceed without configuration', 'error');
            return false;
        }
        
        const tests = [
            { name: 'Main Navigation', method: this.testMainNavigation },
            { name: 'Submenus', method: this.testSubmenus },
            { name: 'Navigation Template', method: this.testNavigationTemplate },
            { name: 'Content Navigation', method: this.testContentNavigation },
            { name: 'Breadcrumbs', method: this.testBreadcrumbs },
            { name: 'Mobile Navigation', method: this.testMobileNavigation },
            { name: 'Search Navigation', method: this.testSearchNavigation }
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
        this.log('NAVIGATION TEST RESULTS', 'info');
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
    const tester = new NavigationTester();
    tester.runAllTests().then(success => {
        process.exit(success ? 0 : 1);
    }).catch(error => {
        console.error('Navigation testing failed:', error);
        process.exit(1);
    });
}

module.exports = NavigationTester;