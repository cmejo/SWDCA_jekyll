#!/usr/bin/env node

/**
 * Content Validation Script for Spanish Water Dog Club Website
 * Validates Hugo content files for required fields, format compliance, and quality
 */

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

class ContentValidator {
    constructor() {
        this.errors = [];
        this.warnings = [];
        this.info = [];
        this.contentDir = path.join(__dirname, '..', 'content');
        this.archetypeDir = path.join(__dirname, '..', 'archetypes');
    }

    // Main validation function
    validate() {
        console.log('🔍 Starting content validation...\n');
        
        this.validateContentStructure();
        this.validateArchetypes();
        this.validateContentFiles();
        this.validateImageReferences();
        this.validateInternalLinks();
        
        this.generateReport();
    }

    // Validate content directory structure
    validateContentStructure() {
        const requiredDirs = [
            'breed', 'health', 'training', 'membership', 
            'events', 'breeders', 'resources', 'contact'
        ];

        requiredDirs.forEach(dir => {
            const dirPath = path.join(this.contentDir, dir);
            if (!fs.existsSync(dirPath)) {
                this.addError(`Missing required content directory: ${dir}`);
            } else {
                // Check for _index.md
                const indexPath = path.join(dirPath, '_index.md');
                if (!fs.existsSync(indexPath)) {
                    this.addWarning(`Missing _index.md in ${dir} directory`);
                }
            }
        });

        this.addInfo(`Content structure validation completed`);
    }

    // Validate archetype files
    validateArchetypes() {
        const requiredArchetypes = [
            'event.md', 'breeder.md', 'health.md', 'resource.md', 'membership.md'
        ];

        requiredArchetypes.forEach(archetype => {
            const archetypePath = path.join(this.archetypeDir, archetype);
            if (!fs.existsSync(archetypePath)) {
                this.addError(`Missing archetype: ${archetype}`);
            } else {
                this.validateArchetypeFile(archetypePath);
            }
        });

        this.addInfo(`Archetype validation completed`);
    }

