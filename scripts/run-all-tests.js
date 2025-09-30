#!/usr/bin/env node

/**
 * Master Test Runner
 * Runs all integration, responsive, and functionality tests
 */

const IntegrationTester = require('./integration-test');
const ResponsiveDesignTester = require('./responsive-test');
const FunctionalityTester = require('./functionality-test');

class MasterTestRunner {
    constructor() {
        this.results = {
            integration: null,
            responsive: null,
            functionality: null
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
    }

    async runAllTestSuites() {
        this.log('Starting comprehensive test suite...', 'info');
        this.log('='.repeat(80), 'info');

        let overallSuccess = true;

        try {
            // Run Integration Tests
            this.log('\n🔧 RUNNING INTEGRATION TESTS', 'info');
            this.log('='.repeat(80), 'info');
            const integrationTester = new IntegrationTester();
            this.results.integration = await integrationTester.runAllTests();
            
            if (!this.results.integration) {
                overallSuccess = false;
                this.log('Integration tests failed', 'error');
            } else {
                this.log('Integration tests passed', 'success');
            }

        } catch (error) {
            this.log(`Integration tests crashed: ${error.message}`, 'error');
            this.results.integration = false;
            overallSuccess = false;
        }

        try {
            // Run Responsive Design Tests
            this.log('\n📱 RUNNING RESPONSIVE DESIGN TESTS', 'info');
            this.log('='.repeat(80), 'info');
            const responsiveTester = new ResponsiveDesignTester();
            this.results.responsive = await responsiveTester.runAllTests();
            
            if (!this.results.responsive) {
                overallSuccess = false;
                this.log('Responsive design tests failed', 'error');
            } else {
                this.log('Responsive design tests passed', 'success');
            }

        } catch (error) {
            this.log(`Responsive design tests crashed: ${error.message}`, 'error');
            this.results.responsive = false;
            overallSuccess = false;
        }

        try {
            // Run Functionality Tests
            this.log('\n⚙️  RUNNING FUNCTIONALITY TESTS', 'info');
            this.log('='.repeat(80), 'info');
            const functionalityTester = new FunctionalityTester();
            this.results.functionality = await functionalityTester.runAllTests();
            
            if (!this.results.functionality) {
                overallSuccess = false;
                this.log('Functionality tests failed', 'error');
            } else {
                this.log('Functionality tests passed', 'success');
            }

        } catch (error) {
            this.log(`Functionality tests crashed: ${error.message}`, 'error');
            this.results.functionality = false;
            overallSuccess = false;
        }

        // Final Summary
        this.log('\n' + '='.repeat(80), 'info');
        this.log('🏁 FINAL TEST SUMMARY', 'info');
        this.log('='.repeat(80), 'info');

        this.log(`🔧 Integration Tests: ${this.results.integration ? '✅ PASS' : '❌ FAIL'}`, 
                 this.results.integration ? 'success' : 'error');
        this.log(`📱 Responsive Design Tests: ${this.results.responsive ? '✅ PASS' : '❌ FAIL'}`, 
                 this.results.responsive ? 'success' : 'error');
        this.log(`⚙️  Functionality Tests: ${this.results.functionality ? '✅ PASS' : '❌ FAIL'}`, 
                 this.results.functionality ? 'success' : 'error');

        this.log('\n' + '='.repeat(80), 'info');
        this.log(`🎯 OVERALL RESULT: ${overallSuccess ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}`, 
                 overallSuccess ? 'success' : 'error');
        this.log('='.repeat(80), 'info');

        if (overallSuccess) {
            this.log('\n🎉 Congratulations! All integration tests passed.', 'success');
            this.log('The Spanish Water Dog Club website is ready for deployment.', 'success');
        } else {
            this.log('\n⚠️  Some tests failed. Please review the errors above.', 'warning');
            this.log('Fix the issues and run the tests again before deployment.', 'warning');
        }

        return overallSuccess;
    }
}

// Run tests if called directly
if (require.main === module) {
    const runner = new MasterTestRunner();
    runner.runAllTestSuites().then(success => {
        process.exit(success ? 0 : 1);
    }).catch(error => {
        console.error('Master test runner failed:', error);
        process.exit(1);
    });
}

module.exports = MasterTestRunner;