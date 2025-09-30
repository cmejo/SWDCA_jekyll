#!/bin/bash

# Deployment Verification Script
# Verifies that the Spanish Water Dog Club website is properly deployed and functioning

set -e

# Configuration
SITE_URL="${1:-https://swdclub.org}"
TIMEOUT=10
LOG_FILE="verification.log"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1" | tee -a "$LOG_FILE"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" | tee -a "$LOG_FILE"
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1" | tee -a "$LOG_FILE"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1" | tee -a "$LOG_FILE"
}

# Check if site is accessible
check_site_accessibility() {
    log "Checking site accessibility: $SITE_URL"
    
    if curl -s --max-time $TIMEOUT -I "$SITE_URL" | grep -q "HTTP/[12].[01] 200"; then
        success "Site is accessible"
        return 0
    else
        error "Site is not accessible"
        return 1
    fi
}

# Check SSL certificate
check_ssl() {
    log "Checking SSL certificate..."
    
    if curl -s --max-time $TIMEOUT -I "$SITE_URL" | grep -q "HTTP/2 200\|HTTP/1.1 200"; then
        success "SSL certificate is working"
        return 0
    else
        warning "SSL certificate may have issues"
        return 1
    fi
}

# Check critical pages
check_critical_pages() {
    log "Checking critical pages..."
    
    local pages=(
        "/"
        "/breed/"
        "/health/"
        "/training/"
        "/membership/"
        "/events/"
        "/breeders/"
        "/resources/"
        "/contact/"
    )
    
    local failed=0
    
    for page in "${pages[@]}"; do
        local url="$SITE_URL$page"
        if curl -s --max-time $TIMEOUT "$url" | grep -q "Spanish Water Dog"; then
            success "Page accessible: $page"
        else
            error "Page not accessible or missing content: $page"
            ((failed++))
        fi
    done
    
    if [ $failed -eq 0 ]; then
        success "All critical pages are accessible"
        return 0
    else
        error "$failed critical pages failed"
        return 1
    fi
}

# Check SEO elements
check_seo() {
    log "Checking SEO elements..."
    
    local homepage_content=$(curl -s --max-time $TIMEOUT "$SITE_URL")
    
    # Check title tag
    if echo "$homepage_content" | grep -q "<title>"; then
        success "Title tag found"
    else
        error "Title tag missing"
    fi
    
    # Check meta description
    if echo "$homepage_content" | grep -q 'name="description"'; then
        success "Meta description found"
    else
        warning "Meta description missing"
    fi
    
    # Check canonical URL
    if echo "$homepage_content" | grep -q 'rel="canonical"'; then
        success "Canonical URL found"
    else
        warning "Canonical URL missing"
    fi
    
    # Check structured data
    if echo "$homepage_content" | grep -q 'application/ld+json'; then
        success "Structured data found"
    else
        warning "Structured data missing"
    fi
}

# Check sitemap and robots.txt
check_seo_files() {
    log "Checking SEO files..."
    
    # Check sitemap
    if curl -s --max-time $TIMEOUT "$SITE_URL/sitemap.xml" | grep -q "<urlset"; then
        success "Sitemap is accessible"
    else
        error "Sitemap not found or invalid"
    fi
    
    # Check robots.txt
    if curl -s --max-time $TIMEOUT "$SITE_URL/robots.txt" | grep -q "User-agent"; then
        success "Robots.txt is accessible"
    else
        warning "Robots.txt not found or invalid"
    fi
}

# Check performance
check_performance() {
    log "Checking basic performance..."
    
    local start_time=$(date +%s%N)
    curl -s --max-time $TIMEOUT "$SITE_URL" > /dev/null
    local end_time=$(date +%s%N)
    
    local duration=$(( (end_time - start_time) / 1000000 ))
    
    if [ $duration -lt 3000 ]; then
        success "Page load time: ${duration}ms (Good)"
    elif [ $duration -lt 5000 ]; then
        warning "Page load time: ${duration}ms (Acceptable)"
    else
        error "Page load time: ${duration}ms (Too slow)"
    fi
}

