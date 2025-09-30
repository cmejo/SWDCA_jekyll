#!/bin/bash

# Deployment Manager Script
# Manages multi-environment deployments with rollback capabilities

set -e

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SITE_DIR="$(dirname "$SCRIPT_DIR")"
ENV_FILE="$SITE_DIR/.env"
LOG_DIR="$SITE_DIR/logs"
BACKUP_DIR="$SITE_DIR/backups"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    local message="$1"
    local timestamp=$(date +'%Y-%m-%d %H:%M:%S')
    echo -e "${BLUE}[$timestamp]${NC} $message" | tee -a "$LOG_DIR/deployment.log"
}

error() {
    local message="$1"
    local timestamp=$(date +'%Y-%m-%d %H:%M:%S')
    echo -e "${RED}[ERROR $timestamp]${NC} $message" | tee -a "$LOG_DIR/deployment.log"
}

success() {
    local message="$1"
    local timestamp=$(date +'%Y-%m-%d %H:%M:%S')
    echo -e "${GREEN}[SUCCESS $timestamp]${NC} $message" | tee -a "$LOG_DIR/deployment.log"
}

warning() {
    local message="$1"
    local timestamp=$(date +'%Y-%m-%d %H:%M:%S')
    echo -e "${YELLOW}[WARNING $timestamp]${NC} $message" | tee -a "$LOG_DIR/deployment.log"
}

# Load environment variables
load_env() {
    if [ -f "$ENV_FILE" ]; then
        set -a
        source "$ENV_FILE"
        set +a
        log "Environment variables loaded"
    else
        error "No .env file found. Run environment-setup.sh first."
        exit 1
    fi
}

# Initialize deployment environment
init_deployment() {
    log "Initializing deployment environment"
    
    # Create necessary directories
    mkdir -p "$LOG_DIR" "$BACKUP_DIR"
    
    # Load environment
    load_env
    
    # Validate environment
    if ! "$SCRIPT_DIR/environment-setup.sh" --validate; then
        error "Environment validation failed"
        exit 1
    fi
    
    success "Deployment environment initialized"
}

# Create deployment backup
create_backup() {
    local env="$1"
    local backup_name="backup_${env}_$(date +'%Y%m%d_%H%M%S')"
    local backup_path="$BACKUP_DIR/$backup_name"
    
    log "Creating deployment backup: $backup_name"
    
    # Create backup directory
    mkdir -p "$backup_path"
    
    # Backup current build
    if [ -d "$SITE_DIR/public" ]; then
        cp -r "$SITE_DIR/public" "$backup_path/public"
        log "Build files backed up"
    fi
    
    # Backup configuration
    cp "$SITE_DIR/config.yaml" "$backup_path/" 2>/dev/null || true
    cp -r "$SITE_DIR/config" "$backup_path/" 2>/dev/null || true
    
    # Backup environment file
    cp "$ENV_FILE" "$backup_path/.env" 2>/dev/null || true
    
    # Create backup manifest
    cat > "$backup_path/manifest.txt" << EOF
Backup Manifest
Created: $(date)
Environment: $env
Hugo Version: $(hugo version 2>/dev/null || echo "unknown")
Git Commit: $(git rev-parse HEAD 2>/dev/null || echo "unknown")
Git Branch: $(git branch --show-current 2>/dev/null || echo "unknown")

Contents:
$(find "$backup_path" -type f | sort)
EOF
    
    # Compress backup
    cd "$BACKUP_DIR"
    tar -czf "${backup_name}.tar.gz" "$backup_name"
    rm -rf "$backup_name"
    
    success "Backup created: ${backup_name}.tar.gz"
    echo "$BACKUP_DIR/${backup_name}.tar.gz"
}

# Deploy to environment
deploy_to_env() {
    local env="$1"
    local skip_tests="${2:-false}"
    
    log "Starting deployment to $env environment"
    
    # Create backup
    local backup_file=$(create_backup "$env")
    
    # Build site for environment
    log "Building site for $env environment"
    if ! node "$SCRIPT_DIR/build-config.js" build "$env" --verbose; then
        error "Build failed for $env environment"
        return 1
    fi
    
    # Run tests unless skipped
    if [ "$skip_tests" != "true" ]; then
        log "Running pre-deployment tests"
        if ! "$SCRIPT_DIR/run-all-tests.js"; then
            warning "Some tests failed, but continuing deployment"
        fi
    fi
    
    # Environment-specific deployment
    case "$env" in
        development)
            deploy_development
            ;;
        staging)
            deploy_staging
            ;;
        production)
            deploy_production "$backup_file"
            ;;
        *)
            error "Unknown environment: $env"
            return 1
            ;;
    esac
    
    # Verify deployment
    verify_deployment "$env"
    
    success "Deployment to $env completed successfully"
}

