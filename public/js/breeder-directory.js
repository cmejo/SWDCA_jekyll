/**
 * Breeder Directory Advanced Search and Filter System
 * Provides comprehensive filtering and search functionality for the breeder directory
 */

class BreederDirectory {
    constructor() {
        this.breeders = [];
        this.filteredBreeders = [];
        this.currentFilters = {
            search: '',
            region: '',
            category: '',
            availability: '',
            specialization: '',
            healthTesting: false,
            clubMember: false,
            akcMember: false,
            priceRange: ''
        };
        
        this.init();
    }

    init() {
        this.loadBreeders();
        this.bindEvents();
        this.initializeFilters();
    }

    loadBreeders() {
        // Load breeder data from DOM elements
        const breederCards = document.querySelectorAll('.breeder-card');
        this.breeders = Array.from(breederCards).map(card => {
            return {
                element: card,
                name: (card.dataset.name || '').toLowerCase(),
                location: (card.dataset.location || '').toLowerCase(),
                regions: (card.dataset.region || '').split(',').map(r => r.trim()),
                categories: (card.dataset.category || '').split(',').map(c => c.trim()),
                specializations: (card.dataset.specialization || '').toLowerCase().split(',').map(s => s.trim()),
                currentLitters: card.dataset.currentLitters === 'true',
                plannedLitters: card.dataset.plannedLitters === 'true',
                acceptingInquiries: card.dataset.acceptingInquiries === 'true',
                healthTesting: card.dataset.healthTesting === 'true',
                clubMember: card.dataset.clubMember === 'true',
                akcMember: card.dataset.akcMember === 'true',
                priceRange: card.dataset.priceRange || '',
                yearsBreeding: parseInt(card.dataset.yearsBreeding) || 0
            };
        });
        
        this.filteredBreeders = [...this.breeders];
        this.updateResults();
    }

