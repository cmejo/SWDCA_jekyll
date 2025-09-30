# Content Validation and Quality Assurance System

This document describes the comprehensive content validation and quality assurance system implemented for the Spanish Water Dog Club of America website.

## Overview

The validation system ensures content quality, accessibility, SEO compliance, and technical correctness through automated checks and manual review processes. It includes both build-time validation scripts and real-time browser-based validation tools.

## Validation Components

### 1. Content Validation (`scripts/validate-content.js`)

Validates Hugo content files for:
- **Front Matter Validation**: Required fields, proper YAML syntax, field formats
- **Content Type Validation**: Type-specific requirements (events, breeders, health, etc.)
- **Content Quality**: Word count, placeholder content, broken shortcodes
- **Content Freshness**: Outdated content detection
- **Structural Validation**: Directory structure, archetype compliance

#### Usage
```bash
npm run validate
```

#### Content Type Requirements

**Events**
- Required fields: `title`, `date`, `event_date`, `location`
- Validation: Future event dates, contact information presence
- Recommendations: Registration information

**Breeders**
- Required fields: `title`, `date`, `contact_email`, `location`, `akc_member`
- Validation: Email format, required topics (breeding, health testing, experience)
- Recommendations: Puppy information

**Health Content**
- Required fields: `title`, `date`, `health_category`
- Validation: Veterinary disclaimers, content freshness
- Recommendations: Testing information, current guidelines

**Breed Information**
- Validation: Essential topics (temperament, size, coat, exercise, training)
- Requirements: AKC standard references

### 2. Link Validation (`scripts/check-links.js`)

Validates all links in content files:
- **Internal Links**: Checks if target content files exist
- **External Links**: HTTP requests to verify accessibility
- **Anchor Links**: Basic validation (enhanced validation requires built HTML)
- **Link Classification**: Categorizes links by type and domain

#### Usage
```bash
npm run lint:links
```

#### Features
- Concurrent checking with rate limiting
- Retry logic for failed requests
- Comprehensive reporting with failure reasons
- Support for both markdown and HTML links

### 3. Image Validation (`scripts/check-images.js`)

Validates image usage and optimization:
- **Image References**: Checks if referenced images exist
- **File Size Analysis**: Identifies oversized images
- **Format Optimization**: Recommends better formats (WebP, etc.)
- **Naming Conventions**: Validates SEO-friendly naming
- **Alt Text Validation**: Ensures accessibility compliance
- **Unused Image Detection**: Identifies potentially unused images

#### Usage
```bash
npm run lint:images
```

#### Optimization Limits
- Maximum file size: 500KB
- Maximum dimensions: 1920x1080
- Total size limit: 5MB
- Recommended formats: JPEG, PNG, WebP, SVG

### 4. Browser-Based Validation (`static/js/content-validation.js`)

Real-time validation in the browser:
- **SEO Validation**: Meta tags, structured data, Open Graph
- **Accessibility Validation**: ARIA labels, keyboard navigation, color contrast
- **Performance Validation**: Load times, resource sizes
- **Content Structure**: Heading hierarchy, content length
- **Link Testing**: Real-time link checking

#### Usage
Add `?validate=true` to any URL or run in localhost environment.

### 5. QA Dashboard (`static/js/qa-dashboard.js`)

Unified quality assurance interface:
- **Comprehensive Overview**: All validation results in one place
- **Interactive Interface**: Expandable sections, detailed reports
- **Export Functionality**: JSON reports for documentation
- **Visual Indicators**: Color-coded status and scoring
- **Mobile Responsive**: Works on all device sizes

#### Usage
Available automatically in development environment or with `?qa=true` parameter.

### 6. Validation Status Shortcode (`layouts/shortcodes/validation-status.html`)

Embeddable validation widget for pages:
- **Real-time Status**: Live validation results
- **Compact Interface**: Minimal screen space usage
- **Export Reports**: Download validation results
- **Development Only**: Only shows in development environment

#### Usage
```markdown
{{< validation-status >}}
```

## Automated Workflows

### GitHub Actions (`/.github/workflows/content-validation.yml`)

Automated validation on:
- Push to main/develop branches
- Pull requests to main branch
- Changes to content, static files, or configuration

#### Workflow Steps
1. **Content Validation**: Front matter and content quality checks
2. **Link Checking**: Internal and external link validation
3. **Image Optimization**: Image analysis and optimization checks
4. **Hugo Build**: Verify site builds without errors
5. **Lighthouse Audit**: Performance, accessibility, SEO, and best practices
6. **Report Generation**: Automated PR comments with results

