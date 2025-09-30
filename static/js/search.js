/**
 * Enhanced Search Functionality for Spanish Water Dog Club Website
 * Provides client-side search with highlighting and filtering
 */

(function() {
    'use strict';
    
    var SWDSearch = {
        searchData: [],
        searchIndex: null,
        initialized: false,
        
        // Initialize search functionality
        init: function() {
            if (this.initialized) return;
            
            this.loadSearchIndex();
            this.bindEvents();
            this.initialized = true;
        },
        
        // Load search index from JSON
        loadSearchIndex: function() {
            var self = this;
            
            fetch('/index.json')
                .then(function(response) {
                    if (!response.ok) {
                        throw new Error('Failed to load search index');
                    }
                    return response.json();
                })
                .then(function(data) {
                    self.searchData = data;
                    self.buildSearchIndex();
                    console.log('Search index loaded:', data.length, 'items');
                })
                .catch(function(error) {
                    console.error('Error loading search index:', error);
                });
        },
        
        // Build search index for better performance
        buildSearchIndex: function() {
            var self = this;
            this.searchIndex = this.searchData.map(function(item) {
                return {
                    id: item.permalink,
                    title: item.title.toLowerCase(),
                    content: (item.content || '').toLowerCase(),
                    tags: (item.tags || []).join(' ').toLowerCase(),
                    categories: (item.categories || []).join(' ').toLowerCase(),
                    section: (item.section || '').toLowerCase(),
                    searchText: (item.title + ' ' + (item.content || '') + ' ' + 
                               (item.tags || []).join(' ') + ' ' + 
                               (item.categories || []).join(' ')).toLowerCase(),
                    original: item
                };
            });
        },
        
        // Bind search events
        bindEvents: function() {
            var self = this;
            
            // Handle search forms
            document.addEventListener('submit', function(e) {
                if (e.target.matches('.search-form, form[role="search"]')) {
                    var input = e.target.querySelector('input[name="q"]');
                    if (input && input.value.trim()) {
                        // If we're not on the search page, redirect there
                        if (window.location.pathname !== '/search/') {
                            e.preventDefault();
                            window.location.href = '/search/?q=' + encodeURIComponent(input.value.trim());
                        }
                    }
                }
            });
            
            // Handle search input in real-time (for autocomplete)
            document.addEventListener('input', function(e) {
                if (e.target.matches('input[name="q"]') && e.target.dataset.autocomplete !== 'false') {
                    var query = e.target.value.trim();
                    if (query.length >= 2) {
                        self.showSuggestions(e.target, query);
                    } else {
                        self.hideSuggestions(e.target);
                    }
                }
            });
            
            // Hide suggestions when clicking outside
            document.addEventListener('click', function(e) {
                if (!e.target.closest('.search-suggestions-container')) {
                    self.hideAllSuggestions();
                }
            });
        },
        
        // Perform search
        search: function(query, options) {
            options = options || {};
            var maxResults = options.maxResults || 20;
            var section = options.section || null;
            
            if (!query || !this.searchIndex) {
                return [];
            }
            
            query = query.toLowerCase().trim();
            var terms = query.split(/\s+/);
            var results = [];
            
            this.searchIndex.forEach(function(item) {
                var score = 0;
                var titleMatches = 0;
                var contentMatches = 0;
                
                // Check if all terms are present
                var allTermsFound = terms.every(function(term) {
                    return item.searchText.includes(term);
                });
                
                if (!allTermsFound) return;
                
                // Filter by section if specified
                if (section && item.section !== section) return;
                
                // Calculate relevance score
                terms.forEach(function(term) {
                    // Title matches are more important
                    if (item.title.includes(term)) {
                        titleMatches++;
                        score += item.title === term ? 100 : 50; // Exact match vs partial
                    }
                    
                    // Content matches
                    if (item.content.includes(term)) {
                        contentMatches++;
                        score += 10;
                    }
                    
                    // Tag/category matches
                    if (item.tags.includes(term) || item.categories.includes(term)) {
                        score += 25;
                    }
                });
                
                // Boost score for exact phrase matches
                if (item.searchText.includes(query)) {
                    score += 75;
                }
                
                // Boost score for title-only matches
                if (titleMatches === terms.length) {
                    score += 50;
                }
                
                results.push({
                    item: item.original,
                    score: score,
                    titleMatches: titleMatches,
                    contentMatches: contentMatches
                });
            });
            
            // Sort by relevance score
            results.sort(function(a, b) {
                return b.score - a.score;
            });
            
            return results.slice(0, maxResults);
        },
        
        // Show search suggestions
        showSuggestions: function(input, query) {
            var results = this.search(query, { maxResults: 5 });
            
            if (results.length === 0) {
                this.hideSuggestions(input);
                return;
            }
            
            var container = this.getSuggestionsContainer(input);
            var html = '';
            
            results.forEach(function(result) {
                var item = result.item;
                html += '<div class="search-suggestion" data-url="' + item.permalink + '">';
                html += '<div class="suggestion-title">' + SWDSearch.highlightText(item.title, query) + '</div>';
                html += '<div class="suggestion-section">' + (item.section || 'Page') + '</div>';
                html += '</div>';
            });
            
            container.innerHTML = html;
            container.style.display = 'block';
            
            // Bind click events
            container.addEventListener('click', function(e) {
                var suggestion = e.target.closest('.search-suggestion');
                if (suggestion) {
                    window.location.href = suggestion.dataset.url;
                }
            });
        },
        
        // Hide suggestions for specific input
        hideSuggestions: function(input) {
            var container = this.getSuggestionsContainer(input);
            container.style.display = 'none';
        },
        
        // Hide all suggestions
        hideAllSuggestions: function() {
            var containers = document.querySelectorAll('.search-suggestions-container');
            containers.forEach(function(container) {
                container.style.display = 'none';
            });
        },
        
        // Get or create suggestions container
        getSuggestionsContainer: function(input) {
            var containerId = 'search-suggestions-' + Math.random().toString(36).substr(2, 9);
            var container = input.parentNode.querySelector('.search-suggestions-container');
            
            if (!container) {
                container = document.createElement('div');
                container.className = 'search-suggestions-container';
                container.id = containerId;
                input.parentNode.appendChild(container);
                
                // Add CSS if not already added
                if (!document.getElementById('search-suggestions-css')) {
                    var style = document.createElement('style');
                    style.id = 'search-suggestions-css';
                    style.textContent = `
                        .search-suggestions-container {
                            position: absolute;
                            top: 100%;
                            left: 0;
                            right: 0;
                            background: white;
                            border: 1px solid #ddd;
                            border-top: none;
                            border-radius: 0 0 4px 4px;
                            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                            z-index: 1000;
                            max-height: 300px;
                            overflow-y: auto;
                        }
                        
                        .search-suggestion {
                            padding: 10px 15px;
                            cursor: pointer;
                            border-bottom: 1px solid #f0f0f0;
                        }
                        
                        .search-suggestion:hover {
                            background: #f8f9fa;
                        }
                        
                        .search-suggestion:last-child {
                            border-bottom: none;
                        }
                        
                        .suggestion-title {
                            font-weight: 500;
                            color: #007cba;
                            margin-bottom: 2px;
                        }
                        
                        .suggestion-section {
                            font-size: 12px;
                            color: #666;
                            text-transform: capitalize;
                        }
                        
                        .search-highlight {
                            background-color: #fff3cd;
                            padding: 1px 2px;
                            border-radius: 2px;
                        }
                    `;
                    document.head.appendChild(style);
                }
            }
            
            return container;
        },
        
        // Highlight search terms in text
        highlightText: function(text, query) {
            if (!query) return text;
            
            var terms = query.toLowerCase().split(/\s+/);
            var result = text;
            
            terms.forEach(function(term) {
                if (term.length < 2) return;
                var regex = new RegExp('(' + SWDSearch.escapeRegex(term) + ')', 'gi');
                result = result.replace(regex, '<span class="search-highlight">$1</span>');
            });
            
            return result;
        },
        
        // Escape regex special characters
        escapeRegex: function(string) {
            return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        },
        
        // Get popular search terms (for suggestions)
        getPopularTerms: function() {
            return [
                'breed standard',
                'health testing',
                'training',
                'puppies',
                'breeders',
                'events',
                'membership',
                'water work',
                'grooming',
                'genetics'
            ];
        }
    };
    
    // Auto-initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            SWDSearch.init();
        });
    } else {
        SWDSearch.init();
    }
    
    // Expose to global scope
    window.SWDSearch = SWDSearch;
    
})();