# Deploy to development (local)
deploy_development() {
    log "Deploying to development environment"
    
    # Development deployment is just building and serving locally
    log "Development build completed. Use 'hugo server -D' to test locally."
    
    success "Development deployment ready"
}

# Deploy to staging
deploy_staging() {
    log "Deploying to staging environment"
    
    if [ -z "$STAGING_HOST" ] || [ -z "$STAGING_PATH" ]; then
        warning "Staging deployment configuration not set. Skipping remote deployment."
        return 0
    fi
    
    # Upload to staging server
    log "Uploading to staging server: $STAGING_HOST"
    
    if command -v rsync &> /dev/null; then
        rsync -avz --delete \
            --exclude='.git*' \
            --exclude='node_modules' \
            --exclude='*.log' \
            "$SITE_DIR/public/" \
            "$STAGING_USER@$STAGING_HOST:$STAGING_PATH/"
    else
        warning "rsync not available. Please upload $SITE_DIR/public/ manually to staging server."
    fi
    
    success "Staging deployment completed"
}

# Deploy to production
deploy_production() {
    local backup_file="$1"
    
    log "Deploying to production environment"
    
    # Production deployment requires additional checks
    if [ -z "$DEPLOY_HOST" ] || [ -z "$DEPLOY_PATH" ]; then
        error "Production deployment configuration not set"
        return 1
    fi
    
    # Confirm production deployment
    echo -e "${YELLOW}WARNING: You are about to deploy to PRODUCTION${NC}"
    echo "Backup file: $backup_file"
    echo "Target: $DEPLOY_USER@$DEPLOY_HOST:$DEPLOY_PATH"
    echo ""
    read -p "Are you sure you want to continue? (yes/no): " confirm
    
    if [ "$confirm" != "yes" ]; then
        log "Production deployment cancelled by user"
        return 1
    fi
    
    # Create remote backup
    log "Creating remote backup on production server"
    ssh "$DEPLOY_USER@$DEPLOY_HOST" "
        mkdir -p ~/backups
        if [ -d '$DEPLOY_PATH' ]; then
            tar -czf ~/backups/production-backup-\$(date +%Y%m%d_%H%M%S).tar.gz -C '$DEPLOY_PATH' .
        fi
    "
    
    # Upload to production server
    log "Uploading to production server: $DEPLOY_HOST"
    
    if command -v rsync &> /dev/null; then
        rsync -avz --delete \
            --exclude='.git*' \
            --exclude='node_modules' \
            --exclude='*.log' \
            --exclude='backups' \
            "$SITE_DIR/public/" \
            "$DEPLOY_USER@$DEPLOY_HOST:$DEPLOY_PATH/"
    else
        error "rsync not available for production deployment"
        return 1
    fi
    
    # Set proper permissions on production
    ssh "$DEPLOY_USER@$DEPLOY_HOST" "
        find '$DEPLOY_PATH' -type f -exec chmod 644 {} \;
        find '$DEPLOY_PATH' -type d -exec chmod 755 {} \;
    "
    
    success "Production deployment completed"
}

# Verify deployment
verify_deployment() {
    local env="$1"
    
    log "Verifying $env deployment"
    
    case "$env" in
        development)
            # Check local build
            if [ -f "$SITE_DIR/public/index.html" ]; then
                success "Development build verified"
            else
                error "Development build verification failed"
                return 1
            fi
            ;;
        staging)
            # Check staging URL if configured
            if [ -n "$STAGING_URL" ]; then
                if curl -s --max-time 10 "$STAGING_URL" | grep -q "Spanish Water Dog"; then
                    success "Staging site verified"
                else
                    warning "Staging site verification failed"
                fi
            fi
            ;;
        production)
            # Check production URL
            if [ -n "$HUGO_BASEURL" ]; then
                if curl -s --max-time 10 "$HUGO_BASEURL" | grep -q "Spanish Water Dog"; then
                    success "Production site verified"
                else
                    error "Production site verification failed"
                    return 1
                fi
            fi
            ;;
    esac
    
    success "$env deployment verification completed"
}

