#!/usr/bin/env node

/**
 * Build Configuration Script
 * Manages environment-specific builds and configurations
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class BuildConfig {
    constructor() {
        this.siteRoot = path.join(__dirname, '..');
        this.environments = ['development', 'staging', 'production'];
        this.currentEnv = process.env.NODE_ENV || 'development';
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

    // Validate environment
    validateEnvironment(env) {
        if (!this.environments.includes(env)) {
            this.log(`Invalid environment: ${env}. Valid options: ${this.environments.join(', ')}`, 'error');
            return false;
        }
        return true;
    }

    // Set environment variables
    setEnvironmentVariables(env) {
        this.log(`Setting environment variables for: ${env}`, 'info');
        
        process.env.HUGO_ENV = env;
        process.env.NODE_ENV = env;
        
        // Environment-specific variables
        switch (env) {
            case 'development':
                process.env.HUGO_BASEURL = 'http://localhost:1313';
                process.env.HUGO_BUILDDRAFTS = 'true';
                process.env.HUGO_BUILDEXPIRED = 'true';
                process.env.HUGO_BUILDFUTURE = 'true';
                break;
                
            case 'staging':
                process.env.HUGO_BASEURL = 'https://staging.swdclub.org';
                process.env.HUGO_BUILDDRAFTS = 'false';
                process.env.HUGO_BUILDEXPIRED = 'false';
                process.env.HUGO_BUILDFUTURE = 'true';
                break;
                
            case 'production':
                process.env.HUGO_BASEURL = 'https://swdclub.org';
                process.env.HUGO_BUILDDRAFTS = 'false';
                process.env.HUGO_BUILDEXPIRED = 'false';
                process.env.HUGO_BUILDFUTURE = 'false';
                break;
        }
        
        this.log(`Environment variables set for ${env}`, 'success');
    }

    // Check Hugo installation
    checkHugo() {
        try {
            const version = execSync('hugo version', { encoding: 'utf8' });
            this.log(`Hugo version: ${version.trim()}`, 'success');
            return true;
        } catch (error) {
            this.log('Hugo is not installed or not in PATH', 'error');
            return false;
        }
    }

    // Clean build directory
    cleanBuild() {
        const publicDir = path.join(this.siteRoot, 'public');
        
        if (fs.existsSync(publicDir)) {
            this.log('Cleaning build directory...', 'info');
            fs.rmSync(publicDir, { recursive: true, force: true });
            this.log('Build directory cleaned', 'success');
        }
    }

    // Build site for specific environment
    buildSite(env, options = {}) {
        this.log(`Building site for ${env} environment...`, 'info');
        
        // Set environment
        this.setEnvironmentVariables(env);
        
        // Build Hugo command
        let hugoCmd = 'hugo';
        
        // Environment-specific flags
        if (env === 'production') {
            hugoCmd += ' --minify --gc --cleanDestinationDir';
        } else if (env === 'staging') {
            hugoCmd += ' --minify --cleanDestinationDir';
        } else {
            hugoCmd += ' --buildDrafts --buildFuture --cleanDestinationDir';
        }
        
        // Additional options
        if (options.verbose) {
            hugoCmd += ' --logLevel info';
        }
        
        if (options.debug) {
            hugoCmd += ' --logLevel debug';
        }
        
        if (options.config) {
            hugoCmd += ` --config ${options.config}`;
        }
        
        try {
            // Change to site directory
            process.chdir(this.siteRoot);
            
            // Execute Hugo build
            this.log(`Executing: ${hugoCmd}`, 'info');
            const output = execSync(hugoCmd, { 
                encoding: 'utf8',
                stdio: 'pipe'
            });
            
            this.log('Hugo build completed successfully', 'success');
            
            // Log build statistics
            const publicDir = path.join(this.siteRoot, 'public');
            if (fs.existsSync(publicDir)) {
                const stats = this.getBuildStats(publicDir);
                this.log(`Build stats: ${stats.files} files, ${stats.size}`, 'info');
            }
            
            return true;
        } catch (error) {
            this.log(`Hugo build failed: ${error.message}`, 'error');
            return false;
        }
    }

    // Get build statistics
    getBuildStats(dir) {
        let fileCount = 0;
        let totalSize = 0;
        
        function traverse(currentDir) {
            const items = fs.readdirSync(currentDir);
            
            for (const item of items) {
                const itemPath = path.join(currentDir, item);
                const stat = fs.statSync(itemPath);
                
                if (stat.isDirectory()) {
                    traverse(itemPath);
                } else {
                    fileCount++;
                    totalSize += stat.size;
                }
            }
        }
        
        traverse(dir);
        
        // Format size
        const formatSize = (bytes) => {
            const sizes = ['B', 'KB', 'MB', 'GB'];
            if (bytes === 0) return '0 B';
            const i = Math.floor(Math.log(bytes) / Math.log(1024));
            return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
        };
        
        return {
            files: fileCount,
            size: formatSize(totalSize),
            bytes: totalSize
        };
    }

    // Validate build output
    validateBuild(env) {
        this.log('Validating build output...', 'info');
        
        const publicDir = path.join(this.siteRoot, 'public');
        
        if (!fs.existsSync(publicDir)) {
            this.log('Build directory does not exist', 'error');
            return false;
        }
        
        // Check critical files
        const criticalFiles = [
            'index.html',
            'sitemap.xml',
            'robots.txt'
        ];
        
        let valid = true;
        
        for (const file of criticalFiles) {
            const filePath = path.join(publicDir, file);
            if (!fs.existsSync(filePath)) {
                this.log(`Critical file missing: ${file}`, 'error');
                valid = false;
            } else {
                this.log(`Critical file found: ${file}`, 'success');
            }
        }
        
        // Check content sections
        const sections = ['breed', 'health', 'training', 'membership', 'events', 'breeders', 'resources', 'contact'];
        
        for (const section of sections) {
            const sectionDir = path.join(publicDir, section);
            if (fs.existsSync(sectionDir)) {
                this.log(`Content section built: ${section}`, 'success');
            } else {
                this.log(`Content section missing: ${section}`, 'warning');
            }
        }
        
        if (valid) {
            this.log('Build validation passed', 'success');
        } else {
            this.log('Build validation failed', 'error');
        }
        
        return valid;
    }

    // Generate build report
    generateReport(env) {
        const reportPath = path.join(this.siteRoot, `build-report-${env}.json`);
        const publicDir = path.join(this.siteRoot, 'public');
        
        const report = {
            environment: env,
            timestamp: new Date().toISOString(),
            hugo_version: '',
            build_stats: null,
            critical_files: {},
            content_sections: {},
            warnings: [],
            errors: []
        };
        
        // Get Hugo version
        try {
            report.hugo_version = execSync('hugo version', { encoding: 'utf8' }).trim();
        } catch (error) {
            report.errors.push('Could not determine Hugo version');
        }
        
        // Get build stats
        if (fs.existsSync(publicDir)) {
            report.build_stats = this.getBuildStats(publicDir);
        }
        
        // Check critical files
        const criticalFiles = ['index.html', 'sitemap.xml', 'robots.txt', 'manifest.json'];
        for (const file of criticalFiles) {
            const filePath = path.join(publicDir, file);
            report.critical_files[file] = fs.existsSync(filePath);
        }
        
        // Check content sections
        const sections = ['breed', 'health', 'training', 'membership', 'events', 'breeders', 'resources', 'contact'];
        for (const section of sections) {
            const sectionDir = path.join(publicDir, section);
            report.content_sections[section] = fs.existsSync(sectionDir);
        }
        
        // Write report
        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
        this.log(`Build report generated: ${reportPath}`, 'success');
        
        return report;
    }

    // Main build process
    build(env, options = {}) {
        this.log(`Starting build process for ${env} environment`, 'info');
        
        // Validate environment
        if (!this.validateEnvironment(env)) {
            return false;
        }
        
        // Check prerequisites
        if (!this.checkHugo()) {
            return false;
        }
        
        // Clean build if requested
        if (options.clean !== false) {
            this.cleanBuild();
        }
        
        // Build site
        if (!this.buildSite(env, options)) {
            return false;
        }
        
        // Validate build
        if (!this.validateBuild(env)) {
            return false;
        }
        
        // Generate report
        this.generateReport(env);
        
        this.log(`Build process completed successfully for ${env}`, 'success');
        return true;
    }

    // Development server
    serve(options = {}) {
        this.log('Starting development server...', 'info');
        
        this.setEnvironmentVariables('development');
        
        let hugoCmd = 'hugo server';
        
        // Server options
        if (options.port) {
            hugoCmd += ` --port ${options.port}`;
        }
        
        if (options.bind) {
            hugoCmd += ` --bind ${options.bind}`;
        }
        
        hugoCmd += ' --buildDrafts --buildFuture --watch --navigateToChanged';
        
        try {
            process.chdir(this.siteRoot);
            this.log(`Executing: ${hugoCmd}`, 'info');
            execSync(hugoCmd, { stdio: 'inherit' });
        } catch (error) {
            this.log(`Development server failed: ${error.message}`, 'error');
            return false;
        }
        
        return true;
    }
}

// CLI interface
if (require.main === module) {
    const buildConfig = new BuildConfig();
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        console.log('Build Configuration Script');
        console.log('');
        console.log('Usage:');
        console.log('  node build-config.js <command> [options]');
        console.log('');
        console.log('Commands:');
        console.log('  build <env>     Build site for environment (development|staging|production)');
        console.log('  serve           Start development server');
        console.log('  clean           Clean build directory');
        console.log('  validate <env>  Validate build for environment');
        console.log('');
        console.log('Options:');
        console.log('  --verbose       Verbose output');
        console.log('  --debug         Debug mode');
        console.log('  --no-clean      Skip cleaning build directory');
        console.log('  --port <port>   Server port (serve command)');
        console.log('  --bind <addr>   Server bind address (serve command)');
        process.exit(0);
    }
    
    const command = args[0];
    const env = args[1];
    
    // Parse options
    const options = {};
    for (let i = 2; i < args.length; i++) {
        const arg = args[i];
        if (arg === '--verbose') options.verbose = true;
        else if (arg === '--debug') options.debug = true;
        else if (arg === '--no-clean') options.clean = false;
        else if (arg === '--port') options.port = args[++i];
        else if (arg === '--bind') options.bind = args[++i];
    }
    
    let success = false;
    
    switch (command) {
        case 'build':
            if (!env) {
                console.error('Environment required for build command');
                process.exit(1);
            }
            success = buildConfig.build(env, options);
            break;
            
        case 'serve':
            success = buildConfig.serve(options);
            break;
            
        case 'clean':
            buildConfig.cleanBuild();
            success = true;
            break;
            
        case 'validate':
            if (!env) {
                console.error('Environment required for validate command');
                process.exit(1);
            }
            success = buildConfig.validateBuild(env);
            break;
            
        default:
            console.error(`Unknown command: ${command}`);
            process.exit(1);
    }
    
    process.exit(success ? 0 : 1);
}

module.exports = BuildConfig;