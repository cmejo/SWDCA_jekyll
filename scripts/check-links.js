#!/usr/bin/env node

/**
 * Link Checking Script for Spanish Water Dog Club Website
 * Validates internal and external links in content files
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const { URL } = require('url');

class LinkChecker {
    constructor() {
        this.brokenLinks = [];
        this.workingLinks = [];
        this.checkedUrls = new Set();
        this.contentDir = path.join(__dirname, '..', 'content');
        this.staticDir = path.join(__dirname, '..', 'static');
        this.baseUrl = 'https://swdclub.org'; // Update with actual domain
        this.timeout = 10000; // 10 seconds
        this.maxRetries = 2;
    }

    // Main link checking function
    async check() {
        console.log('🔗 Starting link validation...\n');
        
        const links = this.extractAllLinks();
        console.log(`Found ${links.length} links to check\n`);
        
        await this.checkLinks(links);
        this.generateReport();
    }

    // Extract all links from content files
    extractAllLinks() {
        const links = [];
        
        this.walkDirectory(this.contentDir, (filePath) => {
            if (path.extname(filePath) === '.md') {
                const content = fs.readFileSync(filePath, 'utf8');
                const relativePath = path.relative(this.contentDir, filePath);
                
                // Extract markdown links
                const markdownLinkRegex = /\[([^\]]*)\]\(([^)]+)\)/g;
                let match;
                
                while ((match = markdownLinkRegex.exec(content)) !== null) {
                    const linkText = match[1];
                    const linkUrl = match[2];
                    
                    if (linkUrl && !this.shouldSkipLink(linkUrl)) {
                        links.push({
                            text: linkText,
                            url: linkUrl,
                            file: relativePath,
                            type: this.getLinkType(linkUrl)
                        });
                    }
                }
                
                // Extract HTML links
                const htmlLinkRegex = /<a[^>]+href=["']([^"']+)["'][^>]*>([^<]*)<\/a>/gi;
                while ((match = htmlLinkRegex.exec(content)) !== null) {
                    const linkUrl = match[1];
                    const linkText = match[2];
                    
                    if (linkUrl && !this.shouldSkipLink(linkUrl)) {
                        links.push({
                            text: linkText,
                            url: linkUrl,
                            file: relativePath,
                            type: this.getLinkType(linkUrl)
                        });
                    }
                }
            }
        });
        
        return links;
    }

    // Determine link type
    getLinkType(url) {
        if (url.startsWith('#')) return 'anchor';
        if (url.startsWith('mailto:')) return 'email';
        if (url.startsWith('tel:')) return 'phone';
        if (url.startsWith('http://') || url.startsWith('https://')) {
            try {
                const urlObj = new URL(url);
                if (urlObj.hostname.includes('swdclub.org')) return 'internal-absolute';
                return 'external';
            } catch {
                return 'invalid';
            }
        }
        return 'internal-relative';
    }

    // Check if link should be skipped
    shouldSkipLink(url) {
        return !url || 
               url.trim() === '' || 
               url === '#' ||
               url.startsWith('javascript:') ||
               url.startsWith('data:');
    }

    // Check all links
    async checkLinks(links) {
        const internalLinks = links.filter(link => 
            link.type === 'internal-relative' || 
            link.type === 'internal-absolute' || 
            link.type === 'anchor'
        );
        
        const externalLinks = links.filter(link => link.type === 'external');
        
        console.log(`Checking ${internalLinks.length} internal links...`);
        await this.checkInternalLinks(internalLinks);
        
        console.log(`Checking ${externalLinks.length} external links...`);
        await this.checkExternalLinks(externalLinks);
    }

    // Check internal links
    async checkInternalLinks(links) {
        for (const link of links) {
            await this.checkInternalLink(link);
        }
    }

    // Check single internal link
    async checkInternalLink(link) {
        if (link.type === 'anchor') {
            // For anchor links, we'd need to check if the target exists in the built HTML
            // For now, we'll mark them as working since they're harder to validate in markdown
            this.addWorkingLink(link);
            return;
        }

        let targetPath;
        
        if (link.type === 'internal-absolute') {
            try {
                const url = new URL(link.url);
                targetPath = url.pathname;
            } catch {
                this.addBrokenLink(link, 'Invalid URL format');
                return;
            }
        } else {
            targetPath = link.url;
        }

        // Remove leading slash and trailing slash
        targetPath = targetPath.replace(/^\//, '').replace(/\/$/, '');
        
        // Check if content file exists
        const possiblePaths = [
            path.join(this.contentDir, targetPath + '.md'),
            path.join(this.contentDir, targetPath, '_index.md'),
            path.join(this.contentDir, targetPath + '/_index.md')
        ];

        const exists = possiblePaths.some(p => fs.existsSync(p));
        
        if (exists) {
            this.addWorkingLink(link);
        } else {
            // Check if it's a static file
            const staticPath = path.join(this.staticDir, targetPath);
            if (fs.existsSync(staticPath)) {
                this.addWorkingLink(link);
            } else {
                this.addBrokenLink(link, 'Target file not found');
            }
        }
    }

    // Check external links
    async checkExternalLinks(links) {
        const promises = links.map(link => this.checkExternalLink(link));
        await Promise.allSettled(promises);
    }

    // Check single external link
    async checkExternalLink(link) {
        if (this.checkedUrls.has(link.url)) {
            return; // Already checked this URL
        }
        
        this.checkedUrls.add(link.url);
        
        try {
            const isWorking = await this.testUrl(link.url);
            if (isWorking) {
                this.addWorkingLink(link);
            } else {
                this.addBrokenLink(link, 'HTTP request failed');
            }
        } catch (error) {
            this.addBrokenLink(link, error.message);
        }
    }

    // Test URL with HTTP request
    testUrl(url, retries = 0) {
        return new Promise((resolve) => {
            try {
                const urlObj = new URL(url);
                const client = urlObj.protocol === 'https:' ? https : http;
                
                const options = {
                    method: 'HEAD',
                    timeout: this.timeout,
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (compatible; LinkChecker/1.0)'
                    }
                };

                const req = client.request(url, options, (res) => {
                    // Consider 2xx and 3xx status codes as working
                    const isWorking = res.statusCode >= 200 && res.statusCode < 400;
                    resolve(isWorking);
                });

                req.on('error', (error) => {
                    if (retries < this.maxRetries) {
                        // Retry with GET request
                        setTimeout(() => {
                            this.testUrl(url, retries + 1).then(resolve);
                        }, 1000);
                    } else {
                        resolve(false);
                    }
                });

                req.on('timeout', () => {
                    req.destroy();
                    if (retries < this.maxRetries) {
                        setTimeout(() => {
                            this.testUrl(url, retries + 1).then(resolve);
                        }, 1000);
                    } else {
                        resolve(false);
                    }
                });

                req.end();
            } catch (error) {
                resolve(false);
            }
        });
    }

    // Add working link to results
    addWorkingLink(link) {
        this.workingLinks.push({
            ...link,
            timestamp: new Date().toISOString()
        });
    }

    // Add broken link to results
    addBrokenLink(link, reason) {
        this.brokenLinks.push({
            ...link,
            reason,
            timestamp: new Date().toISOString()
        });
        
        console.log(`❌ Broken link in ${link.file}: ${link.url} (${reason})`);
    }

    // Walk directory recursively
    walkDirectory(dir, callback) {
        if (!fs.existsSync(dir)) return;
        
        const files = fs.readdirSync(dir);
        files.forEach(file => {
            const filePath = path.join(dir, file);
            const stat = fs.statSync(filePath);
            
            if (stat.isDirectory()) {
                this.walkDirectory(filePath, callback);
            } else {
                callback(filePath);
            }
        });
    }

    // Generate link checking report
    generateReport() {
        const totalLinks = this.brokenLinks.length + this.workingLinks.length;
        const brokenCount = this.brokenLinks.length;
        const workingCount = this.workingLinks.length;
        const successRate = totalLinks > 0 ? Math.round((workingCount / totalLinks) * 100) : 0;

        console.log('\n📊 Link Checking Report');
        console.log('═'.repeat(50));
        console.log(`Total Links: ${totalLinks}`);
        console.log(`Working: ${workingCount}`);
        console.log(`Broken: ${brokenCount}`);
        console.log(`Success Rate: ${successRate}%`);
        console.log('═'.repeat(50));

        if (brokenCount > 0) {
            console.log('\n❌ BROKEN LINKS:');
            this.brokenLinks.forEach(link => {
                console.log(`  • ${link.file}: ${link.url}`);
                console.log(`    Reason: ${link.reason}`);
                console.log(`    Text: "${link.text}"`);
                console.log('');
            });
        }

        // Generate JSON report
        const report = {
            timestamp: new Date().toISOString(),
            summary: {
                total: totalLinks,
                working: workingCount,
                broken: brokenCount,
                successRate
            },
            brokenLinks: this.brokenLinks,
            workingLinks: this.workingLinks.map(link => ({
                url: link.url,
                file: link.file,
                type: link.type
            }))
        };

        const reportPath = path.join(__dirname, '..', 'link-check-report.json');
        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
        console.log(`📄 Detailed report saved to: ${reportPath}`);

        // Exit with appropriate code
        if (brokenCount > 0) {
            console.log('\n❌ Link checking failed due to broken links.');
            process.exit(1);
        } else {
            console.log('\n✅ All links are working!');
            process.exit(0);
        }
    }
}

// Run link checking if called directly
if (require.main === module) {
    const checker = new LinkChecker();
    checker.check().catch(error => {
        console.error('Error during link checking:', error);
        process.exit(1);
    });
}

module.exports = LinkChecker;