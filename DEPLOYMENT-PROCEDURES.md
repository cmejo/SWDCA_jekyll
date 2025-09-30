# Deployment Procedures
## Spanish Water Dog Club of America Website

This document outlines the complete deployment procedures for the Spanish Water Dog Club website, including environment management, build processes, and deployment workflows.

## Table of Contents

1. [Overview](#overview)
2. [Environment Setup](#environment-setup)
3. [Pre-Deployment Checklist](#pre-deployment-checklist)
4. [Build Process](#build-process)
5. [Deployment Workflows](#deployment-workflows)
6. [Post-Deployment Verification](#post-deployment-verification)
7. [Rollback Procedures](#rollback-procedures)
8. [Monitoring and Maintenance](#monitoring-and-maintenance)
9. [Troubleshooting](#troubleshooting)

## Overview

The website uses Hugo static site generator with a multi-environment deployment strategy:

- **Development**: Local development and testing
- **Staging**: Pre-production testing and review
- **Production**: Live website

### Deployment Architecture

```
Development → Staging → Production
     ↓           ↓          ↓
  localhost   staging.    swdclub.org
   :1313      swdclub.org
```

## Environment Setup

### Development Environment

**Purpose**: Local development and content creation

**Configuration**:
- Base URL: `http://localhost:1313`
- Draft content: Enabled
- Future content: Enabled
- Analytics: Disabled
- Minification: Disabled

**Setup**:
```bash
# Clone repository
git clone [repository-url]
cd swdclub-website

# Install Hugo (if not installed)
# macOS: brew install hugo
# Windows: choco install hugo-extended
# Linux: snap install hugo --channel=extended

# Start development server
hugo server -D --buildFuture
```

### Staging Environment

**Purpose**: Pre-production testing and client review

**Configuration**:
- Base URL: `https://staging.swdclub.org`
- Draft content: Disabled
- Future content: Enabled
- Analytics: Disabled
- Minification: Enabled

**Build Command**:
```bash
node scripts/build-config.js build staging
```

### Production Environment

**Purpose**: Live website

**Configuration**:
- Base URL: `https://swdclub.org`
- Draft content: Disabled
- Future content: Disabled
- Analytics: Enabled
- Minification: Enabled
- Security headers: Enabled

**Build Command**:
```bash
node scripts/build-config.js build production
```

## Pre-Deployment Checklist

### Content Review

- [ ] All content has been reviewed and approved
- [ ] Spelling and grammar checked
- [ ] Links tested and working
- [ ] Images optimized and have alt text
- [ ] SEO metadata complete
- [ ] Contact information up to date

### Technical Review

- [ ] Hugo build completes without errors
- [ ] All tests pass
- [ ] No broken internal links
- [ ] Images load correctly
- [ ] Navigation works properly
- [ ] Mobile responsiveness verified
- [ ] Accessibility compliance checked

### Configuration Review

- [ ] Environment-specific settings verified
- [ ] Analytics tracking codes updated
- [ ] Contact form endpoints configured
- [ ] Social media links current
- [ ] SSL certificates valid

## Build Process

### Automated Build Script

Use the deployment script for consistent builds:

```bash
# Full deployment with tests
./scripts/deploy.sh

# Build only (skip tests)
./scripts/deploy.sh --build-only

# Test only (no build)
./scripts/deploy.sh --test-only

# Clean build directory
./scripts/deploy.sh --clean
```

### Manual Build Process

If automated script is unavailable:

```bash
# Set environment
export HUGO_ENV=production
export NODE_ENV=production

# Clean previous build
rm -rf public/

# Build site
hugo --minify --gc --cleanDestinationDir

# Verify build
ls -la public/
```

### Build Configuration

The build process includes:

1. **Environment Setup**: Set appropriate environment variables
2. **Dependency Check**: Verify Hugo and Node.js versions
3. **Content Validation**: Check for required fields and formats
4. **Asset Processing**: Minify CSS/JS, optimize images
5. **Site Generation**: Generate static HTML files
6. **Post-Processing**: Create compressed versions, set permissions
7. **Validation**: Verify critical files and structure

## Deployment Workflows

### Development to Staging

**Trigger**: Content ready for review
**Process**:

1. **Prepare Content**:
   ```bash
   # Ensure all changes are committed
   git add .
   git commit -m "Content updates for staging"
   git push origin main
   ```

2. **Build for Staging**:
   ```bash
   node scripts/build-config.js build staging
   ```

3. **Deploy to Staging Server**:
   ```bash
   # Upload to staging server
   rsync -avz --delete public/ user@staging.swdclub.org:/var/www/staging/
   ```

4. **Verify Staging**:
   - Test all functionality
   - Review content with stakeholders
   - Check mobile responsiveness
   - Verify forms and interactive elements

### Staging to Production

**Trigger**: Staging approved for production
**Process**:

1. **Final Review**:
   - Confirm all staging tests passed
   - Verify production configuration
   - Check SSL certificates
   - Review analytics setup

2. **Build for Production**:
   ```bash
   node scripts/build-config.js build production
   ```

3. **Create Backup**:
   ```bash
   # Backup current production site
   ssh user@swdclub.org "tar -czf /backups/site-backup-$(date +%Y%m%d-%H%M%S).tar.gz /var/www/html/"
   ```

4. **Deploy to Production**:
   ```bash
   # Upload to production server
   rsync -avz --delete public/ user@swdclub.org:/var/www/html/
   ```

5. **Post-Deployment Tasks**:
   - Clear CDN cache if applicable
   - Update sitemap submission to search engines
   - Monitor error logs
   - Verify analytics tracking

### Emergency Deployment

For critical fixes that need immediate deployment:

1. **Hotfix Branch**:
   ```bash
   git checkout -b hotfix/critical-fix
   # Make necessary changes
   git commit -m "Critical fix: [description]"
   ```

2. **Fast-Track Testing**:
   - Build and test locally
   - Deploy to staging for quick verification
   - Get approval from authorized personnel

3. **Emergency Production Deploy**:
   ```bash
   # Build for production
   node scripts/build-config.js build production
   
   # Deploy immediately
   rsync -avz --delete public/ user@swdclub.org:/var/www/html/
   ```

4. **Post-Emergency Tasks**:
   - Monitor site closely
   - Document the issue and fix
   - Plan proper testing for future changes

## Post-Deployment Verification

### Automated Checks

Run verification script after deployment:

```bash
node scripts/verify-deployment.js production
```

### Manual Verification Checklist

**Functionality**:
- [ ] Homepage loads correctly
- [ ] Navigation works on all devices
- [ ] Search functionality works
- [ ] Contact forms submit properly
- [ ] All major pages load without errors

**Performance**:
- [ ] Page load times acceptable (< 3 seconds)
- [ ] Images load and display correctly
- [ ] CSS and JavaScript files load
- [ ] Mobile performance acceptable

**SEO and Analytics**:
- [ ] Meta tags present and correct
- [ ] Sitemap accessible
- [ ] Robots.txt configured properly
- [ ] Analytics tracking working
- [ ] Social media sharing works

**Security**:
- [ ] HTTPS working correctly
- [ ] Security headers present
- [ ] No mixed content warnings
- [ ] Forms use HTTPS

### Monitoring Setup

**Uptime Monitoring**:
- Set up monitoring service (e.g., Pingdom, UptimeRobot)
- Monitor key pages and functionality
- Configure alerts for downtime

**Performance Monitoring**:
- Use Google PageSpeed Insights
- Monitor Core Web Vitals
- Set up regular performance audits

**Error Monitoring**:
- Monitor server error logs
- Set up 404 error tracking
- Monitor form submission errors

## Rollback Procedures

### Immediate Rollback

If critical issues are discovered post-deployment:

1. **Restore from Backup**:
   ```bash
   # Connect to production server
   ssh user@swdclub.org
   
   # Stop web server (if necessary)
   sudo systemctl stop nginx
   
   # Restore from backup
   cd /var/www/
   tar -xzf /backups/site-backup-[timestamp].tar.gz
   
   # Restart web server
   sudo systemctl start nginx
   ```

2. **Verify Rollback**:
   - Test critical functionality
   - Check that issues are resolved
   - Monitor error logs

3. **Communication**:
   - Notify stakeholders of rollback
   - Document the issue
   - Plan fix for next deployment

### Partial Rollback

For issues affecting specific pages or features:

1. **Identify Affected Files**:
   ```bash
   # Compare current with backup
   diff -r /var/www/html/ /backups/previous-version/
   ```

2. **Selective Restore**:
   ```bash
   # Restore specific files or directories
   cp -r /backups/previous-version/specific-section/ /var/www/html/
   ```

3. **Test and Verify**:
   - Test affected functionality
   - Ensure no new issues introduced

## Monitoring and Maintenance

### Daily Monitoring

- Check uptime monitoring alerts
- Review error logs for issues
- Monitor site performance metrics
- Verify backup completion

### Weekly Maintenance

- Review analytics data
- Check for broken links
- Update content as needed
- Review security logs

### Monthly Maintenance

- Full site backup verification
- Performance audit
- Security scan
- Content audit and updates

### Quarterly Maintenance

- Review and update deployment procedures
- Test rollback procedures
- Update dependencies and tools
- Comprehensive security review

## Troubleshooting

### Common Deployment Issues

#### Build Failures

**Symptoms**: Hugo build fails with errors
**Causes**:
- Syntax errors in content files
- Missing required front matter
- Invalid configuration

**Solutions**:
1. Check Hugo build output for specific errors
2. Validate YAML front matter syntax
3. Test build locally before deployment
4. Review recent content changes

#### Deployment Upload Issues

**Symptoms**: Files don't upload or sync fails
**Causes**:
- Network connectivity issues
- Permission problems
- Disk space issues

**Solutions**:
1. Check network connectivity
2. Verify server permissions
3. Check available disk space
4. Use verbose mode for detailed error info

#### Site Not Loading

**Symptoms**: Website returns errors or doesn't load
**Causes**:
- Web server configuration issues
- File permission problems
- DNS issues

**Solutions**:
1. Check web server status and logs
2. Verify file permissions (644 for files, 755 for directories)
3. Test DNS resolution
4. Check SSL certificate validity

### Emergency Contacts

**Technical Issues**:
- Primary: [Technical Administrator Name] - [email] - [phone]
- Secondary: [Backup Administrator Name] - [email] - [phone]

**Content Issues**:
- Website Committee Chair - [email] - [phone]
- Club Secretary - [email] - [phone]

**Hosting Provider**:
- Provider: [Hosting Company Name]
- Support: [support email/phone]
- Account: [account details]

### Recovery Procedures

#### Complete Site Failure

1. **Immediate Response**:
   - Assess scope of failure
   - Notify stakeholders
   - Implement temporary solution if possible

2. **Recovery Steps**:
   - Restore from most recent backup
   - Verify restoration
   - Test all functionality
   - Monitor for stability

3. **Post-Recovery**:
   - Document incident
   - Review and improve procedures
   - Update backup and monitoring systems

#### Data Loss

1. **Assessment**:
   - Determine extent of data loss
   - Identify last known good backup
   - Assess recovery options

2. **Recovery**:
   - Restore from backup
   - Recreate lost content if necessary
   - Verify data integrity

3. **Prevention**:
   - Review backup procedures
   - Implement additional safeguards
   - Update recovery documentation

## Version Control and Change Management

### Git Workflow

```bash
# Feature development
git checkout -b feature/new-content
# Make changes
git add .
git commit -m "Add new breed information page"
git push origin feature/new-content

# Create pull request for review
# After approval, merge to main
git checkout main
git pull origin main
git merge feature/new-content
git push origin main
```

### Change Documentation

All deployments should be documented with:
- Date and time of deployment
- Changes included
- Person responsible
- Any issues encountered
- Rollback plan if needed

### Approval Process

**Content Changes**:
- Minor updates: Content manager approval
- Major changes: Committee review required
- Policy changes: Board approval required

**Technical Changes**:
- Bug fixes: Technical lead approval
- Feature additions: Committee review
- Infrastructure changes: Board approval

This document should be reviewed and updated quarterly to ensure accuracy and completeness.