/**
 * Image Optimization Verification for Spanish Water Dog Club Website
 * Checks image sizes, formats, and optimization status
 */

(function() {
    'use strict';
    
    var ImageOptimizer = {
        images: [],
        oversizedImages: [],
        unoptimizedImages: [],
        missingAltImages: [],
        totalSize: 0,
        
        // Recommended limits
        limits: {
            maxWidth: 1920,
            maxHeight: 1080,
            maxFileSize: 500000, // 500KB
            maxTotalSize: 5000000, // 5MB
            qualityThreshold: 0.8
        },
        
        // Initialize image optimization check
        init: function() {
            this.scanImages();
        },
        
        // Scan all images on the page
        scanImages: function() {
            var self = this;
            var imageElements = document.querySelectorAll('img');
            
            console.log('🖼️ Starting image optimization check for', imageElements.length, 'images');
            
            imageElements.forEach(function(img, index) {
                self.analyzeImage(img, index);
            });
            
            // Generate report after all images are processed
            setTimeout(function() {
                self.generateReport();
            }, 3000); // Wait for images to load
        },
        
        // Analyze individual image
        analyzeImage: function(img, index) {
            var self = this;
            
            var imageData = {
                element: img,
                index: index,
                src: img.src || img.getAttribute('data-src'),
                alt: img.getAttribute('alt'),
                width: img.naturalWidth || img.width,
                height: img.naturalHeight || img.height,
                displayWidth: img.offsetWidth,
                displayHeight: img.offsetHeight,
                format: this.getImageFormat(img.src),
                loading: img.getAttribute('loading'),
                issues: []
            };
            
            // Check if image is loaded
            if (img.complete && img.naturalWidth > 0) {
                this.processImageData(imageData);
            } else {
                // Wait for image to load
                img.onload = function() {
                    imageData.width = this.naturalWidth;
                    imageData.height = this.naturalHeight;
                    self.processImageData(imageData);
                };
                
                img.onerror = function() {
                    imageData.issues.push('Failed to load');
                    self.processImageData(imageData);
                };
            }
        },
        
        // Process loaded image data
        processImageData: function(imageData) {
            // Check alt text
            this.checkAltText(imageData);
            
            // Check dimensions
            this.checkDimensions(imageData);
            
            // Check format
            this.checkFormat(imageData);
            
            // Check loading attribute
            this.checkLoadingAttribute(imageData);
            
            // Estimate file size
            this.estimateFileSize(imageData);
            
            // Check responsive behavior
            this.checkResponsive(imageData);
            
            this.images.push(imageData);
        },
        
        // Check alt text
        checkAltText: function(imageData) {
            if (!imageData.alt) {
                imageData.issues.push('Missing alt attribute');
                this.missingAltImages.push(imageData);
            } else if (imageData.alt.trim() === '') {
                imageData.issues.push('Empty alt attribute');
            } else if (imageData.alt.length > 125) {
                imageData.issues.push('Alt text too long (' + imageData.alt.length + ' characters)');
            }
        },
        
        // Check image dimensions
        checkDimensions: function(imageData) {
            // Check if image is oversized
            if (imageData.width > this.limits.maxWidth || imageData.height > this.limits.maxHeight) {
                imageData.issues.push('Oversized dimensions: ' + imageData.width + 'x' + imageData.height);
                this.oversizedImages.push(imageData);
            }
            
            // Check if image is much larger than display size
            if (imageData.displayWidth > 0 && imageData.displayHeight > 0) {
                var widthRatio = imageData.width / imageData.displayWidth;
                var heightRatio = imageData.height / imageData.displayHeight;
                
                if (widthRatio > 2 || heightRatio > 2) {
                    imageData.issues.push('Image larger than needed (ratio: ' + Math.round(Math.max(widthRatio, heightRatio)) + 'x)');
                    this.unoptimizedImages.push(imageData);
                }
            }
            
            // Check for very small images that might be pixelated when scaled
            if (imageData.displayWidth > imageData.width * 1.5 || imageData.displayHeight > imageData.height * 1.5) {
                imageData.issues.push('Image may appear pixelated when scaled up');
            }
        },
        
        // Check image format
        checkFormat: function(imageData) {
            var format = imageData.format;
            
            // Recommend WebP for better compression
            if (format === 'jpg' || format === 'png') {
                if (this.supportsWebP()) {
                    imageData.issues.push('Consider WebP format for better compression');
                }
            }
            
            // Check for inappropriate formats
            if (format === 'png' && imageData.width * imageData.height > 500000) {
                imageData.issues.push('Large PNG image - consider JPEG for photos');
            }
            
            if (format === 'gif' && !this.isAnimatedGif(imageData.element)) {
                imageData.issues.push('Static GIF - consider PNG or JPEG');
            }
        },
        
        // Check loading attribute
        checkLoadingAttribute: function(imageData) {
            if (!imageData.loading) {
                imageData.issues.push('Missing loading attribute - consider lazy loading');
            } else if (imageData.loading === 'lazy') {
                // Check if image is above the fold
                var rect = imageData.element.getBoundingClientRect();
                if (rect.top < window.innerHeight) {
                    imageData.issues.push('Above-fold image with lazy loading may delay LCP');
                }
            }
        },
        
        // Estimate file size
        estimateFileSize: function(imageData) {
            // Rough estimation based on dimensions and format
            var pixels = imageData.width * imageData.height;
            var estimatedSize;
            
            switch (imageData.format) {
                case 'jpg':
                case 'jpeg':
                    estimatedSize = pixels * 0.5; // Rough JPEG compression
                    break;
                case 'png':
                    estimatedSize = pixels * 3; // RGB without compression
                    break;
                case 'webp':
                    estimatedSize = pixels * 0.3; // Better compression
                    break;
                default:
                    estimatedSize = pixels * 2;
            }
            
            imageData.estimatedSize = estimatedSize;
            this.totalSize += estimatedSize;
            
            if (estimatedSize > this.limits.maxFileSize) {
                imageData.issues.push('Large file size (estimated: ' + this.formatBytes(estimatedSize) + ')');
            }
        },
        
        // Check responsive behavior
        checkResponsive: function(imageData) {
            var img = imageData.element;
            
            // Check for srcset attribute
            if (!img.hasAttribute('srcset') && imageData.width > 800) {
                imageData.issues.push('Large image without srcset - consider responsive images');
            }
            
            // Check for sizes attribute
            if (img.hasAttribute('srcset') && !img.hasAttribute('sizes')) {
                imageData.issues.push('srcset without sizes attribute');
            }
        },
        
        // Get image format from URL
        getImageFormat: function(src) {
            if (!src) return 'unknown';
            
            var extension = src.split('.').pop().toLowerCase().split('?')[0];
            return extension;
        },
        
        // Check if browser supports WebP
        supportsWebP: function() {
            var canvas = document.createElement('canvas');
            canvas.width = 1;
            canvas.height = 1;
            return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
        },
        
        // Check if GIF is animated
        isAnimatedGif: function(img) {
            // This is a simplified check - a full implementation would need to parse the GIF
            return img.src.toLowerCase().includes('animated') || 
                   img.src.toLowerCase().includes('gif') && img.offsetWidth > 100;
        },
        
        // Format bytes for display
        formatBytes: function(bytes) {
            if (bytes === 0) return '0 Bytes';
            
            var k = 1024;
            var sizes = ['Bytes', 'KB', 'MB', 'GB'];
            var i = Math.floor(Math.log(bytes) / Math.log(k));
            
            return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
        },
        
        // Generate optimization report
        generateReport: function() {
            var totalImages = this.images.length;
            var imagesWithIssues = this.images.filter(function(img) {
                return img.issues.length > 0;
            }).length;
            
            console.group('🖼️ Image Optimization Report');
            console.log('📊 Summary:', {
                totalImages: totalImages,
                imagesWithIssues: imagesWithIssues,
                oversizedImages: this.oversizedImages.length,
                missingAltImages: this.missingAltImages.length,
                estimatedTotalSize: this.formatBytes(this.totalSize)
            });
            
            // Report oversized images
            if (this.oversizedImages.length > 0) {
                console.group('📏 Oversized Images (' + this.oversizedImages.length + ')');
                this.oversizedImages.forEach(function(img) {
                    console.warn(img.src, '- Dimensions:', img.width + 'x' + img.height);
                });
                console.groupEnd();
            }
            
            // Report missing alt text
            if (this.missingAltImages.length > 0) {
                console.group('🏷️ Missing Alt Text (' + this.missingAltImages.length + ')');
                this.missingAltImages.forEach(function(img) {
                    console.error(img.src, '- Missing alt attribute');
                });
                console.groupEnd();
            }
            
            // Report unoptimized images
            if (this.unoptimizedImages.length > 0) {
                console.group('⚡ Unoptimized Images (' + this.unoptimizedImages.length + ')');
                this.unoptimizedImages.forEach(function(img) {
                    console.warn(img.src, '- Issues:', img.issues.join(', '));
                });
                console.groupEnd();
            }
            
            // Check total size
            if (this.totalSize > this.limits.maxTotalSize) {
                console.warn('📦 Total estimated image size is large:', this.formatBytes(this.totalSize));
            }
            
            // Performance recommendations
            this.generateRecommendations();
            
            console.groupEnd();
            
            // Store results globally
            window.ImageOptimizationResults = {
                summary: {
                    totalImages: totalImages,
                    imagesWithIssues: imagesWithIssues,
                    oversizedCount: this.oversizedImages.length,
                    missingAltCount: this.missingAltImages.length,
                    unoptimizedCount: this.unoptimizedImages.length,
                    totalSize: this.totalSize,
                    totalSizeFormatted: this.formatBytes(this.totalSize)
                },
                images: this.images,
                oversizedImages: this.oversizedImages,
                missingAltImages: this.missingAltImages,
                unoptimizedImages: this.unoptimizedImages,
                timestamp: new Date().toISOString()
            };
            
            // Add visual indicators
            this.addVisualIndicators();
        },
        
        // Generate optimization recommendations
        generateRecommendations: function() {
            var recommendations = [];
            
            if (this.oversizedImages.length > 0) {
                recommendations.push('Resize ' + this.oversizedImages.length + ' oversized images');
            }
            
            if (this.missingAltImages.length > 0) {
                recommendations.push('Add alt text to ' + this.missingAltImages.length + ' images');
            }
            
            if (this.unoptimizedImages.length > 0) {
                recommendations.push('Optimize ' + this.unoptimizedImages.length + ' images for better performance');
            }
            
            if (this.totalSize > this.limits.maxTotalSize) {
                recommendations.push('Reduce total image size (currently ' + this.formatBytes(this.totalSize) + ')');
            }
            
            var webpCandidates = this.images.filter(function(img) {
                return (img.format === 'jpg' || img.format === 'png') && img.estimatedSize > 100000;
            }).length;
            
            if (webpCandidates > 0 && this.supportsWebP()) {
                recommendations.push('Convert ' + webpCandidates + ' images to WebP format');
            }
            
            var lazyLoadCandidates = this.images.filter(function(img) {
                return !img.loading && img.element.getBoundingClientRect().top > window.innerHeight;
            }).length;
            
            if (lazyLoadCandidates > 0) {
                recommendations.push('Add lazy loading to ' + lazyLoadCandidates + ' below-fold images');
            }
            
            if (recommendations.length > 0) {
                console.group('💡 Optimization Recommendations');
                recommendations.forEach(function(rec) {
                    console.info('•', rec);
                });
                console.groupEnd();
            } else {
                console.log('✅ All images appear to be well optimized!');
            }
        },
        
        // Add visual indicators to problematic images
        addVisualIndicators: function() {
            var self = this;
            
            // Add CSS if not already added
            if (!document.getElementById('image-optimization-css')) {
                var style = document.createElement('style');
                style.id = 'image-optimization-css';
                style.textContent = `
                    .image-oversized {
                        border: 3px solid #dc3545 !important;
                        box-shadow: 0 0 10px rgba(220, 53, 69, 0.5) !important;
                    }
                    
                    .image-missing-alt {
                        border: 3px solid #ffc107 !important;
                        box-shadow: 0 0 10px rgba(255, 193, 7, 0.5) !important;
                    }
                    
                    .image-unoptimized {
                        border: 2px solid #fd7e14 !important;
                        box-shadow: 0 0 5px rgba(253, 126, 20, 0.5) !important;
                    }
                    
                    .image-optimization-tooltip {
                        position: absolute;
                        background: rgba(0, 0, 0, 0.8);
                        color: white;
                        padding: 5px 10px;
                        border-radius: 4px;
                        font-size: 12px;
                        z-index: 1000;
                        pointer-events: none;
                        max-width: 200px;
                    }
                `;
                document.head.appendChild(style);
            }
            
            // Add indicators to problematic images
            this.images.forEach(function(imageData) {
                if (imageData.issues.length === 0) return;
                
                var img = imageData.element;
                var classes = [];
                
                if (self.oversizedImages.includes(imageData)) {
                    classes.push('image-oversized');
                }
                
                if (self.missingAltImages.includes(imageData)) {
                    classes.push('image-missing-alt');
                }
                
                if (self.unoptimizedImages.includes(imageData)) {
                    classes.push('image-unoptimized');
                }
                
                img.className += ' ' + classes.join(' ');
                img.title = 'Image issues: ' + imageData.issues.join(', ');
            });
        },
        
        // Manual optimization check
        checkAllImages: function() {
            this.images = [];
            this.oversizedImages = [];
            this.unoptimizedImages = [];
            this.missingAltImages = [];
            this.totalSize = 0;
            
            // Remove existing indicators
            document.querySelectorAll('.image-oversized, .image-missing-alt, .image-unoptimized').forEach(function(img) {
                img.classList.remove('image-oversized', 'image-missing-alt', 'image-unoptimized');
                img.removeAttribute('title');
            });
            
            this.init();
        }
    };
    
    // Auto-run in development or when requested
    if (window.location.hostname === 'localhost' || 
        window.location.hostname === '127.0.0.1' || 
        window.location.search.includes('checkimages=true')) {
        
        document.addEventListener('DOMContentLoaded', function() {
            setTimeout(function() {
                ImageOptimizer.init();
            }, 2000); // Wait for images to start loading
        });
    }
    
    // Expose to global scope
    window.ImageOptimizer = ImageOptimizer;
    
})();