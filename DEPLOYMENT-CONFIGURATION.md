# Deployment Configuration Guide
## Spanish Water Dog Club of America Website

This document provides comprehensive information about deployment configuration, environment management, and automated deployment procedures for the Spanish Water Dog Club website.

## Table of Contents

1. [Overview](#overview)
2. [Environment Configuration](#environment-configuration)
3. [Deployment Scripts](#deployment-scripts)
4. [Environment Variables](#environment-variables)
5. [Build Configuration](#build-configuration)
6. [Deployment Workflows](#deployment-workflows)
7. [Monitoring and Verification](#monitoring-and-verification)
8. [Backup and Recovery](#backup-and-recovery)
9. [Troubleshooting](#troubleshooting)

## Overview

The Spanish Water Dog Club website uses a multi-environment deployment strategy with automated build and deployment processes. The system supports three primary environments:

- **Development**: Local development and testing
- **Staging**: Pre-production testing and review
- **Production**: Live website

### Deployment Architecture

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│ Development │───▶│   Staging   │───▶│ Production  │
│ localhost   │    │ staging.    │    │ swdclub.org │
│ :1313       │    │ swdclub.org │    │             │
└─────────────┘    └─────────────┘    └─────────────┘
```

### Key Features

- **Automated Builds**: Environment-specific build configurations
- **Multi-Environment Support**: Development, staging, and production
- **Backup Management**: Automated backup creation and retention
- **Rollback Capabilities**: Quick rollback to previous versions
- **Verification Scripts**: Post-deployment validation
- **Performance Monitoring**: Automated performance checks

## Environment Configuration

### Development Environment

**Purpose**: Local development, content creation, and testing

**Configuration**:
- Base URL: `http://localhost:1313`
- Draft content: Enabled
- Future content: Enabled
- Minification: Disabled
- Analytics: Disabled
- Security headers: Disabled

**Setup Commands**:
```bash
# Set up development environment
make env-dev
make dev

# Or using scripts directly
./scripts/environment-setup.sh development
hugo server -D --buildFuture
```

**Configuration Files**:
- `config/development/config.yaml`
- `.env` (with development settings)

### Staging Environment

**Purpose**: Pre-production testing, content review, and client approval

**Configuration**:
- Base URL: `https://staging.swdclub.org`
- Draft content: Disabled
- Future content: Enabled
- Minification: Enabled
- Analytics: Disabled
- Security headers: Relaxed

**Setup Commands**:
```bash
# Set up staging environment
make env-staging
make deploy-staging

# Or using scripts directly
./scripts/environment-setup.sh staging
./scripts/deployment-manager.sh deploy staging
```

**Configuration Files**:
- `config/staging/config.yaml`
- `.env` (with staging settings)

### Production Environment

**Purpose**: Live website serving public traffic

**Configuration**:
- Base URL: `https://swdclub.org`
- Draft content: Disabled
- Future content: Disabled
- Minification: Enabled
- Analytics: Enabled
- Security headers: Enabled
- CDN: Enabled
- Compression: Enabled

**Setup Commands**:
```bash
# Set up production environment
make env-prod
make deploy-prod

# Or using scripts directly
./scripts/environment-setup.sh production
./scripts/deployment-manager.sh deploy production
```

**Configuration Files**:
- `config/production/config.yaml`
- `.env` (with production settings)

## Deployment Scripts

### Main Deployment Scripts

#### 1. Environment Setup Script
**File**: `scripts/environment-setup.sh`

**Purpose**: Sets up environment-specific configurations and variables

**Usage**:
```bash
# Set up specific environment
./scripts/environment-setup.sh [development|staging|production]

# Validate current environment
./scripts/environment-setup.sh --validate

# Generate configuration summary
./scripts/environment-setup.sh --summary
```

**Features**:
- Environment variable configuration
- Directory structure creation
- Permission setting
- Dependency checking
- Configuration validation

#### 2. Build Configuration Script
**File**: `scripts/build-config.js`

**Purpose**: Manages environment-specific builds and configurations

**Usage**:
```bash
# Build for specific environment
node scripts/build-config.js build [environment]

# Start development server
node scripts/build-config.js serve

# Clean build directory
node scripts/build-config.js clean

# Validate build
node scripts/build-config.js validate [environment]
```

**Features**:
- Environment-specific Hugo builds
- Build validation and verification
- Build statistics and reporting
- Asset optimization

#### 3. Deployment Manager Script
**File**: `scripts/deployment-manager.sh`

**Purpose**: Manages multi-environment deployments with rollback capabilities

**Usage**:
```bash
# Deploy to environment
./scripts/deployment-manager.sh deploy [environment]

# Rollback deployment
./scripts/deployment-manager.sh rollback [environment] [backup-file]

# List available backups
./scripts/deployment-manager.sh list-backups [environment]

# Verify deployment
./scripts/deployment-manager.sh verify [environment]

# Clean old backups
./scripts/deployment-manager.sh clean-backups [retention-days]
```

**Features**:
- Automated backup creation
- Multi-environment deployment
- Rollback capabilities
- Deployment verification
- Backup management

#### 4. Legacy Deployment Script
**File**: `scripts/deploy.sh`

**Purpose**: Original deployment script with comprehensive build and deployment process

**Usage**:
```bash
# Full deployment with tests
./scripts/deploy.sh

# Build only (skip tests)
./scripts/deploy.sh --build-only

# Tests only (no build)
./scripts/deploy.sh --test-only

# Clean build directory
./scripts/deploy.sh --clean
```

**Features**:
- Comprehensive build process
- Pre-deployment testing
- Build optimization
- Deployment validation
- Detailed reporting

#### 5. Deployment Verification Script
**File**: `scripts/verify-deployment.sh`

**Purpose**: Verifies deployment success and site functionality

**Usage**:
```bash
# Verify specific URL
./scripts/verify-deployment.sh [URL]

# Verify production site (default)
./scripts/verify-deployment.sh

# Verify staging site
./scripts/verify-deployment.sh https://staging.swdclub.org

# Verify local development
./scripts/verify-deployment.sh http://localhost:1313
```

**Features**:
- Site accessibility checks
- SSL certificate validation
- Critical page verification
- SEO element checking
- Performance testing
- Security header validation

### Makefile Commands

The `Makefile` provides convenient shortcuts for common deployment tasks:

```bash
# Environment setup
make env-dev          # Set up development environment
make env-staging      # Set up staging environment
make env-prod         # Set up production environment

# Development
make dev              # Start development server
make build            # Build for current environment
make test             # Run all tests

# Deployment
make deploy-dev       # Deploy to development
make deploy-staging   # Deploy to staging
make deploy-prod      # Deploy to production

# Maintenance
make clean            # Clean build files
make backup           # Create backup
make validate         # Validate configuration

# Docker
make docker-dev       # Start Docker development
make docker-build     # Build using Docker
make docker-test      # Test using Docker
```

## Environment Variables

### Environment File Configuration

The deployment system uses environment files to manage configuration:

**File**: `.env` (created from `.env.example`)

**Key Variables**:
```bash
# Environment Configuration
NODE_ENV=development
HUGO_ENV=development
HUGO_BASEURL=http://localhost:1313

# Site Configuration
SITE_TITLE="Spanish Water Dog Club of America"

# Analytics (Production only)
GOOGLE_ANALYTICS_ID=
GOOGLE_TAG_MANAGER_ID=

# Contact Form Configuration
FORMSPREE_ENDPOINT=
RECAPTCHA_SITE_KEY=
RECAPTCHA_SECRET_KEY=

# Social Media
FACEBOOK_URL=
INSTAGRAM_URL=
TWITTER_URL=

# CDN Configuration (Production only)
CDN_URL=
USE_CDN=false

# Security
ENABLE_SECURITY_HEADERS=false

# Performance
ENABLE_MINIFICATION=false
ENABLE_COMPRESSION=false

# Deployment
DEPLOY_TARGET=
DEPLOY_USER=
DEPLOY_HOST=
DEPLOY_PATH=

# Staging Configuration
STAGING_HOST=
STAGING_USER=
STAGING_PATH=
STAGING_URL=

# Backup Configuration
BACKUP_ENABLED=true
BACKUP_RETENTION_DAYS=30
BACKUP_REMOTE_PATH=

# Monitoring
UPTIME_MONITOR_URL=
PERFORMANCE_MONITOR_KEY=
```

### Environment-Specific Variables

#### Development Variables
```bash
NODE_ENV=development
HUGO_ENV=development
HUGO_BASEURL=http://localhost:1313
ENABLE_MINIFICATION=false
ENABLE_COMPRESSION=false
USE_CDN=false
ENABLE_SECURITY_HEADERS=false
```

#### Staging Variables
```bash
NODE_ENV=staging
HUGO_ENV=staging
HUGO_BASEURL=https://staging.swdclub.org
ENABLE_MINIFICATION=true
ENABLE_COMPRESSION=false
USE_CDN=false
ENABLE_SECURITY_HEADERS=false
```

#### Production Variables
```bash
NODE_ENV=production
HUGO_ENV=production
HUGO_BASEURL=https://swdclub.org
ENABLE_MINIFICATION=true
ENABLE_COMPRESSION=true
USE_CDN=true
ENABLE_SECURITY_HEADERS=true
```

## Build Configuration

### Hugo Configuration Files

#### Base Configuration
**File**: `config.yaml`

Contains shared configuration for all environments:
```yaml
baseURL: "https://swdclub.org"
languageCode: "en-us"
title: "Spanish Water Dog Club of America"
theme: "hugo-universal-theme"

# Content configuration
paginate: 10
enableRobotsTXT: true
enableGitInfo: true

# Markup configuration
markup:
  goldmark:
    renderer:
      unsafe: true
  highlight:
    style: github
    lineNos: true

# Menu configuration
menu:
  main:
    - name: "About the Breed"
      url: "/breed/"
      weight: 2
    - name: "Health"
      url: "/health/"
      weight: 3
    # ... additional menu items
```

#### Environment-Specific Configurations

**Development** (`config/development/config.yaml`):
```yaml
baseURL: "http://localhost:1313"
buildDrafts: true
buildFuture: true
buildExpired: true

params:
  google_analytics: ""
  minify_html: false
  enable_security_headers: false
```

**Staging** (`config/staging/config.yaml`):
```yaml
baseURL: "https://staging.swdclub.org"
buildDrafts: false
buildFuture: true
buildExpired: false

params:
  google_analytics: ""
  minify_html: true
  enable_security_headers: false
```

**Production** (`config/production/config.yaml`):
```yaml
baseURL: "https://swdclub.org"
buildDrafts: false
buildFuture: false
buildExpired: false

params:
  google_analytics: "G-XXXXXXXXXX"
  minify_html: true
  enable_security_headers: true
  use_cdn: true
```

### Build Process Configuration

#### Build Script Configuration
**File**: `scripts/build-config.js`

**Environment-Specific Build Commands**:
```javascript
// Development build
hugo --buildDrafts --buildFuture --cleanDestinationDir

// Staging build
hugo --minify --cleanDestinationDir

// Production build
hugo --minify --gc --cleanDestinationDir
```

**Build Validation**:
- Critical file verification
- Content section validation
- Build statistics generation
- Error reporting

## Deployment Workflows

### Standard Deployment Workflow

```mermaid
graph TD
    A[Content Creation] --> B[Development Testing]
    B --> C[Staging Deployment]
    C --> D[Staging Review]
    D --> E{Approval?}
    E -->|Yes| F[Production Deployment]
    E -->|No| G[Revisions Needed]
    G --> A
    F --> H[Post-Deployment Verification]
    H --> I[Monitoring]
```

### Deployment Steps

#### 1. Development Phase
```bash
# Set up development environment
make env-dev

# Start development server
make dev

# Create and test content
# ... content creation and testing ...

# Validate content
make validate
make test
```

#### 2. Staging Deployment
```bash
# Deploy to staging
make deploy-staging

# Verify staging deployment
./scripts/verify-deployment.sh https://staging.swdclub.org

# Review content on staging
# ... stakeholder review ...
```

#### 3. Production Deployment
```bash
# Deploy to production
make deploy-prod

# Verify production deployment
./scripts/verify-deployment.sh https://swdclub.org

# Monitor for issues
make logs
```

### Emergency Deployment Workflow

For critical fixes that need immediate deployment:

```bash
# Create hotfix branch
git checkout -b hotfix/critical-fix

# Make necessary changes
# ... implement fix ...

# Test locally
make dev

# Fast-track to production
make build-prod
./scripts/deployment-manager.sh deploy production

# Verify fix
./scripts/verify-deployment.sh https://swdclub.org
```

## Monitoring and Verification

### Automated Verification

#### Post-Deployment Checks
The verification script automatically checks:
- Site accessibility and response codes
- SSL certificate validity
- Critical page availability
- SEO elements (meta tags, sitemap, robots.txt)
- Performance metrics
- Security headers
- Form functionality

#### Verification Commands
```bash
# Full verification suite
./scripts/verify-deployment.sh [URL]

# Individual checks
curl -I https://swdclub.org                    # Basic accessibility
curl -s https://swdclub.org/sitemap.xml        # Sitemap check
curl -s https://swdclub.org/robots.txt         # Robots.txt check
```

### Performance Monitoring

#### Automated Performance Tests
```bash
# Run performance tests
make perf-test

# Docker-based Lighthouse testing
make docker-lighthouse

# Responsive design testing
node scripts/responsive-test.js
```

#### Performance Metrics
- First Contentful Paint (< 1.5s target)
- Largest Contentful Paint (< 2.5s target)
- Cumulative Layout Shift (< 0.1 target)
- First Input Delay (< 100ms target)

### Monitoring Tools

#### Built-in Monitoring
- Deployment logs (`logs/deployment.log`)
- Build reports (`build-report-[environment].json`)
- Verification reports (`verification-report-*.txt`)

#### External Monitoring
- Uptime monitoring services
- Performance monitoring tools
- Analytics tracking
- Error monitoring

## Backup and Recovery

### Automated Backup System

#### Backup Creation
Backups are automatically created before each deployment:
```bash
# Manual backup creation
./scripts/deployment-manager.sh list-backups

# Create backup for specific environment
./scripts/deployment-manager.sh deploy [environment]  # Creates backup automatically
```

#### Backup Contents
- Built site files (`public/` directory)
- Configuration files
- Environment settings
- Deployment manifest

#### Backup Storage
- Local storage: `backups/` directory
- Compressed format: `.tar.gz` files
- Naming convention: `backup_[environment]_[timestamp].tar.gz`

### Recovery Procedures

#### Rollback to Previous Version
```bash
# Rollback to latest backup
./scripts/deployment-manager.sh rollback [environment]

# Rollback to specific backup
./scripts/deployment-manager.sh rollback [environment] [backup-file]
```

#### Manual Recovery
```bash
# List available backups
./scripts/deployment-manager.sh list-backups [environment]

# Extract specific backup
cd backups/
tar -xzf backup_production_20241201_143022.tar.gz

# Restore files manually
cp -r backup_production_20241201_143022/public/* /var/www/html/
```

### Backup Maintenance

#### Automatic Cleanup
```bash
# Clean backups older than 30 days (default)
./scripts/deployment-manager.sh clean-backups

# Clean backups older than specific number of days
./scripts/deployment-manager.sh clean-backups 7
```

#### Backup Verification
- Backup integrity checks
- Restoration testing
- Remote backup synchronization

## Troubleshooting

### Common Issues

#### Build Failures
**Symptoms**: Hugo build fails with errors
**Diagnosis**:
```bash
# Check Hugo build output
hugo --debug --verbose

# Validate content
make validate

# Check specific content files
hugo --debug --source . --destination /tmp/test
```

**Solutions**:
- Fix syntax errors in content files
- Verify front matter formatting
- Check for missing required fields
- Validate image references

#### Deployment Upload Issues
**Symptoms**: Files don't upload or sync fails
**Diagnosis**:
```bash
# Test connectivity
ssh user@server "echo 'Connection successful'"

# Check disk space
ssh user@server "df -h"

# Verify permissions
ssh user@server "ls -la /var/www/"
```

**Solutions**:
- Check network connectivity
- Verify server credentials
- Ensure sufficient disk space
- Fix file permissions

#### Site Not Loading
**Symptoms**: Website returns errors or doesn't load
**Diagnosis**:
```bash
# Check site accessibility
curl -I https://swdclub.org

# Check DNS resolution
nslookup swdclub.org

# Check SSL certificate
openssl s_client -connect swdclub.org:443 -servername swdclub.org
```

**Solutions**:
- Verify DNS settings
- Check SSL certificate validity
- Restart web server
- Check server logs

#### Performance Issues
**Symptoms**: Slow page load times
**Diagnosis**:
```bash
# Run performance tests
make perf-test

# Check image optimization
node scripts/check-images.js

# Analyze build output
du -sh public/
find public/ -name "*.jpg" -o -name "*.png" | xargs ls -lh
```

**Solutions**:
- Optimize images
- Enable compression
- Configure CDN
- Minify assets

### Debugging Tools

#### Development Debugging
```bash
# Hugo debug mode
hugo server --debug --verbose -D

# Build with debug information
hugo --debug --verbose --logLevel info

# Check configuration
hugo config
```

#### Deployment Debugging
```bash
# Verbose deployment
./scripts/deployment-manager.sh deploy production --verbose

# Check deployment logs
tail -f logs/deployment.log

# Verify environment configuration
./scripts/environment-setup.sh --validate
```

#### Network Debugging
```bash
# Test connectivity
ping swdclub.org

# Check HTTP response
curl -v https://swdclub.org

# Test specific endpoints
curl -s https://swdclub.org/sitemap.xml
curl -s https://swdclub.org/robots.txt
```

### Emergency Contacts

**Technical Issues**:
- Website Administrator: [admin@swdclub.org]
- Hosting Provider Support: [support contact]

**Content Issues**:
- Content Manager: [content@swdclub.org]
- Club Secretary: [secretary@swdclub.org]

### Log Files and Debugging

#### Important Log Files
- `logs/deployment.log` - Deployment activities
- `logs/verification.log` - Post-deployment verification
- `hugo_stats.json` - Hugo build statistics
- `build-report-[env].json` - Build reports

#### Log Analysis
```bash
# View recent deployment activity
tail -f logs/deployment.log

# Search for errors
grep -i error logs/deployment.log

# View build statistics
cat build-report-production.json | jq .
```

This comprehensive deployment configuration guide ensures reliable, automated deployment processes across all environments while providing robust backup and recovery capabilities.