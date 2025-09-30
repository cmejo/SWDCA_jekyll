# Deployment Guide
## Spanish Water Dog Club of America Website

This guide provides step-by-step instructions for deploying the Spanish Water Dog Club website to production.

## Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Setup](#environment-setup)
3. [Deployment Process](#deployment-process)
4. [Post-Deployment Verification](#post-deployment-verification)
5. [Rollback Procedures](#rollback-procedures)
6. [Monitoring and Maintenance](#monitoring-and-maintenance)
7. [Troubleshooting](#troubleshooting)

## Pre-Deployment Checklist

### Content Review
- [ ] All content has been reviewed and approved
- [ ] Spelling and grammar have been checked
- [ ] All links are working correctly
- [ ] Images are optimized and have proper alt text
- [ ] Contact information is up to date
- [ ] Event dates and information are accurate

### Technical Checks
- [ ] Hugo build completes without errors
- [ ] All tests pass (run `./scripts/run-all-tests.js`)
- [ ] Site works correctly in development environment
- [ ] Mobile responsiveness has been tested
- [ ] Cross-browser compatibility verified
- [ ] SEO meta tags are properly configured

### Security Review
- [ ] No sensitive information in public files
- [ ] Contact forms are properly configured
- [ ] Security headers are enabled for production
- [ ] SSL certificate is valid and configured

### Performance Optimization
- [ ] Images are compressed and optimized
- [ ] CSS and JavaScript are minified
- [ ] Caching headers are configured
- [ ] CDN is properly configured (if applicable)

## Environment Setup

### Development Environment
```bash
# Clone repository
git clone https://github.com/swdclub/website.git
cd website

# Install Hugo (if not already installed)
# macOS
brew install hugo

# Ubuntu/Debian
sudo apt-get install hugo

# Windows
choco install hugo

# Verify installation
hugo version
```

### Environment Variables

Create environment-specific configuration:

**Production** (`config/production/config.yaml`):
- Set correct baseURL
- Enable analytics
- Configure production contact information
- Enable security headers
- Set up CDN (if applicable)

**Staging** (`config/staging/config.yaml`):
- Set staging baseURL
- Disable analytics
- Use test contact information
- Relaxed security for testing

**Development** (`config/development/config.yaml`):
- Set localhost baseURL
- Disable all external services
- Enable draft content
- Disable minification for debugging

## Deployment Process

### Automated Deployment

Use the provided deployment script for consistent deployments:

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

### Manual Deployment Steps

If you need to deploy manually:

#### 1. Prepare Environment
```bash
# Set production environment
export HUGO_ENV=production
export NODE_ENV=production

# Navigate to site directory
cd /path/to/swdclub-website
```

#### 2. Clean Previous Build
```bash
# Remove old build files
rm -rf public/
```

#### 3. Run Tests
```bash
# Run integration tests
node scripts/run-all-tests.js

# Run content validation
node scripts/validate-content.js
```

#### 4. Build Site
```bash
# Build with production settings
hugo --environment production --minify --gc --cleanDestinationDir
```

#### 5. Verify Build
```bash
# Check critical files exist
ls -la public/index.html
ls -la public/sitemap.xml
ls -la public/robots.txt

# Check build size
du -sh public/
```

#### 6. Upload to Server

**Via SCP/SFTP:**
```bash
# Upload to web server
scp -r public/* user@server:/var/www/swdclub.org/
```

**Via rsync:**
```bash
# Sync with web server (recommended)
rsync -avz --delete public/ user@server:/var/www/swdclub.org/
```

**Via FTP Client:**
- Use FileZilla, Cyberduck, or similar
- Upload contents of `public/` directory
- Ensure file permissions are correct (644 for files, 755 for directories)

### Deployment Environments

#### Production Deployment
- **URL**: https://swdclub.org
- **Environment**: `production`
- **Command**: `hugo --environment production --minify`
- **Testing**: Full test suite required
- **Approval**: Requires club officer approval

#### Staging Deployment
- **URL**: https://staging.swdclub.org
- **Environment**: `staging`
- **Command**: `hugo --environment staging`
- **Testing**: Basic tests required
- **Approval**: Technical review only

#### Development
- **URL**: http://localhost:1313
- **Environment**: `development`
- **Command**: `hugo server --environment development -D`
- **Testing**: Manual testing only
- **Approval**: None required

## Post-Deployment Verification

### Automated Checks

Run post-deployment verification:
```bash
# Check site is accessible
curl -I https://swdclub.org

# Verify SSL certificate
curl -I https://swdclub.org | grep -i "HTTP/2 200"

# Check critical pages
curl -s https://swdclub.org/breed/ | grep -q "Spanish Water Dog"
curl -s https://swdclub.org/health/ | grep -q "Health"
curl -s https://swdclub.org/contact/ | grep -q "Contact"
```

### Manual Verification Checklist

#### Functionality Tests
- [ ] Homepage loads correctly
- [ ] Navigation menus work properly
- [ ] All main sections are accessible
- [ ] Search functionality works
- [ ] Contact forms submit correctly
- [ ] Mobile navigation functions properly

#### Content Verification
- [ ] All pages display correct content
- [ ] Images load properly
- [ ] Links work correctly (internal and external)
- [ ] Contact information is accurate
- [ ] Event information is up to date

#### Performance Tests
- [ ] Page load times are acceptable (< 3 seconds)
- [ ] Images are properly optimized
- [ ] CSS and JavaScript are minified
- [ ] Gzip compression is working

#### SEO Verification
- [ ] Meta titles and descriptions are present
- [ ] Structured data is properly implemented
- [ ] Sitemap is accessible (/sitemap.xml)
- [ ] Robots.txt is properly configured
- [ ] Canonical URLs are set correctly

#### Security Checks
- [ ] HTTPS is working correctly
- [ ] Security headers are present
- [ ] No sensitive information is exposed
- [ ] Contact forms have proper validation

### Browser Testing

Test the site in multiple browsers:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile browsers (iOS Safari, Chrome Mobile)

### Performance Monitoring

Use tools to monitor site performance:
- **Google PageSpeed Insights**: https://pagespeed.web.dev/
- **GTmetrix**: https://gtmetrix.com/
- **WebPageTest**: https://www.webpagetest.org/

Target metrics:
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1
- **First Input Delay**: < 100ms

## Rollback Procedures

### When to Rollback

Initiate rollback if:
- Site is completely inaccessible
- Critical functionality is broken
- Security vulnerability is discovered
- Data loss or corruption occurs

### Rollback Steps

#### 1. Immediate Rollback
```bash
# Restore from backup
cp -r /backups/swdclub-website-YYYYMMDD/* /var/www/swdclub.org/

# Or use deployment script backup
cp -r backups/backup_YYYYMMDD_HHMMSS/* public/
```

#### 2. Verify Rollback
```bash
# Check site is working
curl -I https://swdclub.org

# Verify critical functionality
# Test navigation, forms, etc.
```

#### 3. Investigate Issue
- Review deployment logs
- Check error logs on server
- Identify root cause
- Document findings

#### 4. Prepare Fix
- Fix identified issues
- Test thoroughly in staging
- Prepare new deployment

### Backup Strategy

#### Automated Backups
- **Frequency**: Before each deployment
- **Retention**: Keep last 10 backups
- **Location**: Local `backups/` directory and remote storage

#### Manual Backups
```bash
# Create manual backup
mkdir -p backups/manual_$(date +%Y%m%d_%H%M%S)
cp -r public/* backups/manual_$(date +%Y%m%d_%H%M%S)/
```

## Monitoring and Maintenance

### Regular Monitoring

#### Daily Checks
- [ ] Site is accessible
- [ ] No broken links reported
- [ ] Contact forms are working
- [ ] No security alerts

#### Weekly Checks
- [ ] Performance metrics review
- [ ] Content updates deployed
- [ ] Backup verification
- [ ] Security updates applied

#### Monthly Checks
- [ ] Full site audit
- [ ] SEO performance review
- [ ] Analytics review
- [ ] Content freshness audit

### Maintenance Tasks

#### Content Updates
- Review and update event information
- Check and update contact information
- Refresh outdated content
- Add new resources and documents

#### Technical Maintenance
- Update Hugo version
- Update theme and dependencies
- Review and update security configurations
- Optimize images and assets

#### Performance Optimization
- Monitor and improve page load times
- Optimize images and assets
- Review and update caching strategies
- Monitor and fix broken links

## Troubleshooting

### Common Issues

#### Build Failures
**Symptoms**: Hugo build fails with errors
**Causes**: 
- Syntax errors in content files
- Missing required front matter
- Invalid configuration

**Solutions**:
```bash
# Check for syntax errors
hugo --debug

# Validate specific content file
hugo --debug --verbose --source . --destination /tmp/test
```

#### Site Not Loading
**Symptoms**: Site returns 404 or 500 errors
**Causes**:
- Incorrect file permissions
- Server configuration issues
- Missing files

**Solutions**:
```bash
# Check file permissions
find /var/www/swdclub.org -type f -exec chmod 644 {} \;
find /var/www/swdclub.org -type d -exec chmod 755 {} \;

# Check server error logs
tail -f /var/log/apache2/error.log
# or
tail -f /var/log/nginx/error.log
```

#### Performance Issues
**Symptoms**: Slow page load times
**Causes**:
- Large unoptimized images
- Missing compression
- Inefficient caching

**Solutions**:
- Optimize images using tools like ImageOptim
- Enable gzip compression on server
- Configure proper caching headers
- Use a CDN for static assets

#### SSL Certificate Issues
**Symptoms**: Browser security warnings
**Causes**:
- Expired certificate
- Incorrect certificate configuration
- Mixed content (HTTP resources on HTTPS page)

**Solutions**:
- Renew SSL certificate
- Check certificate configuration
- Ensure all resources use HTTPS

### Emergency Contacts

**Technical Issues**:
- Website Administrator: [admin@swdclub.org]
- Hosting Provider Support: [hosting-support-contact]

**Content Issues**:
- Website Committee Chair: [committee-chair@swdclub.org]
- Club Secretary: [secretary@swdclub.org]

### Logging and Debugging

#### Enable Debug Mode
```bash
# Run Hugo with debug output
hugo --debug --verbose

# Run development server with debug
hugo server --debug --verbose -D
```

#### Check Logs
```bash
# View deployment logs
tail -f deploy.log

# View server access logs
tail -f /var/log/apache2/access.log

# View server error logs
tail -f /var/log/apache2/error.log
```

## Security Considerations

### Production Security Checklist
- [ ] HTTPS is enforced
- [ ] Security headers are configured
- [ ] Contact forms have CSRF protection
- [ ] File upload restrictions are in place
- [ ] Server software is up to date
- [ ] Access logs are monitored

### Security Headers
Ensure these headers are configured on the web server:
```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'
```

### Regular Security Tasks
- Monitor for security updates
- Review access logs for suspicious activity
- Update passwords and access credentials
- Backup and test restore procedures

This deployment guide should be reviewed and updated regularly to reflect changes in procedures and infrastructure.