#!/bin/bash

# Environment Setup Script for Spanish Water Dog Club Website
# This script sets up the development environment and configures deployment settings

set -e  # Exit on any error

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SITE_DIR="$(dirname "$SCRIPT_DIR")"
ENV_FILE="$SITE_DIR/.env"
HUGO_MIN_VERSION="0.120.0"
NODE_MIN_VERSION="18.0.0"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
    exit 1
}

# Version comparison function
version_compare() {
    if [[ $1 == $2 ]]; then
        return 0
    fi
    local IFS=.
    local i ver1=($1) ver2=($2)
    for ((i=${#ver1[@]}; i<${#ver2[@]}; i++)); do
        ver1[i]=0
    done
    for ((i=0; i<${#ver1[@]}; i++)); do
        if [[ -z ${ver2[i]} ]]; then
            ver2[i]=0
        fi
        if ((10#${ver1[i]} > 10#${ver2[i]})); then
            return 1
        fi
        if ((10#${ver1[i]} < 10#${ver2[i]})); then
            return 2
        fi
    done
    return 0
}

# Check system requirements
check_system() {
    log "Checking system requirements..."
    
    # Check operating system
    OS="$(uname -s)"
    case "${OS}" in
        Linux*)     MACHINE=Linux;;
        Darwin*)    MACHINE=Mac;;
        CYGWIN*)    MACHINE=Cygwin;;
        MINGW*)     MACHINE=MinGw;;
        *)          MACHINE="UNKNOWN:${OS}"
    esac
    log "Operating System: $MACHINE"
    
    # Check if running on supported OS
    if [[ "$MACHINE" != "Linux" && "$MACHINE" != "Mac" ]]; then
        warning "This script is optimized for Linux and macOS. Some features may not work on $MACHINE."
    fi
    
    success "System check completed"
}

# Check and install Hugo
check_hugo() {
    log "Checking Hugo installation..."
    
    if command -v hugo &> /dev/null; then
        HUGO_VERSION=$(hugo version | grep -oE 'v[0-9]+\.[0-9]+\.[0-9]+' | sed 's/v//')
        log "Found Hugo version: $HUGO_VERSION"
        
        version_compare $HUGO_VERSION $HUGO_MIN_VERSION
        case $? in
            0) success "Hugo version is current" ;;
            1) success "Hugo version is newer than required" ;;
            2) warning "Hugo version $HUGO_VERSION is older than required $HUGO_MIN_VERSION" ;;
        esac
    else
        error "Hugo is not installed. Please install Hugo extended version $HUGO_MIN_VERSION or later."
    fi
}

# Check and install Node.js
check_node() {
    log "Checking Node.js installation..."
    
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version | sed 's/v//')
        log "Found Node.js version: $NODE_VERSION"
        
        version_compare $NODE_VERSION $NODE_MIN_VERSION
        case $? in
            0) success "Node.js version is current" ;;
            1) success "Node.js version is newer than required" ;;
            2) warning "Node.js version $NODE_VERSION is older than required $NODE_MIN_VERSION" ;;
        esac
    else
        warning "Node.js is not installed. Some build scripts may not work."
    fi
}

# Check Git installation
check_git() {
    log "Checking Git installation..."
    
    if command -v git &> /dev/null; then
        GIT_VERSION=$(git --version | grep -oE '[0-9]+\.[0-9]+\.[0-9]+')
        log "Found Git version: $GIT_VERSION"
        success "Git is installed"
    else
        warning "Git is not installed. Version control features will not be available."
    fi
}

# Setup environment file
setup_env_file() {
    log "Setting up environment configuration..."
    
    if [[ -f "$ENV_FILE" ]]; then
        warning "Environment file already exists. Backing up..."
        cp "$ENV_FILE" "$ENV_FILE.backup.$(date +%Y%m%d_%H%M%S)"
    fi
    
    cat > "$ENV_FILE" << EOF
# Spanish Water Dog Club Website Environment Configuration
# Generated on $(date)

# Environment (development, staging, production)
HUGO_ENV=development
NODE_ENV=development

# Site Configuration
HUGO_BASEURL=http://localhost:1313
HUGO_TITLE="Spanish Water Dog Club of America"

# Build Settings
HUGO_BUILDDRAFTS=true
HUGO_BUILDEXPIRED=true
HUGO_BUILDFUTURE=true

# Development Settings
HUGO_WATCH=true
HUGO_LIVERELOAD=true
HUGO_NAVIGATETOCHANGED=true

# Analytics (leave empty for development)
GOOGLE_ANALYTICS_ID=
GOOGLE_TAG_MANAGER_ID=
FACEBOOK_PIXEL_ID=

# Contact Form (configure for production)
FORMSPREE_ACTION=
CONTACT_EMAIL=info@swdclub.org

# Social Media
FACEBOOK_URL=https://facebook.com/swdclub
INSTAGRAM_URL=https://instagram.com/swdclub
TWITTER_URL=https://twitter.com/swdclub
YOUTUBE_URL=https://youtube.com/@swdclub

# Development Server Settings
HUGO_PORT=1313
HUGO_BIND=127.0.0.1

# Build Optimization
HUGO_MINIFY=false
HUGO_GC=false
HUGO_CLEANDESTINATINDIR=true

# Deployment Settings
DEPLOY_TARGET=
DEPLOY_USER=
DEPLOY_HOST=
DEPLOY_PATH=

# Backup Settings
BACKUP_ENABLED=true
BACKUP_PATH=./backups
BACKUP_RETENTION_DAYS=30
EOF
    
    success "Environment file created: $ENV_FILE"
}

