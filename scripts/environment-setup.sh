#!/bin/bash

# Environment Setup Script
# Sets up environment-specific configurations and variables

set -e

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SITE_DIR="$(dirname "$SCRIPT_DIR")"
ENV_FILE="$SITE_DIR/.env"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
    exit 1
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Load environment variables
load_env() {
    if [ -f "$ENV_FILE" ]; then
        log "Loading environment variables from $ENV_FILE"
        set -a  # automatically export all variables
        source "$ENV_FILE"
        set +a
        success "Environment variables loaded"
    else
        warning "No .env file found. Using defaults."
    fi
}

# Create environment file from template
create_env_file() {
    local env_type="${1:-development}"
    
    log "Creating .env file for $env_type environment"
    
    if [ -f "$ENV_FILE" ]; then
        warning ".env file already exists. Creating backup..."
        cp "$ENV_FILE" "$ENV_FILE.backup.$(date +%Y%m%d_%H%M%S)"
    fi
    
    # Copy template
    cp "$SITE_DIR/.env.example" "$ENV_FILE"
    
    # Update environment-specific values
    case "$env_type" in
        development)
            sed -i.bak 's/NODE_ENV=development/NODE_ENV=development/' "$ENV_FILE"
            sed -i.bak 's/HUGO_ENV=development/HUGO_ENV=development/' "$ENV_FILE"
            sed -i.bak 's|HUGO_BASEURL=http://localhost:1313|HUGO_BASEURL=http://localhost:1313|' "$ENV_FILE"
            sed -i.bak 's/ENABLE_MINIFICATION=false/ENABLE_MINIFICATION=false/' "$ENV_FILE"
            ;;
        staging)
            sed -i.bak 's/NODE_ENV=development/NODE_ENV=staging/' "$ENV_FILE"
            sed -i.bak 's/HUGO_ENV=development/HUGO_ENV=staging/' "$ENV_FILE"
            sed -i.bak 's|HUGO_BASEURL=http://localhost:1313|HUGO_BASEURL=https://staging.swdclub.org|' "$ENV_FILE"
            sed -i.bak 's/ENABLE_MINIFICATION=false/ENABLE_MINIFICATION=true/' "$ENV_FILE"
            ;;
        production)
            sed -i.bak 's/NODE_ENV=development/NODE_ENV=production/' "$ENV_FILE"
            sed -i.bak 's/HUGO_ENV=development/HUGO_ENV=production/' "$ENV_FILE"
            sed -i.bak 's|HUGO_BASEURL=http://localhost:1313|HUGO_BASEURL=https://swdclub.org|' "$ENV_FILE"
            sed -i.bak 's/ENABLE_MINIFICATION=false/ENABLE_MINIFICATION=true/' "$ENV_FILE"
            sed -i.bak 's/USE_CDN=false/USE_CDN=true/' "$ENV_FILE"
            sed -i.bak 's/ENABLE_SECURITY_HEADERS=false/ENABLE_SECURITY_HEADERS=true/' "$ENV_FILE"
            sed -i.bak 's/ENABLE_COMPRESSION=false/ENABLE_COMPRESSION=true/' "$ENV_FILE"
            ;;
    esac
    
    # Clean up backup file
    rm -f "$ENV_FILE.bak"
    
    success ".env file created for $env_type environment"
    warning "Please review and update the .env file with your actual values"
}

# Validate environment configuration
validate_env() {
    log "Validating environment configuration"
    
    local errors=0
    
    # Check required variables
    local required_vars=(
        "NODE_ENV"
        "HUGO_ENV"
        "HUGO_BASEURL"
        "SITE_TITLE"
    )
    
    for var in "${required_vars[@]}"; do
        if [ -z "${!var}" ]; then
            error "Required environment variable $var is not set"
            ((errors++))
        else
            log "✓ $var = ${!var}"
        fi
    done
    
    # Environment-specific validation
    if [ "$NODE_ENV" = "production" ]; then
        local prod_vars=(
            "GOOGLE_ANALYTICS_ID"
            "FORMSPREE_ENDPOINT"
            "DEPLOY_HOST"
            "DEPLOY_PATH"
        )
        
        for var in "${prod_vars[@]}"; do
            if [ -z "${!var}" ]; then
                warning "Production variable $var is not set"
            fi
        done
    fi
    
    if [ $errors -eq 0 ]; then
        success "Environment validation passed"
        return 0
    else
        error "$errors validation errors found"
        return 1
    fi
}