### Lighthouse Configuration (`.lighthouserc.json`)

Performance benchmarks:
- Performance: 80% minimum
- Accessibility: 90% minimum
- Best Practices: 90% minimum
- SEO: 90% minimum

## Package Scripts

```json
{
  "validate": "node scripts/validate-content.js",
  "lint:links": "node scripts/check-links.js", 
  "lint:images": "node scripts/check-images.js",
  "qa:full": "npm run validate && npm run lint:links && npm run lint:images",
  "build:validate": "npm run validate && hugo --minify",
  "dev:validate": "npm run validate && hugo server -D"
}
```

## Installation and Setup

### Prerequisites
- Node.js 14+ 
- Hugo (latest version)
- Git

### Installation
```bash
# Install dependencies
npm install

# Run initial validation
npm run qa:full
```

### Development Workflow
```bash
# Start development with validation
npm run dev:validate

# Build with validation
npm run build:validate

# Run specific validations
npm run validate        # Content validation only
npm run lint:links      # Link checking only  
npm run lint:images     # Image optimization only
```

## Configuration

### Content Validation Settings

Edit `scripts/validate-content.js` to customize:
- Required fields per content type
- Validation rules and thresholds
- Content quality metrics
- Error/warning classifications

### Link Checking Settings

Edit `scripts/check-links.js` to customize:
- Request timeout values
- Retry logic parameters
- Concurrent request limits
- External link checking behavior

### Image Optimization Settings

Edit `scripts/check-images.js` to customize:
- File size limits
- Dimension thresholds
- Format recommendations
- Naming convention rules

## Validation Reports

### JSON Reports

All validation tools generate detailed JSON reports:
- `validation-report.json`: Content validation results
- `link-check-report.json`: Link checking results  
- `image-optimization-report.json`: Image analysis results

### Report Structure
```json
{
  "timestamp": "2024-01-01T00:00:00.000Z",
  "summary": {
    "score": 95,
    "errors": 0,
    "warnings": 2,
    "info": 5
  },
  "details": {
    "errors": [],
    "warnings": [...],
    "info": [...]
  }
}
```

## Integration with Content Workflow

### Pre-Commit Validation
Add to `.git/hooks/pre-commit`:
```bash
#!/bin/sh
npm run validate
```

### CI/CD Integration
The validation system integrates with:
- GitHub Actions (included)
- GitLab CI/CD
- Jenkins
- Any CI system supporting Node.js

### Editor Integration
Recommended VS Code extensions:
- Hugo Language and Syntax Support
- YAML
- Markdown All in One
- Code Spell Checker

## Troubleshooting

### Common Issues

**Validation Script Fails**
- Ensure Node.js dependencies are installed: `npm install`
- Check file permissions on script files
- Verify content directory structure

**Link Checking Timeouts**
- Increase timeout values in `check-links.js`
- Check network connectivity
- Some external sites may block automated requests

**Image Validation Errors**
- Ensure image files exist in `static/img/` directory
- Check file path references in content
- Verify image file permissions

**Hugo Build Failures**
- Run `hugo --verbose` for detailed error messages
- Check YAML front matter syntax
- Verify theme and configuration compatibility

### Debug Mode

Enable debug output:
```bash
DEBUG=true npm run validate
VERBOSE=true npm run lint:links
```

## Best Practices

### Content Creation
1. Always use appropriate archetypes
2. Fill all required front matter fields
3. Use descriptive, SEO-friendly filenames
4. Include alt text for all images
5. Test links before publishing

### Image Optimization
1. Resize images to appropriate dimensions
2. Use WebP format when possible
3. Compress images before upload
4. Use descriptive filenames
5. Include proper alt text

### Link Management
1. Prefer relative links for internal content
2. Use descriptive link text
3. Open external links in new tabs
4. Regularly check for broken links
5. Update outdated external references

### Quality Assurance
1. Run validation before committing
2. Address all errors before publishing
3. Review warnings and recommendations
4. Test on multiple devices and browsers
5. Monitor performance metrics

## Support and Maintenance

### Regular Maintenance Tasks
- Monthly: Review and update external links
- Quarterly: Audit image optimization
- Bi-annually: Update validation rules
- Annually: Review and update documentation

### Getting Help
- Check validation reports for specific issues
- Review this documentation for configuration options
- Check GitHub Issues for known problems
- Contact the development team for technical support

---

*This validation system ensures the Spanish Water Dog Club website maintains high standards for content quality, accessibility, performance, and user experience.*