    // Validate individual archetype file
    validateArchetypeFile(filePath) {
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            const { frontMatter } = this.parseFrontMatter(content);

            if (!frontMatter) {
                this.addError(`Archetype ${path.basename(filePath)} missing front matter`);
                return;
            }

            // Check for required archetype fields
            const requiredFields = ['title', 'date', 'draft'];
            requiredFields.forEach(field => {
                if (!(field in frontMatter)) {
                    this.addWarning(`Archetype ${path.basename(filePath)} missing field: ${field}`);
                }
            });

        } catch (error) {
            this.addError(`Error reading archetype ${path.basename(filePath)}: ${error.message}`);
        }
    }

    // Validate all content files
    validateContentFiles() {
        this.walkDirectory(this.contentDir, (filePath) => {
            if (path.extname(filePath) === '.md') {
                this.validateContentFile(filePath);
            }
        });

        this.addInfo(`Content file validation completed`);
    }

    // Validate individual content file
    validateContentFile(filePath) {
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            const { frontMatter, body } = this.parseFrontMatter(content);
            const relativePath = path.relative(this.contentDir, filePath);

            if (!frontMatter) {
                this.addError(`${relativePath}: Missing front matter`);
                return;
            }

            // Validate required fields
            this.validateRequiredFields(relativePath, frontMatter);
            
            // Validate field formats
            this.validateFieldFormats(relativePath, frontMatter);
            
            // Validate content body
            this.validateContentBody(relativePath, body);
            
            // Content-type specific validation
            this.validateByContentType(relativePath, frontMatter, body);

        } catch (error) {
            this.addError(`Error reading ${path.relative(this.contentDir, filePath)}: ${error.message}`);
        }
    }

    // Validate required fields based on content type
    validateRequiredFields(filePath, frontMatter) {
        const baseRequired = ['title', 'date'];
        const contentType = this.getContentType(filePath);
        
        let requiredFields = [...baseRequired];

        // Add type-specific required fields
        switch (contentType) {
            case 'event':
                requiredFields.push('event_date', 'location');
                break;
            case 'breeder':
                requiredFields.push('contact_email', 'location', 'akc_member');
                break;
            case 'health':
                requiredFields.push('health_category');
                break;
        }

        requiredFields.forEach(field => {
            if (!(field in frontMatter) || frontMatter[field] === '') {
                this.addError(`${filePath}: Missing required field '${field}'`);
            }
        });
    }

    // Validate field formats
    validateFieldFormats(filePath, frontMatter) {
        // Validate date format
        if (frontMatter.date) {
            const date = new Date(frontMatter.date);
            if (isNaN(date.getTime())) {
                this.addError(`${filePath}: Invalid date format`);
            }
        }

        // Validate event_date format
        if (frontMatter.event_date) {
            const eventDate = new Date(frontMatter.event_date);
            if (isNaN(eventDate.getTime())) {
                this.addError(`${filePath}: Invalid event_date format`);
            } else if (eventDate < new Date()) {
                this.addWarning(`${filePath}: Event date is in the past`);
            }
        }

        // Validate email format
        if (frontMatter.contact_email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(frontMatter.contact_email)) {
                this.addError(`${filePath}: Invalid email format`);
            }
        }

        // Validate boolean fields
        const booleanFields = ['draft', 'akc_member', 'featured'];
        booleanFields.forEach(field => {
            if (field in frontMatter && typeof frontMatter[field] !== 'boolean') {
                this.addWarning(`${filePath}: Field '${field}' should be boolean`);
            }
        });

        // Validate weight field
        if (frontMatter.weight && (isNaN(frontMatter.weight) || frontMatter.weight < 0)) {
            this.addError(`${filePath}: Invalid weight value`);
        }
    }

    // Validate content body
    validateContentBody(filePath, body) {
        if (!body || body.trim().length === 0) {
            this.addWarning(`${filePath}: Empty content body`);
            return;
        }

        const wordCount = body.split(/\s+/).length;
        
        if (wordCount < 50) {
            this.addWarning(`${filePath}: Very short content (${wordCount} words)`);
        } else if (wordCount < 100) {
            this.addInfo(`${filePath}: Short content (${wordCount} words)`);
        }

        // Check for placeholder content
        const placeholders = ['lorem ipsum', 'placeholder', 'todo', 'tbd', 'coming soon'];
        placeholders.forEach(placeholder => {
            if (body.toLowerCase().includes(placeholder)) {
                this.addError(`${filePath}: Contains placeholder content: ${placeholder}`);
            }
        });

        // Check for broken shortcodes
        const shortcodePattern = /\{\{[^}]*\}\}/g;
        const brokenShortcodes = body.match(shortcodePattern);
        if (brokenShortcodes) {
            this.addWarning(`${filePath}: Contains unprocessed shortcodes: ${brokenShortcodes.length}`);
        }
    }

    // Content-type specific validation
    validateByContentType(filePath, frontMatter, body) {
        const contentType = this.getContentType(filePath);

        switch (contentType) {
            case 'event':
                this.validateEventContent(filePath, frontMatter, body);
                break;
            case 'breeder':
                this.validateBreederContent(filePath, frontMatter, body);
                break;
            case 'health':
                this.validateHealthContent(filePath, frontMatter, body);
                break;
            case 'breed':
                this.validateBreedContent(filePath, frontMatter, body);
                break;
        }
    }

    // Validate event content
    validateEventContent(filePath, frontMatter, body) {
        // Check for contact information in body
        const bodyLower = body.toLowerCase();
        if (!bodyLower.includes('contact') && !bodyLower.includes('email') && !bodyLower.includes('phone')) {
            this.addWarning(`${filePath}: Event missing contact information`);
        }

        // Check for registration information
        if (!bodyLower.includes('register') && !bodyLower.includes('signup') && !bodyLower.includes('entry')) {
            this.addInfo(`${filePath}: Consider adding registration information`);
        }
    }

    // Validate breeder content
    validateBreederContent(filePath, frontMatter, body) {
        const bodyLower = body.toLowerCase();
        const requiredTopics = ['breeding', 'health testing', 'experience'];
        
        requiredTopics.forEach(topic => {
            if (!bodyLower.includes(topic)) {
                this.addWarning(`${filePath}: Breeder profile missing topic: ${topic}`);
            }
        });

        // Check for puppy information
        if (!bodyLower.includes('puppy') && !bodyLower.includes('puppies')) {
            this.addInfo(`${filePath}: Consider adding puppy information`);
        }
    }

    // Validate health content
    validateHealthContent(filePath, frontMatter, body) {
        const bodyLower = body.toLowerCase();
        
        // Check for medical disclaimer
        if (!bodyLower.includes('veterinarian') && !bodyLower.includes('medical advice')) {
            this.addWarning(`${filePath}: Health content should include veterinary disclaimer`);
        }

        // Check for testing information
        if (bodyLower.includes('health') && !bodyLower.includes('test')) {
            this.addInfo(`${filePath}: Consider adding testing information`);
        }
    }

    // Validate breed content
    validateBreedContent(filePath, frontMatter, body) {
        const bodyLower = body.toLowerCase();
        const breedTopics = ['temperament', 'size', 'coat', 'exercise', 'training'];
        
        const missingTopics = breedTopics.filter(topic => !bodyLower.includes(topic));
        if (missingTopics.length > 0) {
            this.addInfo(`${filePath}: Consider adding breed topics: ${missingTopics.join(', ')}`);
        }

        // Check for AKC reference
        if (!bodyLower.includes('akc') && !bodyLower.includes('american kennel club')) {
            this.addWarning(`${filePath}: Breed content should reference AKC standards`);
        }
    }

    // Validate image references
    validateImageReferences() {
        const staticDir = path.join(__dirname, '..', 'static');
        const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
        
        this.walkDirectory(this.contentDir, (filePath) => {
            if (path.extname(filePath) === '.md') {
                const content = fs.readFileSync(filePath, 'utf8');
                const relativePath = path.relative(this.contentDir, filePath);
                
                // Find image references
                const imageRegex = /!\[.*?\]\((.*?)\)|src="([^"]*\.(jpg|jpeg|png|gif|webp|svg))"/gi;
                let match;
                
                while ((match = imageRegex.exec(content)) !== null) {
                    const imagePath = match[1] || match[2];
                    if (imagePath && !imagePath.startsWith('http')) {
                        const fullImagePath = path.join(staticDir, imagePath.replace(/^\//, ''));
                        if (!fs.existsSync(fullImagePath)) {
                            this.addError(`${relativePath}: Referenced image not found: ${imagePath}`);
                        }
                    }
                }
            }
        });

        this.addInfo(`Image reference validation completed`);
    }

    // Validate internal links
    validateInternalLinks() {
        const contentFiles = [];
        
        // Collect all content files
        this.walkDirectory(this.contentDir, (filePath) => {
            if (path.extname(filePath) === '.md') {
                contentFiles.push(path.relative(this.contentDir, filePath));
            }
        });

        // Check links in each file
        this.walkDirectory(this.contentDir, (filePath) => {
            if (path.extname(filePath) === '.md') {
                const content = fs.readFileSync(filePath, 'utf8');
                const relativePath = path.relative(this.contentDir, filePath);
                
                // Find internal links
                const linkRegex = /\[.*?\]\(([^)]*)\)/g;
                let match;
                
                while ((match = linkRegex.exec(content)) !== null) {
                    const linkPath = match[1];
                    if (linkPath && !linkPath.startsWith('http') && !linkPath.startsWith('#') && !linkPath.startsWith('mailto:')) {
                        // Check if referenced content exists
                        const targetPath = linkPath.replace(/^\//, '').replace(/\/$/, '') + '.md';
                        if (!contentFiles.includes(targetPath) && !contentFiles.includes(targetPath.replace('.md', '/_index.md'))) {
                            this.addWarning(`${relativePath}: Internal link may be broken: ${linkPath}`);
                        }
                    }
                }
            }
        });

        this.addInfo(`Internal link validation completed`);
    }

    // Helper methods
    parseFrontMatter(content) {
        const frontMatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/;
        const match = content.match(frontMatterRegex);
        
        if (!match) {
            return { frontMatter: null, body: content };
        }

        try {
            const frontMatter = yaml.load(match[1]);
            const body = match[2];
            return { frontMatter, body };
        } catch (error) {
            throw new Error(`Invalid YAML front matter: ${error.message}`);
        }
    }

    getContentType(filePath) {
        const pathParts = filePath.split(path.sep);
        if (pathParts.includes('events')) return 'event';
        if (pathParts.includes('breeders')) return 'breeder';
        if (pathParts.includes('health')) return 'health';
        if (pathParts.includes('breed')) return 'breed';
        return 'page';
    }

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

    addError(message) {
        this.errors.push({ message, timestamp: new Date().toISOString() });
    }

    addWarning(message) {
        this.warnings.push({ message, timestamp: new Date().toISOString() });
    }

    addInfo(message) {
        this.info.push({ message, timestamp: new Date().toISOString() });
    }

    // Generate validation report
    generateReport() {
        const totalIssues = this.errors.length + this.warnings.length;
        const score = Math.max(0, 100 - (this.errors.length * 10) - (this.warnings.length * 2));

        console.log('\n📊 Content Validation Report');
        console.log('═'.repeat(50));
        console.log(`Score: ${score}/100`);
        console.log(`Errors: ${this.errors.length}`);
        console.log(`Warnings: ${this.warnings.length}`);
        console.log(`Info: ${this.info.length}`);
        console.log('═'.repeat(50));

        if (this.errors.length > 0) {
            console.log('\n❌ ERRORS:');
            this.errors.forEach(error => {
                console.log(`  • ${error.message}`);
            });
        }

        if (this.warnings.length > 0) {
            console.log('\n⚠️  WARNINGS:');
            this.warnings.forEach(warning => {
                console.log(`  • ${warning.message}`);
            });
        }

        if (this.info.length > 0) {
            console.log('\n ℹ️  INFO:');
            this.info.forEach(info => {
                console.log(`  • ${info.message}`);
            });
        }

        // Generate JSON report
        const report = {
            timestamp: new Date().toISOString(),
            summary: {
                score,
                errors: this.errors.length,
                warnings: this.warnings.length,
                info: this.info.length
            },
            details: {
                errors: this.errors,
                warnings: this.warnings,
                info: this.info
            }
        };

        const reportPath = path.join(__dirname, '..', 'validation-report.json');
        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
        console.log(`\n📄 Detailed report saved to: ${reportPath}`);

        // Exit with error code if there are errors
        if (this.errors.length > 0) {
            console.log('\n❌ Validation failed due to errors.');
            process.exit(1);
        } else if (this.warnings.length > 0) {
            console.log('\n⚠️  Validation completed with warnings.');
            process.exit(0);
        } else {
            console.log('\n✅ All validation checks passed!');
            process.exit(0);
        }
    }
}

// Run validation if called directly
if (require.main === module) {
    const validator = new ContentValidator();
    validator.validate();
}

module.exports = ContentValidator;