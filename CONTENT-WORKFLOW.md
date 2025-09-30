# Content Review and Approval Workflow

This document outlines the content management workflow for the Spanish Water Dog Club of America website, including content validation, review processes, and quality assurance procedures.

## Overview

The website uses Hugo static site generator with a Git-based workflow for content management. All content is stored in Markdown files with YAML front matter, ensuring version control and collaborative editing capabilities.

## Content Types

### 1. Page Content
- **Location**: `content/` directory
- **Format**: Markdown (.md) files
- **Structure**: YAML front matter + Markdown content
- **Examples**: Breed information, health resources, training guides

### 2. Event Content
- **Location**: `content/events/`
- **Archetype**: `archetypes/event.md`
- **Required Fields**: title, date, event_date, location, type
- **Categories**: shows, training, social, educational

### 3. Breeder Listings
- **Location**: `content/breeders/`
- **Archetype**: `archetypes/breeder.md`
- **Required Fields**: title, location, contact_email, akc_member
- **Validation**: Contact information, AKC membership status

### 4. Health Information
- **Location**: `content/health/`
- **Archetype**: `archetypes/health.md`
- **Required Fields**: title, health_category, testing_requirements
- **Validation**: Medical accuracy, current guidelines

## Content Validation Process

### Automated Validation

The website includes automated content validation through JavaScript (`content-validation.js`) that checks:

#### Technical Validation
- [ ] Page title exists and is 30-60 characters
- [ ] Meta description exists and is 120-160 characters
- [ ] H1 heading exists and is unique
- [ ] Heading hierarchy is logical (no skipped levels)
- [ ] All images have alt text
- [ ] All links are functional
- [ ] External links have proper attributes (target="_blank", rel="noopener")

#### SEO Validation
- [ ] Open Graph tags are present
- [ ] Twitter Card tags are present
- [ ] Canonical URL is set
- [ ] Structured data (JSON-LD) is valid
- [ ] Meta robots tag is appropriate

#### Accessibility Validation
- [ ] Skip navigation links exist
- [ ] Form inputs have proper labels
- [ ] Color contrast meets WCAG guidelines
- [ ] Images have descriptive alt text
- [ ] Keyboard navigation is functional

#### Content Quality
- [ ] Content length is appropriate (200+ words)
- [ ] No excessive keyword repetition
- [ ] Proper paragraph structure
- [ ] No broken internal links
- [ ] Images are optimized for web

### Manual Validation Checklist

#### Content Accuracy
- [ ] Breed information matches AKC standards
- [ ] Health information is current and accurate
- [ ] Event details are correct (dates, locations, contacts)
- [ ] Breeder information is verified and current
- [ ] Contact information is up-to-date

#### Editorial Quality
- [ ] Grammar and spelling are correct
- [ ] Tone matches club voice and style
- [ ] Content is appropriate for target audience
- [ ] Information is complete and helpful
- [ ] Links to relevant internal and external resources

#### Legal and Ethical Compliance
- [ ] No copyright violations
- [ ] Proper attribution for images and content
- [ ] Privacy policy compliance
- [ ] AKC guidelines adherence
- [ ] Club bylaws compliance

## Workflow Steps

### 1. Content Creation

#### New Content
1. **Create Branch**: Create a new Git branch for the content
   ```bash
   git checkout -b content/new-article-name
   ```

2. **Use Archetype**: Generate content using appropriate archetype
   ```bash
   hugo new events/new-event.md
   hugo new breeders/new-breeder.md
   hugo new health/new-health-topic.md
   ```

3. **Write Content**: Follow content guidelines and style guide

4. **Add Media**: Optimize and add images to `static/img/` directory

#### Content Updates
1. **Create Branch**: Create branch for updates
   ```bash
   git checkout -b update/page-name
   ```

2. **Edit Content**: Make necessary changes to existing files

3. **Update Metadata**: Ensure front matter is current

### 2. Content Review

#### Self-Review Checklist

**Automated Validation**
- [ ] Run content validation: `npm run validate`
- [ ] Run link checking: `npm run lint:links`
- [ ] Run image optimization check: `npm run lint:images`
- [ ] Run full QA suite: `npm run qa:full`
- [ ] Check browser validation (`?validate=true` in URL)

**Manual Testing**
- [ ] Check content in local development server
- [ ] Verify all links work (internal and external)
- [ ] Test responsive design on mobile/tablet
- [ ] Check image loading and optimization
- [ ] Validate front matter syntax and required fields
- [ ] Test accessibility with keyboard navigation
- [ ] Verify SEO meta tags are present and correct

**Content Quality**
- [ ] Spelling and grammar check
- [ ] Content matches club style guide
- [ ] All required information is present
- [ ] Images have descriptive alt text
- [ ] Links open appropriately (internal vs external)
- [ ] Contact information is current and accurate

#### Peer Review Process
1. **Submit Pull Request**: Create PR with detailed description
2. **Assign Reviewers**: Assign appropriate club members
3. **Review Criteria**:
   - Content accuracy
   - Editorial quality
   - Technical compliance
   - Brand consistency