# Create directory structure
setup_directories() {
    log "Setting up directory structure..."
    
    # Create required directories
    DIRECTORIES=(
        "backups"
        "logs"
        "static/img/uploads"
        "static/documents"
        "content/drafts"
        "resources/_gen"
    )
    
    for dir in "${DIRECTORIES[@]}"; do
        if [[ ! -d "$SITE_DIR/$dir" ]]; then
            mkdir -p "$SITE_DIR/$dir"
            log "Created directory: $dir"
        fi
    done
    
    # Set proper permissions
    chmod 755 "$SITE_DIR/backups"
    chmod 755 "$SITE_DIR/logs"
    chmod 755 "$SITE_DIR/static/img/uploads"
    
    success "Directory structure setup completed"
}

# Setup Git hooks (if Git is available)
setup_git_hooks() {
    if command -v git &> /dev/null && [[ -d "$SITE_DIR/.git" ]]; then
        log "Setting up Git hooks..."
        
        HOOKS_DIR="$SITE_DIR/.git/hooks"
        
        # Pre-commit hook
        cat > "$HOOKS_DIR/pre-commit" << 'EOF'
#!/bin/bash
# Pre-commit hook for Spanish Water Dog Club website

echo "Running pre-commit checks..."

# Check for Hugo build errors
if command -v hugo &> /dev/null; then
    if ! hugo --quiet --buildDrafts --buildFuture; then
        echo "Hugo build failed. Commit aborted."
        exit 1
    fi
fi

# Check for large files
find . -size +5M -not -path "./.git/*" -not -path "./public/*" -not -path "./resources/*" | while read file; do
    echo "Warning: Large file detected: $file"
done

echo "Pre-commit checks passed."
EOF
        
        chmod +x "$HOOKS_DIR/pre-commit"
        
        # Pre-push hook
        cat > "$HOOKS_DIR/pre-push" << 'EOF'
#!/bin/bash
# Pre-push hook for Spanish Water Dog Club website

echo "Running pre-push checks..."

# Run tests if available
if [[ -f "scripts/run-all-tests.js" ]] && command -v node &> /dev/null; then
    if ! node scripts/run-all-tests.js; then
        echo "Tests failed. Push aborted."
        exit 1
    fi
fi

echo "Pre-push checks passed."
EOF
        
        chmod +x "$HOOKS_DIR/pre-push"
        
        success "Git hooks setup completed"
    else
        log "Skipping Git hooks setup (Git not available or not a Git repository)"
    fi
}

# Create development scripts
create_dev_scripts() {
    log "Creating development scripts..."
    
    # Development server script
    cat > "$SITE_DIR/dev-server.sh" << 'EOF'
#!/bin/bash
# Development server script

# Load environment variables
if [[ -f .env ]]; then
    source .env
fi

# Start Hugo development server
hugo server \
    --buildDrafts \
    --buildFuture \
    --watch \
    --navigateToChanged \
    --port ${HUGO_PORT:-1313} \
    --bind ${HUGO_BIND:-127.0.0.1}
EOF
    
    chmod +x "$SITE_DIR/dev-server.sh"
    
    # Quick build script
    cat > "$SITE_DIR/quick-build.sh" << 'EOF'
#!/bin/bash
# Quick build script for testing

# Load environment variables
if [[ -f .env ]]; then
    source .env
fi

echo "Building site for testing..."
hugo --buildDrafts --buildFuture --cleanDestinationDir

if [[ $? -eq 0 ]]; then
    echo "Build completed successfully!"
    echo "Files generated in: public/"
    echo "Total files: $(find public -type f | wc -l)"
    echo "Total size: $(du -sh public | cut -f1)"
else
    echo "Build failed!"
    exit 1
fi
EOF
    
    chmod +x "$SITE_DIR/quick-build.sh"
    
    success "Development scripts created"
}

