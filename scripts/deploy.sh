#!/bin/bash

# Spanish Water Dog Club Website Deployment Script
# This script builds and prepares the site for deployment

set -e  # Exit on any error

# Configuration
SITE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BUILD_DIR="$SITE_DIR/public"
BACKUP_DIR="$SITE_DIR/backups"
LOG_FILE="$SITE_DIR/deploy.log"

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
    exit 1
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1" | tee -a "$LOG_FILE"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1" | tee -a "$LOG_FILE"
}

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites..."
    
    # Check if Hugo is installed
    if ! command -v hugo &> /dev/null; then
        error "Hugo is not installed. Please install Hugo first."
    fi
    
    # Check Hugo version
    HUGO_VERSION=$(hugo version | grep -oE 'v[0-9]+\.[0-9]+\.[0-9]+')
    log "Hugo version: $HUGO_VERSION"
    
    # Check if Node.js is installed (for testing)
    if ! command -v node &> /dev/null; then
        warning "Node.js is not installed. Testing scripts will not be available."
    fi
    
    success "Prerequisites check completed"
}

# Create backup of current deployment
create_backup() {
    if [ -d "$BUILD_DIR" ]; then
        log "Creating backup of current build..."
        mkdir -p "$BACKUP_DIR"
        BACKUP_NAME="backup_$(date +'%Y%m%d_%H%M%S')"
        cp -r "$BUILD_DIR" "$BACKUP_DIR/$BACKUP_NAME"
        success "Backup created: $BACKUP_DIR/$BACKUP_NAME"
    fi
}

# Clean build directory
clean_build() {
    log "Cleaning build directory..."
    if [ -d "$BUILD_DIR" ]; then
        rm -rf "$BUILD_DIR"
    fi
    success "Build directory cleaned"
}

# Run pre-deployment tests
run_tests() {
    log "Running pre-deployment tests..."
    
    if command -v node &> /dev/null; then
        # Run integration tests
        if [ -f "$SITE_DIR/scripts/run-all-tests.js" ]; then
            log "Running integration tests..."
            cd "$SITE_DIR"
            if node scripts/run-all-tests.js; then
                success "Integration tests passed"
            else
                warning "Some integration tests failed, but continuing deployment"
            fi
        fi
        
        # Run content validation
        if [ -f "$SITE_DIR/scripts/validate-content.js" ]; then
            log "Running content validation..."
            if node scripts/validate-content.js; then
                success "Content validation passed"
            else
                warning "Content validation issues found, but continuing deployment"
            fi
        fi
    else
        warning "Skipping tests - Node.js not available"
    fi
}

# Build the site
build_site() {
    log "Building Hugo site..."
    cd "$SITE_DIR"
    
    # Set environment variables for production
    export HUGO_ENV=production
    export NODE_ENV=production
    
    # Build with minification and optimization
    if hugo --minify --gc --cleanDestinationDir; then
        success "Site built successfully"
    else
        error "Hugo build failed"
    fi
    
    # Verify build output
    if [ ! -d "$BUILD_DIR" ] || [ ! -f "$BUILD_DIR/index.html" ]; then
        error "Build verification failed - missing expected files"
    fi
    
    # Display build statistics
    BUILD_SIZE=$(du -sh "$BUILD_DIR" | cut -f1)
    FILE_COUNT=$(find "$BUILD_DIR" -type f | wc -l)
    log "Build completed: $FILE_COUNT files, $BUILD_SIZE total size"
}

# Optimize build output
optimize_build() {
    log "Optimizing build output..."
    
    cd "$BUILD_DIR"
    
    # Compress HTML files (if gzip available)
    if command -v gzip &> /dev/null; then
        log "Creating gzip compressed versions..."
        find . -name "*.html" -exec gzip -k -9 {} \;
        find . -name "*.css" -exec gzip -k -9 {} \;
        find . -name "*.js" -exec gzip -k -9 {} \;
        find . -name "*.xml" -exec gzip -k -9 {} \;
        find . -name "*.json" -exec gzip -k -9 {} \;
    fi
    
    # Set proper file permissions
    find . -type f -exec chmod 644 {} \;
    find . -type d -exec chmod 755 {} \;
    
    success "Build optimization completed"
}