# Rollback deployment
rollback_deployment() {
    local env="$1"
    local backup_file="$2"
    
    log "Rolling back $env deployment"
    
    if [ -z "$backup_file" ]; then
        # Find latest backup
        backup_file=$(find "$BACKUP_DIR" -name "backup_${env}_*.tar.gz" | sort -r | head -n1)
        if [ -z "$backup_file" ]; then
            error "No backup found for $env environment"
            return 1
        fi
    fi
    
    if [ ! -f "$backup_file" ]; then
        error "Backup file not found: $backup_file"
        return 1
    fi
    
    log "Restoring from backup: $(basename "$backup_file")"
    
    # Extract backup
    local temp_dir=$(mktemp -d)
    cd "$temp_dir"
    tar -xzf "$backup_file"
    
    local backup_name=$(basename "$backup_file" .tar.gz)
    
    # Restore build files
    if [ -d "$temp_dir/$backup_name/public" ]; then
        rm -rf "$SITE_DIR/public"
        cp -r "$temp_dir/$backup_name/public" "$SITE_DIR/"
        log "Build files restored"
    fi
    
    # Restore configuration
    if [ -f "$temp_dir/$backup_name/config.yaml" ]; then
        cp "$temp_dir/$backup_name/config.yaml" "$SITE_DIR/"
        log "Configuration restored"
    fi
    
    # Clean up
    rm -rf "$temp_dir"
    
    # Redeploy restored files
    case "$env" in
        staging)
            if [ -n "$STAGING_HOST" ]; then
                rsync -avz --delete "$SITE_DIR/public/" "$STAGING_USER@$STAGING_HOST:$STAGING_PATH/"
            fi
            ;;
        production)
            if [ -n "$DEPLOY_HOST" ]; then
                rsync -avz --delete "$SITE_DIR/public/" "$DEPLOY_USER@$DEPLOY_HOST:$DEPLOY_PATH/"
            fi
            ;;
    esac
    
    success "Rollback completed for $env environment"
}

# List available backups
list_backups() {
    local env="${1:-}"
    
    log "Available backups:"
    
    if [ -n "$env" ]; then
        find "$BACKUP_DIR" -name "backup_${env}_*.tar.gz" | sort -r
    else
        find "$BACKUP_DIR" -name "backup_*.tar.gz" | sort -r
    fi
}

# Clean old backups
clean_backups() {
    local retention_days="${1:-30}"
    
    log "Cleaning backups older than $retention_days days"
    
    find "$BACKUP_DIR" -name "backup_*.tar.gz" -mtime +$retention_days -delete
    
    success "Old backups cleaned"
}

# Generate deployment report
generate_report() {
    local env="$1"
    local report_file="$LOG_DIR/deployment-report-${env}-$(date +%Y%m%d_%H%M%S).json"
    
    log "Generating deployment report"
    
    cat > "$report_file" << EOF
{
  "deployment": {
    "environment": "$env",
    "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
    "hugo_version": "$(hugo version 2>/dev/null || echo 'unknown')",
    "git_commit": "$(git rev-parse HEAD 2>/dev/null || echo 'unknown')",
    "git_branch": "$(git branch --show-current 2>/dev/null || echo 'unknown')"
  },
  "build": {
    "files": $(find "$SITE_DIR/public" -type f 2>/dev/null | wc -l || echo 0),
    "size_bytes": $(du -sb "$SITE_DIR/public" 2>/dev/null | cut -f1 || echo 0),
    "critical_files": {
      "index_html": $([ -f "$SITE_DIR/public/index.html" ] && echo true || echo false),
      "sitemap_xml": $([ -f "$SITE_DIR/public/sitemap.xml" ] && echo true || echo false),
      "robots_txt": $([ -f "$SITE_DIR/public/robots.txt" ] && echo true || echo false)
    }
  },
  "verification": {
    "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
    "status": "completed"
  }
}
EOF
    
    success "Deployment report generated: $report_file"
}

# Main function
main() {
    local command="$1"
    local env="$2"
    
    # Initialize
    init_deployment
    
    case "$command" in
        deploy)
            if [ -z "$env" ]; then
                error "Environment required for deploy command"
                exit 1
            fi
            deploy_to_env "$env"
            generate_report "$env"
            ;;
        rollback)
            if [ -z "$env" ]; then
                error "Environment required for rollback command"
                exit 1
            fi
            rollback_deployment "$env" "$3"
            ;;
        list-backups)
            list_backups "$env"
            ;;
        clean-backups)
            clean_backups "$env"
            ;;
        verify)
            if [ -z "$env" ]; then
                error "Environment required for verify command"
                exit 1
            fi
            verify_deployment "$env"
            ;;
        *)
            echo "Deployment Manager"
            echo ""
            echo "Usage: $0 <command> [environment] [options]"
            echo ""
            echo "Commands:"
            echo "  deploy <env>           Deploy to environment"
            echo "  rollback <env> [file]  Rollback deployment"
            echo "  verify <env>           Verify deployment"
            echo "  list-backups [env]     List available backups"
            echo "  clean-backups [days]   Clean old backups (default: 30 days)"
            echo ""
            echo "Environments:"
            echo "  development   Local development"
            echo "  staging       Staging server"
            echo "  production    Production server"
            echo ""
            exit 0
            ;;
    esac
}

# Run main function with all arguments
main "$@"