# Setup IDE configuration
setup_ide_config() {
    log "Setting up IDE configuration..."
    
    # VS Code settings
    if [[ ! -d "$SITE_DIR/.vscode" ]]; then
        mkdir -p "$SITE_DIR/.vscode"
        
        cat > "$SITE_DIR/.vscode/settings.json" << 'EOF'
{
    "files.associations": {
        "*.md": "markdown",
        "*.yaml": "yaml",
        "*.yml": "yaml"
    },
    "markdown.preview.breaks": true,
    "markdown.preview.linkify": true,
    "yaml.schemas": {
        "https://json.schemastore.org/hugo.json": "config.yaml"
    },
    "files.exclude": {
        "public/": true,
        "resources/_gen/": true,
        ".hugo_build.lock": true
    },
    "search.exclude": {
        "public/": true,
        "resources/_gen/": true,
        "node_modules/": true
    }
}
EOF
        
        cat > "$SITE_DIR/.vscode/extensions.json" << 'EOF'
{
    "recommendations": [
        "budparr.language-hugo-vscode",
        "davidanson.vscode-markdownlint",
        "redhat.vscode-yaml",
        "ms-vscode.vscode-json"
    ]
}
EOF
        
        success "VS Code configuration created"
    fi
    
    # EditorConfig
    if [[ ! -f "$SITE_DIR/.editorconfig" ]]; then
        cat > "$SITE_DIR/.editorconfig" << 'EOF'
root = true

[*]
charset = utf-8
end_of_line = lf
insert_final_newline = true
trim_trailing_whitespace = true
indent_style = space
indent_size = 2

[*.md]
trim_trailing_whitespace = false

[*.{js,json}]
indent_size = 2

[*.{yaml,yml}]
indent_size = 2

[*.html]
indent_size = 2

[*.css]
indent_size = 2
EOF
        
        success "EditorConfig created"
    fi
}

# Validate setup
validate_setup() {
    log "Validating setup..."
    
    # Check if Hugo can build the site
    cd "$SITE_DIR"
    if hugo --quiet --buildDrafts --buildFuture; then
        success "Hugo build test passed"
    else
        error "Hugo build test failed"
    fi
    
    # Check if required files exist
    REQUIRED_FILES=(
        "config.yaml"
        "content/_index.md"
        "static/robots.txt"
    )
    
    for file in "${REQUIRED_FILES[@]}"; do
        if [[ -f "$SITE_DIR/$file" ]]; then
            log "Required file found: $file"
        else
            warning "Required file missing: $file"
        fi
    done
    
    success "Setup validation completed"
}

# Display next steps
show_next_steps() {
    echo ""
    echo -e "${GREEN}Setup completed successfully!${NC}"
    echo ""
    echo "Next steps:"
    echo "1. Review and customize the environment file: .env"
    echo "2. Start the development server: ./dev-server.sh"
    echo "3. Open your browser to: http://localhost:1313"
    echo "4. Begin editing content in the content/ directory"
    echo ""
    echo "Useful commands:"
    echo "  ./dev-server.sh          - Start development server"
    echo "  ./quick-build.sh         - Quick build for testing"
    echo "  ./scripts/deploy.sh      - Full deployment build"
    echo "  hugo new content/page.md - Create new content page"
    echo ""
    echo "Documentation:"
    echo "  CONTENT-MANAGEMENT.md    - Content editing guide"
    echo "  DEPLOYMENT-PROCEDURES.md - Deployment procedures"
    echo "  README.md               - General information"
    echo ""
}

# Main setup function
main() {
    echo -e "${BLUE}Spanish Water Dog Club Website - Environment Setup${NC}"
    echo "=================================================="
    echo ""
    
    check_system
    check_hugo
    check_node
    check_git
    setup_env_file
    setup_directories
    setup_git_hooks
    create_dev_scripts
    setup_ide_config
    validate_setup
    show_next_steps
}

# Handle script arguments
case "${1:-}" in
    --help|-h)
        echo "Spanish Water Dog Club Website - Environment Setup Script"
        echo ""
        echo "Usage: $0 [options]"
        echo ""
        echo "Options:"
        echo "  --help, -h     Show this help message"
        echo "  --check-only   Only check requirements, don't setup"
        echo "  --minimal      Minimal setup (skip optional components)"
        echo ""
        exit 0
        ;;
    --check-only)
        echo "Checking requirements only..."
        check_system
        check_hugo
        check_node
        check_git
        exit 0
        ;;
    --minimal)
        echo "Running minimal setup..."
        check_system
        check_hugo
        setup_env_file
        setup_directories
        validate_setup
        show_next_steps
        exit 0
        ;;
    "")
        # No arguments, run full setup
        main
        ;;
    *)
        error "Unknown option: $1. Use --help for usage information."
        ;;
esac