# Validate deployment
validate_deployment() {
    log "Validating deployment..."
    
    # Check critical files exist
    CRITICAL_FILES=(
        "index.html"
        "sitemap.xml"
        "robots.txt"
        "manifest.json"
        "css/style.default.css"
        "js/front.js"
    )
    
    for file in "${CRITICAL_FILES[@]}"; do
        if [ ! -f "$BUILD_DIR/$file" ]; then
            error "Critical file missing: $file"
        fi
    done
    
    # Check HTML validity (basic)
    if command -v grep &> /dev/null; then
        if grep -q "<!doctype html>" "$BUILD_DIR/index.html"; then
            log "HTML doctype check passed"
        else
            warning "HTML doctype not found in index.html"
        fi
    fi
    
    success "Deployment validation completed"
}

# Generate deployment report
generate_report() {
    log "Generating deployment report..."
    
    REPORT_FILE="$SITE_DIR/deployment-report.txt"
    
    cat > "$REPORT_FILE" << EOF
Spanish Water Dog Club Website - Deployment Report
Generated: $(date)
Hugo Version: $(hugo version)
Build Directory: $BUILD_DIR
Total Files: $(find "$BUILD_DIR" -type f | wc -l)
Total Size: $(du -sh "$BUILD_DIR" | cut -f1)

Critical Files Status:
EOF
    
    # Check critical files
    CRITICAL_FILES=(
        "index.html"
        "sitemap.xml"
        "robots.txt"
        "manifest.json"
    )
    
    for file in "${CRITICAL_FILES[@]}"; do
        if [ -f "$BUILD_DIR/$file" ]; then
            echo "✓ $file - OK" >> "$REPORT_FILE"
        else
            echo "✗ $file - MISSING" >> "$REPORT_FILE"
        fi
    done
    
    cat >> "$REPORT_FILE" << EOF

Content Sections:
EOF
    
    # List content sections
    for section in breed health training membership events breeders resources contact; do
        if [ -d "$BUILD_DIR/$section" ]; then
            PAGE_COUNT=$(find "$BUILD_DIR/$section" -name "*.html" | wc -l)
            echo "✓ $section - $PAGE_COUNT pages" >> "$REPORT_FILE"
        else
            echo "✗ $section - MISSING" >> "$REPORT_FILE"
        fi
    done
    
    success "Deployment report generated: $REPORT_FILE"
}

# Main deployment function
main() {
    log "Starting deployment process..."
    log "Site directory: $SITE_DIR"
    
    # Run deployment steps
    check_prerequisites
    create_backup
    clean_build
    run_tests
    build_site
    optimize_build
    validate_deployment
    generate_report
    
    success "Deployment completed successfully!"
    log "Build output available in: $BUILD_DIR"
    log "Deployment log: $LOG_FILE"
    
    # Display next steps
    echo ""
    echo -e "${GREEN}Next Steps:${NC}"
    echo "1. Review the deployment report: $SITE_DIR/deployment-report.txt"
    echo "2. Test the built site locally: hugo server --source $BUILD_DIR"
    echo "3. Upload the contents of $BUILD_DIR to your web server"
    echo "4. Update DNS settings if necessary"
    echo "5. Test the live site thoroughly"
    echo ""
}

# Handle script arguments
case "${1:-}" in
    --help|-h)
        echo "Spanish Water Dog Club Website Deployment Script"
        echo ""
        echo "Usage: $0 [options]"
        echo ""
        echo "Options:"
        echo "  --help, -h     Show this help message"
        echo "  --test-only    Run tests only, don't build"
        echo "  --build-only   Build only, skip tests"
        echo "  --clean        Clean build directory and exit"
        echo ""
        exit 0
        ;;
    --test-only)
        log "Running tests only..."
        check_prerequisites
        run_tests
        exit 0
        ;;
    --build-only)
        log "Building only..."
        check_prerequisites
        clean_build
        build_site
        optimize_build
        validate_deployment
        exit 0
        ;;
    --clean)
        log "Cleaning build directory..."
        clean_build
        exit 0
        ;;
    "")
        # No arguments, run full deployment
        main
        ;;
    *)
        error "Unknown option: $1. Use --help for usage information."
        ;;
esac