    bindEvents() {
        // Search input
        const searchInput = document.getElementById('breeder-search');
        if (searchInput) {
            searchInput.addEventListener('input', this.debounce((e) => {
                this.currentFilters.search = e.target.value.toLowerCase();
                this.applyFilters();
            }, 300));
        }

        // Filter dropdowns
        const filters = document.querySelectorAll('.breeder-filter');
        filters.forEach(filter => {
            filter.addEventListener('change', (e) => {
                const filterId = e.target.id.replace('-filter', '').replace('-', '');
                this.currentFilters[this.camelCase(filterId)] = e.target.value;
                this.applyFilters();
            });
        });

        // Checkbox filters
        const checkboxFilters = document.querySelectorAll('.breeder-checkbox-filter');
        checkboxFilters.forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const filterId = e.target.id.replace('-filter', '').replace('-', '');
                this.currentFilters[this.camelCase(filterId)] = e.target.checked;
                this.applyFilters();
            });
        });

        // Clear filters button
        const clearButton = document.getElementById('clear-breeder-filters');
        if (clearButton) {
            clearButton.addEventListener('click', () => {
                this.clearFilters();
            });
        }

        // Apply filters button
        const applyButton = document.getElementById('apply-breeder-filters');
        if (applyButton) {
            applyButton.addEventListener('click', () => {
                this.applyFilters();
            });
        }

        // Sort options
        const sortSelect = document.getElementById('breeder-sort');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.sortBreeders(e.target.value);
            });
        }

        // View toggle (list/grid)
        const viewToggle = document.querySelectorAll('.view-toggle');
        viewToggle.forEach(toggle => {
            toggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleView(e.target.dataset.view);
            });
        });
    }

    initializeFilters() {
        // Set up advanced filter options
        this.setupPriceRangeFilter();
        this.setupExperienceFilter();
        this.setupAvailabilityFilters();
    }

    setupPriceRangeFilter() {
        const priceFilter = document.getElementById('price-range-filter');
        if (priceFilter) {
            // Extract price ranges from breeders and create options
            const priceRanges = new Set();
            this.breeders.forEach(breeder => {
                if (breeder.priceRange) {
                    priceRanges.add(breeder.priceRange);
                }
            });

            // Sort price ranges
            const sortedRanges = Array.from(priceRanges).sort();
            sortedRanges.forEach(range => {
                const option = document.createElement('option');
                option.value = range;
                option.textContent = range;
                priceFilter.appendChild(option);
            });
        }
    }

    setupExperienceFilter() {
        const experienceFilter = document.getElementById('experience-filter');
        if (experienceFilter) {
            const options = [
                { value: '0-5', text: '0-5 years' },
                { value: '6-10', text: '6-10 years' },
                { value: '11-15', text: '11-15 years' },
                { value: '16+', text: '16+ years' }
            ];

            options.forEach(option => {
                const optionElement = document.createElement('option');
                optionElement.value = option.value;
                optionElement.textContent = option.text;
                experienceFilter.appendChild(optionElement);
            });
        }
    }

    setupAvailabilityFilters() {
        // Add real-time availability indicators
        this.updateAvailabilityIndicators();
    }

    applyFilters() {
        this.filteredBreeders = this.breeders.filter(breeder => {
            // Search filter
            if (this.currentFilters.search) {
                const searchTerm = this.currentFilters.search;
                if (!breeder.name.includes(searchTerm) && 
                    !breeder.location.includes(searchTerm)) {
                    return false;
                }
            }

            // Region filter
            if (this.currentFilters.region) {
                if (!breeder.regions.includes(this.currentFilters.region)) {
                    return false;
                }
            }

            // Category filter
            if (this.currentFilters.category) {
                if (!breeder.categories.includes(this.currentFilters.category)) {
                    return false;
                }
            }

            // Availability filter
            if (this.currentFilters.availability) {
                switch (this.currentFilters.availability) {
                    case 'current-litters':
                        if (!breeder.currentLitters) return false;
                        break;
                    case 'planned-litters':
                        if (!breeder.plannedLitters) return false;
                        break;
                    case 'accepting-inquiries':
                        if (!breeder.acceptingInquiries) return false;
                        break;
                }
            }

            // Specialization filter
            if (this.currentFilters.specialization) {
                if (!breeder.specializations.some(spec => 
                    spec.includes(this.currentFilters.specialization.toLowerCase()))) {
                    return false;
                }
            }

            // Checkbox filters
            if (this.currentFilters.healthTesting && !breeder.healthTesting) {
                return false;
            }

            if (this.currentFilters.clubMember && !breeder.clubMember) {
                return false;
            }

            if (this.currentFilters.akcMember && !breeder.akcMember) {
                return false;
            }

            // Price range filter
            if (this.currentFilters.priceRange) {
                if (breeder.priceRange !== this.currentFilters.priceRange) {
                    return false;
                }
            }

            return true;
        });

        this.updateResults();
        this.updateFilterCounts();
    }

    updateResults() {
        // Show/hide breeder cards based on filtered results
        this.breeders.forEach(breeder => {
            const isVisible = this.filteredBreeders.includes(breeder);
            breeder.element.style.display = isVisible ? 'block' : 'none';
        });

        // Update result count
        this.updateResultCount();
        
        // Update no results message
        this.updateNoResultsMessage();
    }

    updateResultCount() {
        const countElement = document.getElementById('breeder-count');
        if (countElement) {
            const count = this.filteredBreeders.length;
            const total = this.breeders.length;
            countElement.textContent = `Showing ${count} of ${total} breeders`;
        }
    }

    updateNoResultsMessage() {
        const noResultsElement = document.getElementById('no-breeders-message');
        const resultsContainer = document.querySelector('.breeders-list');
        
        if (this.filteredBreeders.length === 0) {
            if (!noResultsElement) {
                const message = document.createElement('div');
                message.id = 'no-breeders-message';
                message.className = 'alert alert-info text-center';
                message.innerHTML = `
                    <h4>No Breeders Found</h4>
                    <p>No breeders match your current search criteria. Try adjusting your filters or search terms.</p>
                    <button type="button" class="btn btn-primary" onclick="breederDirectory.clearFilters()">Clear All Filters</button>
                `;
                resultsContainer.appendChild(message);
            }
        } else {
            if (noResultsElement) {
                noResultsElement.remove();
            }
        }
    }

    updateFilterCounts() {
        // Update filter option counts
        const regionFilter = document.getElementById('region-filter');
        if (regionFilter) {
            this.updateFilterOptionCounts(regionFilter, 'regions');
        }

        const categoryFilter = document.getElementById('category-filter');
        if (categoryFilter) {
            this.updateFilterOptionCounts(categoryFilter, 'categories');
        }
    }

    updateFilterOptionCounts(selectElement, property) {
        const options = selectElement.querySelectorAll('option[value!=""]');
        options.forEach(option => {
            const value = option.value;
            const count = this.breeders.filter(breeder => 
                breeder[property].includes(value)).length;
            
            const originalText = option.textContent.replace(/ \(\d+\)$/, '');
            option.textContent = `${originalText} (${count})`;
        });
    }

    sortBreeders(sortBy) {
        switch (sortBy) {
            case 'name':
                this.filteredBreeders.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'location':
                this.filteredBreeders.sort((a, b) => a.location.localeCompare(b.location));
                break;
            case 'experience':
                this.filteredBreeders.sort((a, b) => b.yearsBreeding - a.yearsBreeding);
                break;
            case 'availability':
                this.filteredBreeders.sort((a, b) => {
                    if (a.currentLitters && !b.currentLitters) return -1;
                    if (!a.currentLitters && b.currentLitters) return 1;
                    if (a.acceptingInquiries && !b.acceptingInquiries) return -1;
                    if (!a.acceptingInquiries && b.acceptingInquiries) return 1;
                    return 0;
                });
                break;
            default:
                // Default sort by name
                this.filteredBreeders.sort((a, b) => a.name.localeCompare(b.name));
        }

        this.reorderResults();
    }

    reorderResults() {
        const container = document.querySelector('.breeders-list');
        if (container) {
            this.filteredBreeders.forEach(breeder => {
                container.appendChild(breeder.element);
            });
        }
    }

    toggleView(viewType) {
        const container = document.querySelector('.breeders-list');
        const toggleButtons = document.querySelectorAll('.view-toggle');
        
        if (container) {
            container.className = container.className.replace(/view-\w+/, '');
            container.classList.add(`view-${viewType}`);
        }

        toggleButtons.forEach(button => {
            button.classList.toggle('active', button.dataset.view === viewType);
        });

        // Save preference
        localStorage.setItem('breederDirectoryView', viewType);
    }

    clearFilters() {
        // Reset all filters
        this.currentFilters = {
            search: '',
            region: '',
            category: '',
            availability: '',
            specialization: '',
            healthTesting: false,
            clubMember: false,
            akcMember: false,
            priceRange: ''
        };

        // Reset form elements
        const searchInput = document.getElementById('breeder-search');
        if (searchInput) searchInput.value = '';

        const filters = document.querySelectorAll('.breeder-filter');
        filters.forEach(filter => filter.value = '');

        const checkboxes = document.querySelectorAll('.breeder-checkbox-filter');
        checkboxes.forEach(checkbox => checkbox.checked = false);

        // Apply cleared filters
        this.applyFilters();
    }

    updateAvailabilityIndicators() {
        // Add real-time availability status indicators
        this.breeders.forEach(breeder => {
            const statusElement = breeder.element.querySelector('.availability-status');
            if (statusElement) {
                let statusText = '';
                let statusClass = '';

                if (breeder.currentLitters) {
                    statusText = 'Puppies Available Now';
                    statusClass = 'status-available';
                } else if (breeder.plannedLitters) {
                    statusText = 'Litters Planned';
                    statusClass = 'status-planned';
                } else if (breeder.acceptingInquiries) {
                    statusText = 'Accepting Inquiries';
                    statusClass = 'status-inquiries';
                } else {
                    statusText = 'Not Available';
                    statusClass = 'status-unavailable';
                }

                statusElement.textContent = statusText;
                statusElement.className = `availability-status ${statusClass}`;
            }
        });
    }

    // Utility functions
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    camelCase(str) {
        return str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
    }

    // Export functionality for external use
    exportResults(format = 'csv') {
        if (format === 'csv') {
            this.exportToCSV();
        } else if (format === 'json') {
            this.exportToJSON();
        }
    }

    exportToCSV() {
        const headers = ['Name', 'Kennel', 'Location', 'Email', 'Phone', 'Website', 'Accepting Inquiries'];
        const csvContent = [
            headers.join(','),
            ...this.filteredBreeders.map(breeder => {
                const card = breeder.element;
                const name = card.querySelector('.breeder-name')?.textContent || '';
                const kennel = card.querySelector('.kennel-name')?.textContent || '';
                const location = breeder.location;
                const email = card.querySelector('a[href^="mailto:"]')?.href.replace('mailto:', '') || '';
                const phone = card.querySelector('a[href^="tel:"]')?.href.replace('tel:', '') || '';
                const website = card.querySelector('a[href^="http"]')?.href || '';
                const accepting = breeder.acceptingInquiries ? 'Yes' : 'No';
                
                return [name, kennel, location, email, phone, website, accepting].join(',');
            })
        ].join('\n');

        this.downloadFile(csvContent, 'breeder-directory.csv', 'text/csv');
    }

    exportToJSON() {
        const data = this.filteredBreeders.map(breeder => ({
            name: breeder.name,
            location: breeder.location,
            regions: breeder.regions,
            categories: breeder.categories,
            specializations: breeder.specializations,
            acceptingInquiries: breeder.acceptingInquiries,
            currentLitters: breeder.currentLitters,
            plannedLitters: breeder.plannedLitters
        }));

        const jsonContent = JSON.stringify(data, null, 2);
        this.downloadFile(jsonContent, 'breeder-directory.json', 'application/json');
    }

    downloadFile(content, filename, contentType) {
        const blob = new Blob([content], { type: contentType });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }
}

// Initialize the breeder directory when DOM is loaded
let breederDirectory;
document.addEventListener('DOMContentLoaded', function() {
    breederDirectory = new BreederDirectory();
    
    // Load saved view preference
    const savedView = localStorage.getItem('breederDirectoryView');
    if (savedView) {
        breederDirectory.toggleView(savedView);
    }
});

// Export for global access
window.breederDirectory = breederDirectory;