#### Review Roles
- **Content Editor**: Reviews for accuracy and editorial quality
- **Technical Reviewer**: Validates technical implementation
- **Club Officer**: Approves official club information
- **Webmaster**: Final technical approval

### 3. Content Approval

#### Approval Levels

**Level 1 - Minor Updates**
- Typo corrections
- Link updates
- Image replacements
- **Approver**: Content Editor

**Level 2 - Content Changes**
- New articles
- Significant edits
- Event additions
- **Approver**: Club Officer + Content Editor

**Level 3 - Structural Changes**
- New sections
- Navigation changes
- Policy updates
- **Approver**: Board approval required

#### Approval Process
1. **Review Comments**: Address all reviewer feedback
2. **Update Content**: Make required changes
3. **Re-review**: Submit for final approval
4. **Merge**: Approved content is merged to main branch
5. **Deploy**: Automatic deployment to live site

### 4. Quality Assurance

#### Pre-Deployment Testing
- [ ] Local build successful
- [ ] All validation checks pass
- [ ] Cross-browser testing
- [ ] Mobile responsiveness
- [ ] Performance check
- [ ] Accessibility audit

#### Post-Deployment Verification
- [ ] Content displays correctly
- [ ] All links functional
- [ ] Images load properly
- [ ] SEO tags correct
- [ ] Analytics tracking works
- [ ] Search functionality updated

## Content Guidelines

### Writing Style
- **Tone**: Professional, friendly, informative
- **Voice**: Active voice preferred
- **Length**: Minimum 200 words for main content
- **Structure**: Use headings, bullet points, and short paragraphs

### Image Guidelines
- **Format**: JPEG for photos, PNG for graphics, WebP when supported
- **Size**: Maximum 1920px width, optimized for web
- **Alt Text**: Descriptive, specific to content
- **File Names**: Descriptive, SEO-friendly

### SEO Guidelines
- **Keywords**: Natural integration, no stuffing
- **Meta Descriptions**: Unique, compelling, 120-160 characters
- **Headings**: Logical hierarchy, include keywords
- **Internal Links**: Link to relevant internal content

## Tools and Resources

### Development Tools
- **Hugo**: Static site generator
- **Git**: Version control
- **VS Code**: Recommended editor with Hugo extensions
- **Node.js**: Required for validation scripts
- **ImageOptim**: Image optimization

### Validation Tools
- **Content Validator**: `scripts/validate-content.js` - Validates front matter and content quality
- **Link Checker**: `scripts/check-links.js` - Validates internal and external links
- **Image Checker**: `scripts/check-images.js` - Validates image optimization and references
- **Built-in Browser Validator**: `content-validation.js` - Real-time validation in browser
- **QA Dashboard**: `qa-dashboard.js` - Unified quality assurance interface
- **Lighthouse**: Performance and SEO auditing
- **WAVE**: Accessibility testing
- **HTML Validator**: W3C markup validation

### Automated Validation Commands
```bash
# Install dependencies
npm install

# Run all validations
npm run qa:full

# Individual validation commands
npm run validate          # Content and front matter validation
npm run lint:links        # Link checking
npm run lint:images       # Image optimization check

# Build with validation
npm run build:validate    # Validate before building
npm run dev:validate      # Validate before starting dev server
```

### Content Resources
- **AKC Breed Standards**: Official breed information
- **Club Bylaws**: Governance and policy reference
- **Style Guide**: Brand voice and visual guidelines
- **Image Library**: Approved club and breed photos

## Maintenance Schedule

### Regular Reviews
- **Monthly**: Review all event listings
- **Quarterly**: Update breeder directory
- **Bi-annually**: Review health information
- **Annually**: Complete site audit and content refresh

### Automated Monitoring
- **Daily**: Broken link checking
- **Weekly**: Performance monitoring
- **Monthly**: SEO audit
- **Quarterly**: Accessibility audit

## Emergency Procedures

### Urgent Content Updates
1. **Immediate Changes**: Critical information updates
2. **Hotfix Branch**: Create emergency branch
3. **Expedited Review**: Fast-track approval process
4. **Direct Deploy**: Deploy without full review cycle
5. **Post-Deploy Review**: Complete full review after deployment

### Content Issues
1. **Identify Problem**: Report content issues immediately
2. **Assess Impact**: Determine severity and scope
3. **Implement Fix**: Apply appropriate solution
4. **Document Issue**: Record for future prevention
5. **Review Process**: Update workflow if needed

## Contact Information

### Content Team
- **Webmaster**: [email] - Technical issues and deployment
- **Content Editor**: [email] - Editorial and content quality
- **Club Secretary**: [email] - Official club information
- **Health Committee**: [email] - Health-related content

### Support Resources
- **Hugo Documentation**: https://gohugo.io/documentation/
- **Git Workflow Guide**: [internal link]
- **Style Guide**: [internal link]
- **Emergency Contacts**: [internal document]

---

*This workflow document should be reviewed and updated annually or as needed to reflect changes in technology, club procedures, or content management needs.*