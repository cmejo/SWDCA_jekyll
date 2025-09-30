# Content Management Guide
## Spanish Water Dog Club of America Website

This guide provides comprehensive instructions for managing and updating content on the Spanish Water Dog Club website.

## Table of Contents

1. [Getting Started](#getting-started)
2. [Content Structure](#content-structure)
3. [Adding New Content](#adding-new-content)
4. [Editing Existing Content](#editing-existing-content)
5. [Managing Images](#managing-images)
6. [Navigation and Menus](#navigation-and-menus)
7. [SEO Best Practices](#seo-best-practices)
8. [Publishing Workflow](#publishing-workflow)
9. [Troubleshooting](#troubleshooting)

## Getting Started

### Prerequisites

- Basic understanding of Markdown syntax
- Text editor (recommended: VS Code, Sublime Text, or similar)
- Git for version control (optional but recommended)
- Hugo static site generator installed

### File Structure

```
swdclub-website/
├── content/           # All website content
│   ├── breed/        # Breed information pages
│   ├── health/       # Health-related content
│   ├── training/     # Training resources
│   ├── membership/   # Membership information
│   ├── events/       # Club events
│   ├── breeders/     # Breeder directory
│   ├── resources/    # Documents and resources
│   └── contact/      # Contact information
├── static/           # Images, documents, and other assets
│   ├── img/         # Images
│   ├── documents/   # PDF files and documents
│   └── js/          # JavaScript files
├── layouts/          # HTML templates (advanced users)
└── config.yaml      # Site configuration
```

## Content Structure

### Front Matter

Every content file starts with front matter (metadata) between `---` markers:

```yaml
---
title: "Page Title"
description: "Brief description for SEO"
date: 2024-01-01
draft: false
type: "page"
weight: 10
menu:
  main:
    name: "Menu Name"
    weight: 10
---
```

### Common Front Matter Fields

- **title**: Page title (required)
- **description**: Meta description for SEO (recommended)
- **date**: Publication date
- **draft**: Set to `true` to hide from published site
- **type**: Content type (page, event, health, etc.)
- **weight**: Order in navigation (lower numbers appear first)
- **tags**: List of tags for categorization
- **categories**: List of categories

### Content Types

#### Standard Pages
```yaml
---
title: "Page Title"
description: "Page description"
date: 2024-01-01
type: "page"
---
```

#### Events
```yaml
---
title: "Event Name"
description: "Event description"
date: 2024-01-01
event_date: 2024-06-15
location: "Event Location"
type: "event"
categories: ["shows", "training"]
tags: ["conformation", "agility"]
---
```

#### Health Information
```yaml
---
title: "Health Topic"
description: "Health information description"
date: 2024-01-01
type: "health"
health_topic: "Hip Dysplasia"
condition_type: "Orthopedic"
testing_available: true
---
```

#### Breeder Listings
```yaml
---
title: "Breeder Name"
description: "Breeder information"
date: 2024-01-01
type: "breeder"
location: "City, State"
contact_email: "breeder@example.com"
website: "https://breeder-website.com"
akc_member: true
---
```

## Adding New Content

### 1. Create New File

Create a new `.md` file in the appropriate content directory:

```bash
# For a new breed information page
touch content/breed/new-topic.md

# For a new event
touch content/events/2024-spring-specialty.md

# For a new health article
touch content/health/new-condition.md
```

### 2. Add Front Matter

Start your file with appropriate front matter:

```yaml
---
title: "Your Page Title"
description: "Brief description for search engines"
date: 2024-01-01
draft: false
type: "page"
---
```

### 3. Write Content

Use Markdown syntax for formatting:

```markdown
# Main Heading

## Subheading

This is a paragraph with **bold text** and *italic text*.

### Lists

- Bullet point 1
- Bullet point 2
- Bullet point 3

1. Numbered item 1
2. Numbered item 2
3. Numbered item 3

### Links

[Link text](https://example.com)

### Images

![Alt text](/img/image-name.jpg)
```

## Editing Existing Content

### 1. Locate the File

Find the content file you want to edit in the `content/` directory.

### 2. Edit the Content

Open the file in your text editor and make changes to:
- Front matter (metadata)
- Markdown content
- Images and links

### 3. Preview Changes

Run the development server to preview changes:

```bash
hugo server -D
```

Visit `http://localhost:1313` to see your changes.

## Managing Images

### Image Guidelines

- **Format**: Use JPEG for photos, PNG for graphics with transparency
- **Size**: Optimize images for web (typically under 500KB)
- **Naming**: Use descriptive, lowercase names with hyphens
- **Alt Text**: Always provide descriptive alt text for accessibility

### Adding Images

1. **Upload Image**: Place image files in `static/img/` directory
2. **Reference in Content**: Use relative paths in Markdown

```markdown
![Spanish Water Dog at water work](/img/swd-water-work.jpg)
```

### Image Optimization

Before uploading images:
- Resize to appropriate dimensions (max 1920px width for full-width images)
- Compress using tools like TinyPNG or ImageOptim
- Use descriptive filenames

## Navigation and Menus

### Main Navigation

Edit the main navigation in `config.yaml`:

```yaml
menu:
  main:
    - name: "About the Breed"
      url: "/breed/"
      weight: 2
    - name: "Health"
      url: "/health/"
      weight: 3
```

### Page-Specific Menu Items

Add menu items in individual page front matter:

```yaml
---
title: "Breed Standard"
menu:
  breed:
    name: "Breed Standard"
    weight: 1
---
```

## SEO Best Practices

### Title Tags
- Keep titles under 60 characters
- Include relevant keywords
- Make titles descriptive and unique

### Meta Descriptions
- Keep descriptions under 160 characters
- Include relevant keywords naturally
- Write compelling descriptions that encourage clicks

### URL Structure
- Use descriptive, lowercase URLs
- Separate words with hyphens
- Keep URLs concise and readable

### Content Optimization
- Use headings (H1, H2, H3) to structure content
- Include relevant keywords naturally
- Write for humans first, search engines second
- Add alt text to all images

## Publishing Workflow

### Development Process

1. **Create/Edit Content**: Make changes in development environment
2. **Preview**: Use `hugo server -D` to preview changes
3. **Test**: Verify all links, images, and functionality work
4. **Review**: Have content reviewed by appropriate club members

### Deployment Process

1. **Build Site**: Run deployment script
   ```bash
   ./scripts/deploy.sh
   ```

2. **Test Build**: Verify the built site works correctly

3. **Upload**: Upload contents of `public/` directory to web server

4. **Verify**: Test the live site thoroughly

### Content Review Checklist

Before publishing new content:

- [ ] Spelling and grammar checked
- [ ] All links work correctly
- [ ] Images display properly with alt text
- [ ] SEO title and description are optimized
- [ ] Content follows club guidelines and policies
- [ ] Mobile display looks correct
- [ ] Navigation works properly

## Troubleshooting

### Common Issues

#### Hugo Build Errors

**Problem**: Site won't build
**Solution**: 
- Check for syntax errors in front matter
- Ensure all required fields are present
- Verify file encoding is UTF-8

#### Images Not Displaying

**Problem**: Images don't show on the site
**Solution**:
- Check file path is correct (case-sensitive)
- Ensure image is in `static/img/` directory
- Verify image file isn't corrupted

#### Navigation Issues

**Problem**: Page doesn't appear in navigation
**Solution**:
- Check menu configuration in front matter
- Verify weight values are set correctly
- Ensure page isn't marked as draft

#### Formatting Problems

**Problem**: Markdown not rendering correctly
**Solution**:
- Check Markdown syntax
- Ensure proper spacing around headings and lists
- Verify front matter is properly formatted

### Getting Help

1. **Documentation**: Refer to Hugo documentation at https://gohugo.io/documentation/
2. **Club Resources**: Contact the website committee
3. **Technical Support**: Reach out to the technical administrator

### Emergency Procedures

If the website goes down or has critical issues:

1. **Immediate**: Restore from the most recent backup
2. **Investigate**: Identify the cause of the issue
3. **Fix**: Apply appropriate fixes
4. **Test**: Thoroughly test the restored site
5. **Document**: Record the issue and resolution for future reference

## Content Guidelines

### Writing Style

- Use clear, concise language
- Write in active voice when possible
- Maintain consistent tone throughout the site
- Follow AP style guide for formatting

### Club-Specific Guidelines

- Always refer to the breed as "Spanish Water Dog" (not SWD) on first mention
- Include appropriate disclaimers for health information
- Ensure breeder listings meet club standards
- Follow club policies for event announcements

### Legal Considerations

- Obtain permission for any copyrighted content
- Include proper attribution for photos and articles
- Ensure compliance with AKC guidelines
- Respect privacy in member information

## Maintenance Schedule

### Regular Tasks

**Weekly**:
- Review and update event listings
- Check for broken links
- Monitor site performance

**Monthly**:
- Update member directory (if applicable)
- Review and refresh content
- Check SEO performance

**Quarterly**:
- Full content audit
- Update contact information
- Review and update policies

**Annually**:
- Complete site backup
- Review and update design
- Assess and update functionality

This guide should be updated regularly to reflect changes in procedures and best practices.