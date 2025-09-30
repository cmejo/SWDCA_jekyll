#!/usr/bin/env node

/**
 * Image Optimization Verification Script for Spanish Water Dog Club Website
 * Checks image sizes, formats, and optimization status
 */

const fs = require('fs');
const path = require('path');

class ImageChecker {
    constructor() {
        this.images = [];
        this.oversizedImages = [];
        this.unoptimizedImages = [];
        this.missingImages = [];
        this.contentDir = path.join(__dirname, '..', 'content');
        this.staticDir = path.join(__dirname, '..', 'static');
        this.imageDir = path.join(this.staticDir, 'img');
        
        // Optimization limits
        this.limits = {
            maxWidth: 1920,
            maxHeight: 1080,
            maxFileSize: 500000, // 500KB
            maxTotalSize: 5000000, // 5MB
            recommendedFormats: ['jpg', 'jpeg', 'png', 'webp', 'svg']
        };
    }

    // Main image checking function
    check() {
        console.log('🖼️ Starting image optimization check...\n');
        
        this.scanImageReferences();
        this.scanImageDirectory();
        this.analyzeImages();
        this.generateReport();
    }

    // Scan content files for image references
    scanImageReferences() {
        const imageReferences = [];
        
        this.walkDirectory(this.contentDir, (filePath) => {
            if (path.extname(filePath) === '.md') {
                const content = fs.readFileSync(filePath, 'utf8');
                const relativePath = path.relative(this.contentDir, filePath);
                
                // Find markdown image references
                const markdownImageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
                let match;
                
                while ((match = markdownImageRegex.exec(content)) !== null) {
                    const altText = match[1];
                    const imagePath = match[2];
                    
                    if (imagePath && !imagePath.startsWith('http')) {
                        imageReferences.push({
                            altText,
                            path: imagePath,
                            file: relativePath,
                            type: 'markdown'
                        });
                    }
                }
                
                // Find HTML image references
                const htmlImageRegex = /<img[^>]+src=["']([^"']+)["'][^>]*(?:alt=["']([^"']*)["'])?[^>]*>/gi;
                while ((match = htmlImageRegex.exec(content)) !== null) {
                    const imagePath = match[1];
                    const altText = match[2] || '';
                    
                    if (imagePath && !imagePath.startsWith('http')) {
                        imageReferences.push({
                            altText,
                            path: imagePath,
                            file: relativePath,
                            type: 'html'
                        });
                    }
                }
            }
        });
        
        this.validateImageReferences(imageReferences);
        console.log(`Found ${imageReferences.length} image references in content`);
    }

    // Validate image references
    validateImageReferences(references) {
        references.forEach(ref => {
            const imagePath = ref.path.replace(/^\//, '');
            const fullPath = path.join(this.staticDir, imagePath);
            
            if (!fs.existsSync(fullPath)) {
                this.missingImages.push({
                    ...ref,
                    fullPath,
                    issue: 'File not found'
                });
            } else {
                // Check alt text
                if (!ref.altText || ref.altText.trim() === '') {
                    this.addImageIssue(fullPath, 'Missing or empty alt text', 'accessibility');
                }
            }
        });
    }

    // Scan image directory
    scanImageDirectory() {
        if (!fs.existsSync(this.imageDir)) {
            console.log('⚠️ Image directory not found:', this.imageDir);
            return;
        }
        
        this.walkDirectory(this.imageDir, (filePath) => {
            if (this.isImageFile(filePath)) {
                this.analyzeImageFile(filePath);
            }
        });
        
        console.log(`Analyzed ${this.images.length} images in static directory`);
    }

    // Check if file is an image
    isImageFile(filePath) {
        const ext = path.extname(filePath).toLowerCase().substring(1);
        return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'tiff'].includes(ext);
    }

    // Analyze individual image file
    analyzeImageFile(filePath) {
        try {
            const stats = fs.statSync(filePath);
            const relativePath = path.relative(this.staticDir, filePath);
            const ext = path.extname(filePath).toLowerCase().substring(1);
            
            const imageData = {
                path: filePath,
                relativePath,
                size: stats.size,
                format: ext,
                issues: [],
                recommendations: []
            };
            
            // Check file size
            if (stats.size > this.limits.maxFileSize) {
                imageData.issues.push(`Large file size: ${this.formatBytes(stats.size)}`);
                this.oversizedImages.push(imageData);
            }
            
            // Check format appropriateness
            this.checkImageFormat(imageData);
            
            // Check naming convention
            this.checkImageNaming(imageData);
            
            // For non-SVG images, we'd need image processing library to get dimensions
            // For now, we'll do basic checks
            
            this.images.push(imageData);
            
        } catch (error) {
            console.error(`Error analyzing image ${filePath}:`, error.message);
        }
    }

