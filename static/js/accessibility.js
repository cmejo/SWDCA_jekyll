/**
 * Accessibility Enhancement Script
 * Spanish Water Dog Club of America Website
 */

(function() {
  'use strict';

  // Initialize accessibility features when DOM is ready
  document.addEventListener('DOMContentLoaded', function() {
    initializeAccessibility();
  });

  function initializeAccessibility() {
    // Initialize all accessibility features
    setupKeyboardNavigation();
    setupFocusManagement();
    setupScreenReaderAnnouncements();
    setupColorContrastToggle();
    setupReducedMotionSupport();
    setupFormAccessibility();
    setupImageAccessibility();
    setupLiveRegions();
  }

  /**
   * Enhanced keyboard navigation
   */
  function setupKeyboardNavigation() {
    // Track if user is navigating with keyboard
    let isKeyboardUser = false;

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Tab') {
        isKeyboardUser = true;
        document.body.classList.add('keyboard-nav');
      }
    });

    document.addEventListener('mousedown', function() {
      isKeyboardUser = false;
      document.body.classList.remove('keyboard-nav');
    });

    // Enhanced dropdown keyboard navigation
    const dropdowns = document.querySelectorAll('.dropdown');
    dropdowns.forEach(function(dropdown) {
      const toggle = dropdown.querySelector('.dropdown-toggle');
      const menu = dropdown.querySelector('.dropdown-menu');
      const items = menu ? menu.querySelectorAll('a, button') : [];

      if (toggle && menu) {
        toggle.addEventListener('keydown', function(e) {
          switch(e.key) {
            case 'ArrowDown':
              e.preventDefault();
              menu.classList.add('show');
              toggle.setAttribute('aria-expanded', 'true');
              if (items.length > 0) {
                items[0].focus();
              }
              break;
            case 'Escape':
              menu.classList.remove('show');
              toggle.setAttribute('aria-expanded', 'false');
              toggle.focus();
              break;
          }
        });

        items.forEach(function(item, index) {
          item.addEventListener('keydown', function(e) {
            switch(e.key) {
              case 'ArrowDown':
                e.preventDefault();
                const nextIndex = (index + 1) % items.length;
                items[nextIndex].focus();
                break;
              case 'ArrowUp':
                e.preventDefault();
                const prevIndex = (index - 1 + items.length) % items.length;
                items[prevIndex].focus();
                break;
              case 'Escape':
                e.preventDefault();
                menu.classList.remove('show');
                toggle.setAttribute('aria-expanded', 'false');
                toggle.focus();
                break;
              case 'Tab':
                if (e.shiftKey && index === 0) {
                  menu.classList.remove('show');
                  toggle.setAttribute('aria-expanded', 'false');
                } else if (!e.shiftKey && index === items.length - 1) {
                  menu.classList.remove('show');
                  toggle.setAttribute('aria-expanded', 'false');
                }
                break;
            }
          });
        });
      }
    });

    // Skip link functionality
    const skipLinks = document.querySelectorAll('.skip-links a');
    skipLinks.forEach(function(link) {
      link.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href').substring(1);
        const target = document.getElementById(targetId);
        if (target) {
          target.focus();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          
          // Make target focusable if it's not already
          if (!target.hasAttribute('tabindex')) {
            target.setAttribute('tabindex', '-1');
          }
        }
      });
    });
  }

  /**
   * Focus management for dynamic content
   */
  function setupFocusManagement() {
    // Store the last focused element before modal opens
    let lastFocusedElement = null;

    // Modal focus management
    const modals = document.querySelectorAll('[role="dialog"]');
    modals.forEach(function(modal) {
      const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
          if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
            if (modal.style.display === 'block' || modal.classList.contains('show')) {
              lastFocusedElement = document.activeElement;
              trapFocus(modal);
              modal.focus();
            } else if (lastFocusedElement) {
              lastFocusedElement.focus();
              lastFocusedElement = null;
            }
          }
        });
      });

      observer.observe(modal, { attributes: true, attributeFilter: ['style', 'class'] });
    });

    function trapFocus(element) {
      const focusableElements = element.querySelectorAll(
        'a[href], button, textarea, input[type="text"], input[type="radio"], input[type="checkbox"], select, [tabindex]:not([tabindex="-1"])'
      );
      
      if (focusableElements.length === 0) return;

      const firstFocusable = focusableElements[0];
      const lastFocusable = focusableElements[focusableElements.length - 1];

      element.addEventListener('keydown', function(e) {
        if (e.key === 'Tab') {
          if (e.shiftKey) {
            if (document.activeElement === firstFocusable) {
              e.preventDefault();
              lastFocusable.focus();
            }
          } else {
            if (document.activeElement === lastFocusable) {
              e.preventDefault();
              firstFocusable.focus();
            }
          }
        }
      });
    }
  }

  /**
   * Screen reader announcements
   */
  function setupScreenReaderAnnouncements() {
    // Create live regions for announcements
    const politeRegion = document.createElement('div');
    politeRegion.setAttribute('aria-live', 'polite');
    politeRegion.setAttribute('aria-atomic', 'true');
    politeRegion.className = 'sr-live-polite sr-only';
    politeRegion.id = 'sr-live-polite';
    document.body.appendChild(politeRegion);

    const assertiveRegion = document.createElement('div');
    assertiveRegion.setAttribute('aria-live', 'assertive');
    assertiveRegion.setAttribute('aria-atomic', 'true');
    assertiveRegion.className = 'sr-live-assertive sr-only';
    assertiveRegion.id = 'sr-live-assertive';
    document.body.appendChild(assertiveRegion);

    // Global announcement function
    window.announceToScreenReader = function(message, priority) {
      const region = priority === 'assertive' ? assertiveRegion : politeRegion;
      region.textContent = message;
      
      // Clear after announcement
      setTimeout(function() {
        region.textContent = '';
      }, 1000);
    };

    // Announce page changes
    let currentPath = window.location.pathname;
    const observer = new MutationObserver(function() {
      if (window.location.pathname !== currentPath) {
        currentPath = window.location.pathname;
        const pageTitle = document.title;
        announceToScreenReader(`Navigated to ${pageTitle}`, 'polite');
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }

  /**
   * Color contrast toggle for accessibility
   */
  function setupColorContrastToggle() {
    // Create contrast toggle button
    const contrastToggle = document.createElement('button');
    contrastToggle.textContent = 'Toggle High Contrast';
    contrastToggle.className = 'contrast-toggle sr-only-focusable';
    contrastToggle.setAttribute('aria-label', 'Toggle high contrast mode');
    contrastToggle.style.cssText = `
      position: fixed;
      top: 10px;
      right: 10px;
      z-index: 10000;
      background: #000;
      color: #fff;
      border: 2px solid #fff;
      padding: 8px 12px;
      border-radius: 4px;
      font-size: 14px;
      cursor: pointer;
    `;

    document.body.appendChild(contrastToggle);

    contrastToggle.addEventListener('click', function() {
      document.body.classList.toggle('high-contrast');
      const isHighContrast = document.body.classList.contains('high-contrast');
      
      this.setAttribute('aria-pressed', isHighContrast);
      announceToScreenReader(
        isHighContrast ? 'High contrast mode enabled' : 'High contrast mode disabled',
        'assertive'
      );

      // Store preference
      localStorage.setItem('high-contrast', isHighContrast);
    });

    // Restore preference
    if (localStorage.getItem('high-contrast') === 'true') {
      document.body.classList.add('high-contrast');
      contrastToggle.setAttribute('aria-pressed', 'true');
    }
  }

  /**
   * Reduced motion support
   */
  function setupReducedMotionSupport() {
    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    function handleReducedMotion(mediaQuery) {
      if (mediaQuery.matches) {
        document.body.classList.add('reduced-motion');
        announceToScreenReader('Reduced motion mode active', 'polite');
      } else {
        document.body.classList.remove('reduced-motion');
      }
    }

    handleReducedMotion(prefersReducedMotion);
    prefersReducedMotion.addEventListener('change', handleReducedMotion);

    // Manual toggle
    const motionToggle = document.createElement('button');
    motionToggle.textContent = 'Toggle Animations';
    motionToggle.className = 'motion-toggle sr-only-focusable';
    motionToggle.setAttribute('aria-label', 'Toggle animations and motion');
    motionToggle.style.cssText = `
      position: fixed;
      top: 60px;
      right: 10px;
      z-index: 10000;
      background: #000;
      color: #fff;
      border: 2px solid #fff;
      padding: 8px 12px;
      border-radius: 4px;
      font-size: 14px;
      cursor: pointer;
    `;

    document.body.appendChild(motionToggle);

    motionToggle.addEventListener('click', function() {
      document.body.classList.toggle('reduced-motion');
      const isReduced = document.body.classList.contains('reduced-motion');
      
      this.setAttribute('aria-pressed', isReduced);
      announceToScreenReader(
        isReduced ? 'Animations disabled' : 'Animations enabled',
        'assertive'
      );

      localStorage.setItem('reduced-motion', isReduced);
    });

    // Restore preference
    if (localStorage.getItem('reduced-motion') === 'true') {
      document.body.classList.add('reduced-motion');
      motionToggle.setAttribute('aria-pressed', 'true');
    }
  }

  /**
   * Form accessibility enhancements
   */
  function setupFormAccessibility() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(function(form) {
      // Add form validation announcements
      form.addEventListener('submit', function(e) {
        const invalidFields = form.querySelectorAll(':invalid');
        if (invalidFields.length > 0) {
          e.preventDefault();
          const firstInvalid = invalidFields[0];
          firstInvalid.focus();
          announceToScreenReader(
            `Form has ${invalidFields.length} error${invalidFields.length > 1 ? 's' : ''}. Please correct and try again.`,
            'assertive'
          );
        }
      });

      // Enhanced field validation
      const fields = form.querySelectorAll('input, textarea, select');
      fields.forEach(function(field) {
        // Add required field indicators
        if (field.hasAttribute('required') && !field.previousElementSibling?.classList.contains('required-indicator')) {
          const indicator = document.createElement('span');
          indicator.className = 'required-indicator sr-only';
          indicator.textContent = ' (required)';
          field.parentNode.insertBefore(indicator, field);
        }

        // Real-time validation feedback
        field.addEventListener('blur', function() {
          const isValid = this.checkValidity();
          const errorId = this.id + '-error';
          let errorElement = document.getElementById(errorId);

          if (!isValid) {
            if (!errorElement) {
              errorElement = document.createElement('div');
              errorElement.id = errorId;
              errorElement.className = 'error-text';
              errorElement.setAttribute('role', 'alert');
              this.parentNode.appendChild(errorElement);
            }
            errorElement.textContent = this.validationMessage;
            this.setAttribute('aria-describedby', errorId);
            this.setAttribute('aria-invalid', 'true');
          } else {
            if (errorElement) {
              errorElement.remove();
            }
            this.removeAttribute('aria-describedby');
            this.removeAttribute('aria-invalid');
          }
        });
      });
    });
  }

  /**
   * Image accessibility enhancements
   */
  function setupImageAccessibility() {
    const images = document.querySelectorAll('img');
    
    images.forEach(function(img) {
      // Check for missing alt text
      if (!img.hasAttribute('alt')) {
        console.warn('Image missing alt text:', img.src);
        img.setAttribute('alt', 'Image missing description');
        img.style.outline = '3px solid red';
      }

      // Lazy loading support
      if (img.hasAttribute('loading') && img.getAttribute('loading') === 'lazy') {
        img.addEventListener('load', function() {
          this.classList.add('loaded');
        });

        // Intersection Observer for better lazy loading
        if ('IntersectionObserver' in window) {
          const imageObserver = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
              if (entry.isIntersecting) {
                const img = entry.target;
                img.classList.add('loaded');
                imageObserver.unobserve(img);
              }
            });
          });

          imageObserver.observe(img);
        }
      }
    });
  }

  /**
   * Live regions for dynamic content
   */
  function setupLiveRegions() {
    // Monitor for dynamic content changes
    const contentAreas = document.querySelectorAll('[role="main"], .content-area, #content');
    
    contentAreas.forEach(function(area) {
      const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
          if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
            // Announce when new content is added
            const addedContent = Array.from(mutation.addedNodes)
              .filter(node => node.nodeType === Node.ELEMENT_NODE)
              .map(node => node.textContent?.trim())
              .filter(text => text && text.length > 0)
              .join(' ');

            if (addedContent) {
              announceToScreenReader('New content loaded', 'polite');
            }
          }
        });
      });

      observer.observe(area, { childList: true, subtree: true });
    });
  }

  // Add high contrast CSS
  const highContrastCSS = `
    .high-contrast {
      filter: contrast(150%) brightness(150%);
    }
    .high-contrast * {
      background-color: #000000 !important;
      color: #ffffff !important;
      border-color: #ffffff !important;
    }
    .high-contrast a {
      color: #ffff00 !important;
    }
    .high-contrast button,
    .high-contrast .btn {
      background-color: #ffffff !important;
      color: #000000 !important;
      border: 2px solid #000000 !important;
    }
    .high-contrast img {
      filter: contrast(150%) brightness(150%);
    }
  `;

  const style = document.createElement('style');
  style.textContent = highContrastCSS;
  document.head.appendChild(style);

})();