# Set up Hugo environment
setup_hugo_env() {
    log "Setting up Hugo environment variables"
    
    # Export Hugo-specific variables
    export HUGO_ENV="${HUGO_ENV:-development}"
    export HUGO_BASEURL="${HUGO_BASEURL:-http://localhost:1313}"
    
    # Environment-specific Hugo settings
    case "$HUGO_ENV" in
        development)
            export HUGO_BUILDDRAFTS=true
            export HUGO_BUILDFUTURE=true
            export HUGO_BUILDEXPIRED=true
            ;;
        staging)
            export HUGO_BUILDDRAFTS=false
            export HUGO_BUILDFUTURE=true
            export HUGO_BUILDEXPIRED=false
            ;;
        production)
            export HUGO_BUILDDRAFTS=false
            export HUGO_BUILDFUTURE=false
            export HUGO_BUILDEXPIRED=false
            ;;
    esac
    
    success "Hugo environment configured for $HUGO_ENV"
}

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites"
    
    # Check Hugo
    if ! command -v hugo &> /dev/null; then
        error "Hugo is not installed. Please install Hugo first."
    fi
    
    local hugo_version=$(hugo version | grep -oE 'v[0-9]+\.[0-9]+\.[0-9]+')
    log "Hugo version: $hugo_version"
    
    # Check Node.js (optional)
    if command -v node &> /dev/null; then
        local node_version=$(node --version)
        log "Node.js version: $node_version"
    else
        warning "Node.js not found. Some features may not be available."
    fi
    
    # Check Git
    if command -v git &> /dev/null; then
        local git_version=$(git --version | cut -d' ' -f3)
        log "Git version: $git_version"
    else
        warning "Git not found. Version control features will not be available."
    fi
    
    success "Prerequisites check completed"
}

# Create directory structure
create_directories() {
    log "Creating directory structure"
    
    local directories=(
        "$SITE_DIR/backups"
        "$SITE_DIR/logs"
        "$SITE_DIR/tmp"
        "$SITE_DIR/static/img/uploads"
        "$SITE_DIR/static/documents"
    )
    
    for dir in "${directories[@]}"; do
        if [ ! -d "$dir" ]; then
            mkdir -p "$dir"
            log "Created directory: $dir"
        fi
    done
    
    success "Directory structure created"
}

# Set file permissions
set_permissions() {
    log "Setting file permissions"
    
    # Make scripts executable
    find "$SITE_DIR/scripts" -name "*.sh" -exec chmod +x {} \;
    
    # Set proper permissions for content
    find "$SITE_DIR/content" -type f -exec chmod 644 {} \;
    find "$SITE_DIR/content" -type d -exec chmod 755 {} \;
    
    # Set permissions for static files
    find "$SITE_DIR/static" -type f -exec chmod 644 {} \;
    find "$SITE_DIR/static" -type d -exec chmod 755 {} \;
    
    success "File permissions set"
}

# Generate configuration summary
generate_summary() {
    log "Generating configuration summary"
    
    local summary_file="$SITE_DIR/environment-summary.txt"
    
    cat > "$summary_file" << EOF
Spanish Water Dog Club Website - Environment Summary
Generated: $(date)

Environment Configuration:
- NODE_ENV: ${NODE_ENV:-not set}
- HUGO_ENV: ${HUGO_ENV:-not set}
- Base URL: ${HUGO_BASEURL:-not set}
- Site Title: ${SITE_TITLE:-not set}

Build Configuration:
- Minification: ${ENABLE_MINIFICATION:-false}
- Compression: ${ENABLE_COMPRESSION:-false}
- CDN: ${USE_CDN:-false}
- Security Headers: ${ENABLE_SECURITY_HEADERS:-false}

Deployment Configuration:
- Target: ${DEPLOY_TARGET:-not set}
- Host: ${DEPLOY_HOST:-not set}
- Path: ${DEPLOY_PATH:-not set}

Tools Versions:
- Hugo: $(hugo version 2>/dev/null || echo "not installed")
- Node.js: $(node --version 2>/dev/null || echo "not installed")
- Git: $(git --version 2>/dev/null | cut -d' ' -f3 || echo "not installed")

Directory Structure:
$(find "$SITE_DIR" -maxdepth 2 -type d | sort)

EOF
    
    success "Configuration summary generated: $summary_file"
}

# Main setup function
main() {
    local env_type="${1:-development}"
    
    log "Starting environment setup for: $env_type"
    log "Site directory: $SITE_DIR"
    
    # Run setup steps
    check_prerequisites
    create_directories
    
    # Create .env file if it doesn't exist
    if [ ! -f "$ENV_FILE" ]; then
        create_env_file "$env_type"
    fi
    
    load_env
    validate_env
    setup_hugo_env
    set_permissions
    generate_summary
    
    success "Environment setup completed for $env_type"
    
    # Display next steps
    echo ""
    echo -e "${GREEN}Next Steps:${NC}"
    echo "1. Review and update .env file with your actual values"
    echo "2. Test the configuration: hugo server -D"
    echo "3. Build the site: node scripts/build-config.js build $env_type"
    echo "4. Deploy: ./scripts/deploy.sh"
    echo ""
}

# Handle script arguments
case "${1:-}" in
    --help|-h)
        echo "Environment Setup Script"
        echo ""
        echo "Usage: $0 [environment] [options]"
        echo ""
        echo "Environments:"
        echo "  development  Set up for local development (default)"
        echo "  staging      Set up for staging environment"
        echo "  production   Set up for production environment"
        echo ""
        echo "Options:"
        echo "  --help, -h   Show this help message"
        echo "  --validate   Validate current environment only"
        echo "  --summary    Generate configuration summary only"
        echo ""
        exit 0
        ;;
    --validate)
        load_env
        validate_env
        exit $?
        ;;
    --summary)
        load_env
        generate_summary
        exit 0
        ;;
    development|staging|production)
        main "$1"
        ;;
    "")
        main "development"
        ;;
    *)
        error "Unknown option: $1. Use --help for usage information."
        ;;
esac