# Check responsive design
check_responsive() {
    log "Checking responsive design indicators..."
    
    local homepage_content=$(curl -s --max-time $TIMEOUT "$SITE_URL")
    
    # Check viewport meta tag
    if echo "$homepage_content" | grep -q 'name="viewport"'; then
        success "Viewport meta tag found"
    else
        error "Viewport meta tag missing"
    fi
    
    # Check for responsive CSS classes
    if echo "$homepage_content" | grep -q 'col-md-\|col-sm-\|col-xs-'; then
        success "Responsive CSS classes found"
    else
        warning "Responsive CSS classes not detected"
    fi
}

# Check forms
check_forms() {
    log "Checking form elements..."
    
    local contact_content=$(curl -s --max-time $TIMEOUT "$SITE_URL/contact/")
    
    if echo "$contact_content" | grep -q '<form'; then
        success "Contact form found"
        
        # Check for form validation
        if echo "$contact_content" | grep -q 'required\|validation'; then
            success "Form validation attributes found"
        else
            warning "Form validation not detected"
        fi
    else
        warning "Contact form not found"
    fi
}

# Check security headers
check_security() {
    log "Checking security headers..."
    
    local headers=$(curl -s --max-time $TIMEOUT -I "$SITE_URL")
    
    # Check for security headers
    if echo "$headers" | grep -qi "x-content-type-options"; then
        success "X-Content-Type-Options header found"
    else
        warning "X-Content-Type-Options header missing"
    fi
    
    if echo "$headers" | grep -qi "x-frame-options"; then
        success "X-Frame-Options header found"
    else
        warning "X-Frame-Options header missing"
    fi
    
    if echo "$headers" | grep -qi "x-xss-protection"; then
        success "X-XSS-Protection header found"
    else
        warning "X-XSS-Protection header missing"
    fi
}

# Generate verification report
generate_report() {
    log "Generating verification report..."
    
    local report_file="verification-report-$(date +%Y%m%d_%H%M%S).txt"
    
    cat > "$report_file" << EOF
Spanish Water Dog Club Website - Verification Report
Generated: $(date)
Site URL: $SITE_URL

Verification Results:
EOF
    
    # Add test results to report
    grep -E "\[SUCCESS\]|\[ERROR\]|\[WARNING\]" "$LOG_FILE" >> "$report_file"
    
    success "Verification report generated: $report_file"
}

# Main verification function
main() {
    log "Starting deployment verification for: $SITE_URL"
    log "=================================================="
    
    local failed_checks=0
    
    # Run all verification checks
    check_site_accessibility || ((failed_checks++))
    check_ssl || ((failed_checks++))
    check_critical_pages || ((failed_checks++))
    check_seo
    check_seo_files
    check_performance
    check_responsive
    check_forms
    check_security
    
    # Generate report
    generate_report
    
    log "=================================================="
    
    if [ $failed_checks -eq 0 ]; then
        success "All critical verification checks passed!"
        log "The website appears to be properly deployed and functioning."
    else
        error "$failed_checks critical checks failed!"
        log "Please review the issues above before considering the deployment complete."
        exit 1
    fi
}

# Handle script arguments
case "${1:-}" in
    --help|-h)
        echo "Spanish Water Dog Club Website Verification Script"
        echo ""
        echo "Usage: $0 [URL]"
        echo ""
        echo "Arguments:"
        echo "  URL        Website URL to verify (default: https://swdclub.org)"
        echo ""
        echo "Options:"
        echo "  --help, -h Show this help message"
        echo ""
        echo "Examples:"
        echo "  $0                                    # Verify production site"
        echo "  $0 https://staging.swdclub.org       # Verify staging site"
        echo "  $0 http://localhost:1313             # Verify local development"
        echo ""
        exit 0
        ;;
    http*://*)
        # URL provided as argument
        main
        ;;
    "")
        # No arguments, use default URL
        main
        ;;
    *)
        error "Invalid argument: $1. Use --help for usage information."
        exit 1
        ;;
esac