    // Check image format appropriateness
    checkImageFormat(imageData) {
        const format = imageData.format;
        const size = imageData.size;
        
        // Check for inappropriate formats
        if (format === 'bmp' || format === 'tiff') {
            imageData.issues.push('Unoptimized format - consider JPEG, PNG, or WebP');
            imageData.recommendations.push('Convert to JPEG (photos) or PNG (graphics)');
        }
        
        if (format === 'png' && size > 200000) {
            imageData.recommendations.push('Large PNG - consider JPEG for photos');
        }
        
        if (format === 'gif' && size > 100000) {
            imageData.recommendations.push('Large GIF - consider WebP or MP4 for animations');
        }
        
        // Recommend WebP for large images
        if ((format === 'jpg' || format === 'jpeg' || format === 'png') && size > 100000) {
            imageData.recommendations.push('Consider WebP format for better compression');
        }
    }

    // Check image naming convention
    checkImageNaming(imageData) {
        const filename = path.basename(imageData.path, path.extname(imageData.path));
        
        // Check for descriptive names
        if (/^(img|image|photo|pic)\d*$/i.test(filename)) {
            imageData.issues.push('Non-descriptive filename');
            imageData.recommendations.push('Use descriptive filenames for SEO');
        }
        
        // Check for spaces and special characters
        if (/[\s%#&{}\\<>*?/$!'":@+`|=]/.test(filename)) {
            imageData.issues.push('Filename contains special characters');
            imageData.recommendations.push('Use hyphens instead of spaces and special characters');
        }
        
        // Check for uppercase
        if (/[A-Z]/.test(filename)) {
            imageData.recommendations.push('Consider lowercase filenames for consistency');
        }
    }

    // Add image issue
    addImageIssue(imagePath, issue, category) {
        const existingImage = this.images.find(img => img.path === imagePath);
        if (existingImage) {
            existingImage.issues.push(`${category}: ${issue}`);
        }
    }

    // Analyze overall image optimization
    analyzeImages() {
        const totalSize = this.images.reduce((sum, img) => sum + img.size, 0);
        
        if (totalSize > this.limits.maxTotalSize) {
            console.log(`⚠️ Total image size is large: ${this.formatBytes(totalSize)}`);
        }
        
        // Find unoptimized images
        this.unoptimizedImages = this.images.filter(img => 
            img.issues.length > 0 || img.recommendations.length > 0
        );
        
        // Check for missing responsive images
        this.checkResponsiveImages();
        
        // Check for unused images
        this.checkUnusedImages();
    }

    // Check for responsive image implementations
    checkResponsiveImages() {
        // This would require parsing HTML output or checking for srcset usage
        // For now, we'll just recommend it for large images
        const largeImages = this.images.filter(img => img.size > 200000);
        
        largeImages.forEach(img => {
            img.recommendations.push('Consider creating responsive image variants');
        });
    }

    // Check for unused images
    checkUnusedImages() {
        // This is a simplified check - would need more sophisticated analysis
        const referencedImages = new Set();
        
        this.walkDirectory(this.contentDir, (filePath) => {
            if (path.extname(filePath) === '.md') {
                const content = fs.readFileSync(filePath, 'utf8');
                
                // Find all image references
                const imageRegex = /(?:!\[.*?\]\(([^)]+)\)|src=["']([^"']+)["'])/g;
                let match;
                
                while ((match = imageRegex.exec(content)) !== null) {
                    const imagePath = match[1] || match[2];
                    if (imagePath && !imagePath.startsWith('http')) {
                        const cleanPath = imagePath.replace(/^\//, '');
                        referencedImages.add(cleanPath);
                    }
                }
            }
        });
        
        // Find potentially unused images
        const unusedImages = this.images.filter(img => {
            const relativePath = img.relativePath.replace(/\\/g, '/');
            return !referencedImages.has(relativePath);
        });
        
        if (unusedImages.length > 0) {
            console.log(`📋 Found ${unusedImages.length} potentially unused images`);
        }
    }

    // Format bytes for display
    formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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

    // Generate image optimization report
    generateReport() {
        const totalImages = this.images.length;
        const totalSize = this.images.reduce((sum, img) => sum + img.size, 0);
        const imagesWithIssues = this.unoptimizedImages.length;
        const missingCount = this.missingImages.length;

        console.log('\n📊 Image Optimization Report');
        console.log('═'.repeat(50));
        console.log(`Total Images: ${totalImages}`);
        console.log(`Total Size: ${this.formatBytes(totalSize)}`);
        console.log(`Images with Issues: ${imagesWithIssues}`);
        console.log(`Missing Images: ${missingCount}`);
        console.log(`Oversized Images: ${this.oversizedImages.length}`);
        console.log('═'.repeat(50));

        if (missingCount > 0) {
            console.log('\n❌ MISSING IMAGES:');
            this.missingImages.forEach(img => {
                console.log(`  • ${img.file}: ${img.path}`);
                console.log(`    Issue: ${img.issue}`);
            });
        }

        if (this.oversizedImages.length > 0) {
            console.log('\n📏 OVERSIZED IMAGES:');
            this.oversizedImages.forEach(img => {
                console.log(`  • ${img.relativePath}: ${this.formatBytes(img.size)}`);
            });
        }

        if (imagesWithIssues > 0) {
            console.log('\n⚠️ OPTIMIZATION ISSUES:');
            this.unoptimizedImages.slice(0, 10).forEach(img => {
                console.log(`  • ${img.relativePath}:`);
                img.issues.forEach(issue => {
                    console.log(`    - Issue: ${issue}`);
                });
                img.recommendations.forEach(rec => {
                    console.log(`    - Recommendation: ${rec}`);
                });
            });
            
            if (this.unoptimizedImages.length > 10) {
                console.log(`    ... and ${this.unoptimizedImages.length - 10} more`);
            }
        }

        // Generate recommendations
        this.generateRecommendations();

        // Generate JSON report
        const report = {
            timestamp: new Date().toISOString(),
            summary: {
                totalImages,
                totalSize,
                totalSizeFormatted: this.formatBytes(totalSize),
                imagesWithIssues,
                missingImages: missingCount,
                oversizedImages: this.oversizedImages.length
            },
            missingImages: this.missingImages,
            oversizedImages: this.oversizedImages.map(img => ({
                path: img.relativePath,
                size: img.size,
                sizeFormatted: this.formatBytes(img.size)
            })),
            unoptimizedImages: this.unoptimizedImages.map(img => ({
                path: img.relativePath,
                size: img.size,
                format: img.format,
                issues: img.issues,
                recommendations: img.recommendations
            }))
        };

        const reportPath = path.join(__dirname, '..', 'image-optimization-report.json');
        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
        console.log(`\n📄 Detailed report saved to: ${reportPath}`);

        // Exit with appropriate code
        if (missingCount > 0) {
            console.log('\n❌ Image checking failed due to missing images.');
            process.exit(1);
        } else if (imagesWithIssues > totalImages * 0.5) {
            console.log('\n⚠️ Many images need optimization.');
            process.exit(0);
        } else {
            console.log('\n✅ Image optimization check completed!');
            process.exit(0);
        }
    }

    // Generate optimization recommendations
    generateRecommendations() {
        const recommendations = [];
        
        if (this.oversizedImages.length > 0) {
            recommendations.push(`Optimize ${this.oversizedImages.length} oversized images`);
        }
        
        if (this.missingImages.length > 0) {
            recommendations.push(`Fix ${this.missingImages.length} missing image references`);
        }
        
        const webpCandidates = this.images.filter(img => 
            (img.format === 'jpg' || img.format === 'jpeg' || img.format === 'png') && 
            img.size > 50000
        ).length;
        
        if (webpCandidates > 0) {
            recommendations.push(`Consider converting ${webpCandidates} images to WebP format`);
        }
        
        const poorlyNamed = this.images.filter(img => 
            img.issues.some(issue => issue.includes('filename'))
        ).length;
        
        if (poorlyNamed > 0) {
            recommendations.push(`Improve naming for ${poorlyNamed} images`);
        }

        if (recommendations.length > 0) {
            console.log('\n💡 OPTIMIZATION RECOMMENDATIONS:');
            recommendations.forEach(rec => {
                console.log(`  • ${rec}`);
            });
        }
    }
}

// Run image checking if called directly
if (require.main === module) {
    const checker = new ImageChecker();
    checker.check();
}

module.exports = ImageChecker;