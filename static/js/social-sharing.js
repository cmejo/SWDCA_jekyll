/**
 * Social Sharing Functionality
 * Handles social media sharing buttons and interactions
 */

(function() {
    'use strict';
    
    // Social sharing URLs
    const SHARE_URLS = {
        facebook: 'https://www.facebook.com/sharer/sharer.php?u={url}&t={title}',
        twitter: 'https://twitter.com/intent/tweet?url={url}&text={title}&via=swdclub',
        linkedin: 'https://www.linkedin.com/sharing/share-offsite/?url={url}',
        pinterest: 'https://pinterest.com/pin/create/button/?url={url}&media={image}&description={description}',
        email: 'mailto:?subject={title}&body={description}%0A%0A{url}'
    };
    
    // Popup window dimensions
    const POPUP_DIMENSIONS = {
        facebook: { width: 600, height: 400 },
        twitter: { width: 600, height: 300 },
        linkedin: { width: 600, height: 400 },
        pinterest: { width: 600, height: 400 }
    };
    
    /**
     * Initialize social sharing functionality
     */
    function initSocialSharing() {
        // Handle social share button clicks
        document.addEventListener('click', function(e) {
            const shareBtn = e.target.closest('.social-share-btn');
            if (!shareBtn) return;
            
            e.preventDefault();
            
            const platform = shareBtn.dataset.platform;
            const url = shareBtn.dataset.url || window.location.href;
            const title = shareBtn.dataset.title || document.title;
            const description = shareBtn.dataset.description || '';
            const image = shareBtn.dataset.image || '';
            
            handleShare(platform, { url, title, description, image });
        });
        
        // Handle copy link buttons
        document.addEventListener('click', function(e) {
            if (e.target.closest('.copy-link')) {
                e.preventDefault();
                const btn = e.target.closest('.copy-link');
                const url = btn.dataset.url || window.location.href;
                copyToClipboard(url);
            }
        });
        
        // Initialize floating share buttons if present
        initFloatingShare();
        
        // Track sharing events (if analytics is available)
        trackSharingEvents();
    }
    
    /**
     * Handle sharing to different platforms
     */
    function handleShare(platform, data) {
        switch (platform) {
            case 'facebook':
                shareToFacebook(data);
                break;
            case 'twitter':
                shareToTwitter(data);
                break;
            case 'linkedin':
                shareToLinkedIn(data);
                break;
            case 'pinterest':
                shareToPinterest(data);
                break;
            case 'email':
                shareViaEmail(data);
                break;
            case 'copy':
                copyToClipboard(data.url);
                break;
            default:
                console.warn('Unknown sharing platform:', platform);
        }
        
        // Track the share event
        trackShareEvent(platform, data.url);
    }
    
    /**
     * Share to Facebook
     */
    function shareToFacebook(data) {
        const url = SHARE_URLS.facebook
            .replace('{url}', encodeURIComponent(data.url))
            .replace('{title}', encodeURIComponent(data.title));
        
        openSharePopup(url, 'facebook');
    }
    
    /**
     * Share to Twitter
     */
    function shareToTwitter(data) {
        let text = data.title;
        if (data.description && text.length + data.description.length < 240) {
            text += ' - ' + data.description;
        }
        
        const url = SHARE_URLS.twitter
            .replace('{url}', encodeURIComponent(data.url))
            .replace('{title}', encodeURIComponent(text));
        
        openSharePopup(url, 'twitter');
    }
    
    /**
     * Share to LinkedIn
     */
    function shareToLinkedIn(data) {
        const url = SHARE_URLS.linkedin
            .replace('{url}', encodeURIComponent(data.url));
        
        openSharePopup(url, 'linkedin');
    }
    
    /**
     * Share to Pinterest
     */
    function shareToPinterest(data) {
        if (!data.image) {
            alert('Pinterest sharing requires an image. Please add an image to this content.');
            return;
        }
        
        const url = SHARE_URLS.pinterest
            .replace('{url}', encodeURIComponent(data.url))
            .replace('{image}', encodeURIComponent(data.image))
            .replace('{description}', encodeURIComponent(data.description || data.title));
        
        openSharePopup(url, 'pinterest');
    }
    
    /**
     * Share via email
     */
    function shareViaEmail(data) {
        const subject = encodeURIComponent(data.title);
        const body = encodeURIComponent(
            (data.description ? data.description + '\n\n' : '') + 
            'Read more: ' + data.url + '\n\n' +
            'Shared from the Spanish Water Dog Club of America website'
        );
        
        const mailtoUrl = `mailto:?subject=${subject}&body=${body}`;
        window.location.href = mailtoUrl;
    }
    
    /**
     * Open sharing popup window
     */
    function openSharePopup(url, platform) {
        const dimensions = POPUP_DIMENSIONS[platform] || { width: 600, height: 400 };
        const left = (window.innerWidth - dimensions.width) / 2;
        const top = (window.innerHeight - dimensions.height) / 2;
        
        const popup = window.open(
            url,
            'share-' + platform,
            `width=${dimensions.width},height=${dimensions.height},left=${left},top=${top},scrollbars=yes,resizable=yes`
        );
        
        if (popup) {
            popup.focus();
        } else {
            // Popup blocked, fallback to new tab
            window.open(url, '_blank', 'noopener,noreferrer');
        }
    }
    
    /**
     * Copy text to clipboard
     */
    function copyToClipboard(text) {
        if (navigator.clipboard && window.isSecureContext) {
            // Use modern clipboard API
            navigator.clipboard.writeText(text).then(function() {
                showCopySuccess();
            }).catch(function(err) {
                console.error('Failed to copy to clipboard:', err);
                fallbackCopyToClipboard(text);
            });
        } else {
            // Fallback for older browsers
            fallbackCopyToClipboard(text);
        }
    }
    
    /**
     * Fallback copy method for older browsers
     */
    function fallbackCopyToClipboard(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
            const successful = document.execCommand('copy');
            if (successful) {
                showCopySuccess();
            } else {
                showCopyError();
            }
        } catch (err) {
            console.error('Fallback copy failed:', err);
            showCopyError();
        }
        
        document.body.removeChild(textArea);
    }
    
    /**
     * Show copy success message
     */
    function showCopySuccess() {
        const successAlert = document.getElementById('copySuccess');
        if (successAlert) {
            successAlert.style.display = 'block';
            setTimeout(function() {
                successAlert.style.display = 'none';
            }, 3000);
        }
        
        // Also show a temporary tooltip-style message
        showTemporaryMessage('Link copied to clipboard!', 'success');
    }
    
    /**
     * Show copy error message
     */
    function showCopyError() {
        showTemporaryMessage('Failed to copy link. Please copy manually.', 'error');
    }
    
    /**
     * Show temporary message
     */
    function showTemporaryMessage(message, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `share-message share-message-${type}`;
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#28a745' : '#dc3545'};
            color: white;
            padding: 12px 20px;
            border-radius: 4px;
            z-index: 10000;
            font-size: 14px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
            animation: slideInRight 0.3s ease-out;
        `;
        
        document.body.appendChild(messageDiv);
        
        setTimeout(function() {
            messageDiv.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(function() {
                if (messageDiv.parentNode) {
                    messageDiv.parentNode.removeChild(messageDiv);
                }
            }, 300);
        }, 3000);
    }
    
    /**
     * Initialize floating share buttons
     */
    function initFloatingShare() {
        const floatingShare = document.querySelector('.social-sharing-floating');
        if (!floatingShare) return;
        
        let isVisible = false;
        
        function toggleFloatingShare() {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            const shouldShow = scrollTop > 300;
            
            if (shouldShow && !isVisible) {
                floatingShare.classList.add('visible');
                isVisible = true;
            } else if (!shouldShow && isVisible) {
                floatingShare.classList.remove('visible');
                isVisible = false;
            }
        }
        
        // Throttled scroll handler
        let ticking = false;
        function handleScroll() {
            if (!ticking) {
                requestAnimationFrame(function() {
                    toggleFloatingShare();
                    ticking = false;
                });
                ticking = true;
            }
        }
        
        window.addEventListener('scroll', handleScroll);
        
        // Initial check
        toggleFloatingShare();
    }
    
    /**
     * Track sharing events for analytics
     */
    function trackSharingEvents() {
        // This function can be extended to integrate with analytics services
        // like Google Analytics, Facebook Pixel, etc.
    }
    
    /**
     * Track individual share event
     */
    function trackShareEvent(platform, url) {
        // Google Analytics 4 event tracking (if gtag is available)
        if (typeof gtag !== 'undefined') {
            gtag('event', 'share', {
                method: platform,
                content_type: 'article',
                item_id: url
            });
        }
        
        // Facebook Pixel event tracking (if fbq is available)
        if (typeof fbq !== 'undefined') {
            fbq('track', 'Share', {
                content_type: 'article',
                content_url: url
            });
        }
        
        // Custom analytics can be added here
        console.log('Share event:', platform, url);
    }
    
    /**
     * Get share counts (placeholder for future implementation)
     */
    function getShareCounts(url) {
        // This could be implemented to fetch share counts from various APIs
        // Note: Most social platforms have restricted or removed their share count APIs
        return Promise.resolve({
            facebook: 0,
            twitter: 0,
            linkedin: 0,
            total: 0
        });
    }
    
    /**
     * Update share count display
     */
    function updateShareCounts() {
        const shareCountElement = document.getElementById('shareCount');
        if (!shareCountElement) return;
        
        const currentUrl = window.location.href;
        
        getShareCounts(currentUrl).then(function(counts) {
            if (counts.total > 0) {
                shareCountElement.textContent = counts.total;
                shareCountElement.parentElement.style.display = 'block';
            }
        }).catch(function(error) {
            console.warn('Failed to fetch share counts:', error);
        });
    }
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSocialSharing);
    } else {
        initSocialSharing();
    }
    
    // Add CSS animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        
        .social-sharing-floating {
            opacity: 0;
            transform: translateY(20px);
            transition: all 0.3s ease;
        }
        
        .social-sharing-floating.visible {
            opacity: 1;
            transform: translateY(0);
        }
    `;
    document.head.appendChild(style);
    
})();