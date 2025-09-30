/**
 * Mobile Navigation Enhancement - Accessibility Focused
 * Improves mobile navigation experience with better touch handling and accessibility
 */

(function() {
  'use strict';

  document.addEventListener('DOMContentLoaded', function() {
    initializeMobileNav();
  });

  function initializeMobileNav() {
    const navToggle = document.querySelector('.navbar-toggle');
    const navCollapse = document.querySelector('.navbar-collapse');
    const navLinks = document.querySelectorAll('.navbar-nav a');
    const dropdownToggles = document.querySelectorAll('.dropdown-toggle');

    if (!navToggle || !navCollapse) return;

    // Enhanced toggle functionality with accessibility
    navToggle.addEventListener('click', function(e) {
      e.preventDefault();
      toggleMobileNav();
    });

    // Keyboard support for toggle
    navToggle.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleMobileNav();
      }
    });

    // Close nav when clicking outside
    document.addEventListener('click', function(e) {
      if (!navToggle.contains(e.target) && !navCollapse.contains(e.target)) {
        closeMobileNav();
      }
    });

    // Enhanced keyboard navigation
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && navCollapse.classList.contains('in')) {
        closeMobileNav();
        navToggle.focus();
        announceToScreenReader('Navigation menu closed', 'assertive');
      }
    });

    // Handle dropdown menus on mobile with accessibility
    dropdownToggles.forEach(function(toggle) {
      toggle.addEventListener('click', function(e) {
        if (window.innerWidth <= 767) {
          e.preventDefault();
          toggleDropdown(this);
        }
      });

      // Keyboard support for dropdowns
      toggle.addEventListener('keydown', function(e) {
        if (window.innerWidth <= 767) {
          switch(e.key) {
            case 'Enter':
            case ' ':
              e.preventDefault();
              toggleDropdown(this);
              break;
            case 'ArrowDown':
              e.preventDefault();
              openDropdown(this);
              focusFirstDropdownItem(this);
              break;
            case 'ArrowUp':
              e.preventDefault();
              openDropdown(this);
              focusLastDropdownItem(this);
              break;
          }
        }
      });
    });

    // Enhanced dropdown item navigation
    document.querySelectorAll('.dropdown-menu a').forEach(function(item) {
      item.addEventListener('keydown', function(e) {
        if (window.innerWidth <= 767) {
          const dropdown = this.closest('.dropdown');
          const items = dropdown.querySelectorAll('.dropdown-menu a');
          const currentIndex = Array.from(items).indexOf(this);

          switch(e.key) {
            case 'ArrowDown':
              e.preventDefault();
              const nextIndex = (currentIndex + 1) % items.length;
              items[nextIndex].focus();
              break;
            case 'ArrowUp':
              e.preventDefault();
              const prevIndex = (currentIndex - 1 + items.length) % items.length;
              items[prevIndex].focus();
              break;
            case 'Escape':
              e.preventDefault();
              closeDropdown(dropdown.querySelector('.dropdown-toggle'));
              dropdown.querySelector('.dropdown-toggle').focus();
              break;
            case 'Tab':
              if (e.shiftKey && currentIndex === 0) {
                closeDropdown(dropdown.querySelector('.dropdown-toggle'));
              } else if (!e.shiftKey && currentIndex === items.length - 1) {
                closeDropdown(dropdown.querySelector('.dropdown-toggle'));
              }
              break;
          }
        }
      });
    });

    // Close nav when clicking on nav links (mobile)
    navLinks.forEach(function(link) {
      link.addEventListener('click', function() {
        if (window.innerWidth <= 767) {
          setTimeout(function() {
            closeMobileNav();
            announceToScreenReader('Navigating to ' + link.textContent, 'polite');
          }, 100);
        }
      });
    });

    // Handle window resize with accessibility announcements
    window.addEventListener('resize', function() {
      if (window.innerWidth > 767) {
        closeMobileNav();
        // Reset dropdown styles for desktop
        document.querySelectorAll('.dropdown-menu').forEach(function(menu) {
          menu.style.display = '';
        });
        document.querySelectorAll('.dropdown').forEach(function(dropdown) {
          dropdown.classList.remove('open');
        });
        document.querySelectorAll('.dropdown-toggle').forEach(function(toggle) {
          toggle.setAttribute('aria-expanded', 'false');
        });
      }
    });

    function toggleMobileNav() {
      const isOpen = navCollapse.classList.contains('in');
      
      if (isOpen) {
        closeMobileNav();
      } else {
        openMobileNav();
      }
    }

    function openMobileNav() {
      navCollapse.classList.add('in');
      navToggle.setAttribute('aria-expanded', 'true');
      navToggle.classList.add('active');
      
      // Prevent body scroll
      document.body.style.overflow = 'hidden';
      
      // Focus management
      const firstNavLink = navCollapse.querySelector('a');
      if (firstNavLink) {
        setTimeout(function() {
          firstNavLink.focus();
        }, 100);
      }

      // Screen reader announcement
      announceToScreenReader('Navigation menu opened', 'assertive');
    }

    function closeMobileNav() {
      navCollapse.classList.remove('in');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.classList.remove('active');
      
      // Restore body scroll
      document.body.style.overflow = '';
      
      // Close all dropdowns
      document.querySelectorAll('.dropdown-menu').forEach(function(menu) {
        menu.style.display = 'none';
      });
      document.querySelectorAll('.dropdown').forEach(function(dropdown) {
        dropdown.classList.remove('open');
      });
      document.querySelectorAll('.dropdown-toggle').forEach(function(toggle) {
        toggle.setAttribute('aria-expanded', 'false');
      });
    }

    function toggleDropdown(toggle) {
      const dropdown = toggle.closest('.dropdown');
      const menu = dropdown.querySelector('.dropdown-menu');
      
      if (menu) {
        const isOpen = menu.style.display === 'block';
        
        // Close all other dropdowns
        document.querySelectorAll('.dropdown-menu').forEach(function(otherMenu) {
          if (otherMenu !== menu) {
            otherMenu.style.display = 'none';
            otherMenu.closest('.dropdown').classList.remove('open');
            otherMenu.closest('.dropdown').querySelector('.dropdown-toggle').setAttribute('aria-expanded', 'false');
          }
        });
        
        // Toggle current dropdown
        if (isOpen) {
          closeDropdown(toggle);
        } else {
          openDropdown(toggle);
        }
      }
    }

    function openDropdown(toggle) {
      const dropdown = toggle.closest('.dropdown');
      const menu = dropdown.querySelector('.dropdown-menu');
      
      menu.style.display = 'block';
      dropdown.classList.add('open');
      toggle.setAttribute('aria-expanded', 'true');
      
      announceToScreenReader(toggle.textContent + ' submenu opened', 'assertive');
    }

    function closeDropdown(toggle) {
      const dropdown = toggle.closest('.dropdown');
      const menu = dropdown.querySelector('.dropdown-menu');
      
      menu.style.display = 'none';
      dropdown.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      
      announceToScreenReader(toggle.textContent + ' submenu closed', 'assertive');
    }

    function focusFirstDropdownItem(toggle) {
      const dropdown = toggle.closest('.dropdown');
      const firstItem = dropdown.querySelector('.dropdown-menu a');
      if (firstItem) {
        setTimeout(function() {
          firstItem.focus();
        }, 100);
      }
    }

    function focusLastDropdownItem(toggle) {
      const dropdown = toggle.closest('.dropdown');
      const items = dropdown.querySelectorAll('.dropdown-menu a');
      const lastItem = items[items.length - 1];
      if (lastItem) {
        setTimeout(function() {
          lastItem.focus();
        }, 100);
      }
    }

    // Touch gesture support with accessibility
    let touchStartX = 0;
    let touchStartY = 0;

    navCollapse.addEventListener('touchstart', function(e) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    });

    navCollapse.addEventListener('touchend', function(e) {
      const touchEndX = e.changedTouches[0].clientX;
      const touchEndY = e.changedTouches[0].clientY;
      const deltaX = touchEndX - touchStartX;
      const deltaY = touchEndY - touchStartY;

      // Swipe left to close (only if horizontal swipe is dominant)
      if (deltaX < -50 && Math.abs(deltaX) > Math.abs(deltaY)) {
        closeMobileNav();
        announceToScreenReader('Navigation menu closed by swipe gesture', 'assertive');
      }
    });

    // Improve touch targets with accessibility
    const touchTargets = document.querySelectorAll('.navbar-nav a, .dropdown-toggle, .navbar-toggle');
    touchTargets.forEach(function(target) {
      // Ensure minimum touch target size (44px minimum for accessibility)
      const rect = target.getBoundingClientRect();
      if (rect.height < 44) {
        target.style.minHeight = '44px';
        target.style.display = 'flex';
        target.style.alignItems = 'center';
        target.style.justifyContent = 'center';
        target.style.padding = '12px 16px';
      }

      // Add focus indicators
      target.addEventListener('focus', function() {
        this.style.outline = '3px solid #3498db';
        this.style.outlineOffset = '2px';
      });

      target.addEventListener('blur', function() {
        this.style.outline = '';
        this.style.outlineOffset = '';
      });
    });

    // Screen reader helper function (will be available from accessibility.js)
    function announceToScreenReader(message, priority) {
      if (window.announceToScreenReader) {
        window.announceToScreenReader(message, priority);
      } else {
        // Fallback if accessibility.js isn't loaded
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', priority || 'polite');
        announcement.className = 'sr-only';
        announcement.textContent = message;
        document.body.appendChild(announcement);
        setTimeout(function() {
          document.body.removeChild(announcement);
        }, 1000);
      }
    }
  }

})();