# Content Archetype Guide

This guide explains how to use the content archetypes for the Spanish Water Dog Club website. Each archetype provides a template with required and optional fields to ensure consistent, complete content.

## Available Archetypes

### 1. Breed Information (`breed.md`)
Use for pages about breed characteristics, standards, and general breed information.

**Required Fields:**
- `breed_name`: Official breed name
- `origin_country`: Country of origin
- `akc_group`: AKC group classification
- `size_category`: Size category (Small, Medium, Large)
- `coat_type`: Coat type description
- `colors`: List of accepted colors
- `temperament`: List of temperament traits
- `exercise_needs`: Exercise requirements level
- `grooming_needs`: Grooming requirements level
- `keywords`: SEO keywords
- `featured_image`: Representative breed image

**Usage:**
```bash
hugo new breed/new-breed-info.md
```

### 2. Events (`event.md`)
Use for club events, shows, training sessions, and meetings.

**Required Fields:**
- `event_date`: Event start date (YYYY-MM-DD)
- `location`: City, State or general location
- `venue`: Specific venue name
- `event_type`: Type of event (Show, Training, Meeting, Social)
- `contact_email`: Contact email for inquiries
- `categories`: Event categories for filtering
- `keywords`: SEO keywords
- `featured_image`: Event promotional image

**Usage:**
```bash
hugo new events/2024-specialty-show.md
```

### 3. Health Information (`health.md`)
Use for health topics, conditions, testing information, and medical resources.

**Required Fields:**
- `health_topic`: Main health topic or condition name
- `condition_type`: Type of condition (Genetic, Environmental, Infectious)
- `severity`: Severity level (Mild, Moderate, Severe, Variable)
- `affected_breeds`: List of breeds affected
- `categories`: Health categories for filtering
- `keywords`: SEO keywords

**Usage:**
```bash
hugo new health/hip-dysplasia.md
```

### 4. Breeder Directory (`breeder.md`)
Use for breeder listings and profiles.

**Required Fields:**
- `breeder_name`: Breeder's full name
- `location`: City, State format
- `contact_email`: Primary contact email
- `breeding_philosophy`: Brief description of breeding approach
- `categories`: Breeder categories
- `regions`: Geographic regions for filtering
- `keywords`: SEO keywords
- `featured_image`: Breeder or kennel photo

**Usage:**
```bash
hugo new breeders/smith-kennel.md
```

### 5. Training Resources (`training.md`)
Use for training guides, tips, and educational content.

**Required Fields:**
- `training_level`: Level (Beginner, Intermediate, Advanced)
- `age_group`: Appropriate age range
- `difficulty`: Difficulty level (Easy, Moderate, Challenging)
- `training_method`: Training approach used
- `categories`: Training categories for filtering
- `keywords`: SEO keywords
- `featured_image`: Training demonstration image

**Usage:**
```bash
hugo new training/basic-obedience.md
```

### 6. Membership Information (`membership.md`)
Use for membership types, benefits, and application information.

**Required Fields:**
- `membership_type`: Type of membership
- `annual_dues`: Annual membership cost
- `eligibility_requirements`: List of requirements to join
- `benefits`: List of membership benefits
- `categories`: Membership categories
- `keywords`: SEO keywords
- `featured_image`: Membership-related image

**Usage:**
```bash
hugo new membership/regular-membership.md
```

### 7. Resources (`resource.md`)
Use for downloadable resources, links, and reference materials.

**Required Fields:**
- `resource_type`: Type of resource (Document, Link, Video, Book)
- `target_audience`: Who the resource is for
- `categories`: Resource categories for filtering
- `keywords`: SEO keywords
- `featured_image`: Resource thumbnail or representative image

**Usage:**
```bash
hugo new resources/breed-standard-document.md
```

## Content Validation

### Validation Flags
Each archetype includes validation flags (fields starting with `_`) to help track completion:

- `_content_complete`: Main content is finished
- `_seo_complete`: SEO elements are complete
- `_[specific]_complete`: Content-specific completion flags

Set these to `true` as you complete each section.

### Validation Checklist Shortcode
Use the validation checklist shortcode in your content to display a completion checklist:

```markdown
{{< validation-checklist type="breed" >}}
```

Available types: `breed`, `event`, `health`, `breeder`, `training`, `membership`, `resource`, `default`

### Required vs Optional Fields
- **Required fields** are marked with `# REQUIRED:` comments and must be completed
- **Optional fields** can be left empty if not applicable
- **Categories and keywords** are required for all content types for proper organization and SEO

## Best Practices

### 1. SEO Optimization
- Always fill in `keywords` with relevant search terms
- Write descriptive `meta_description` for better search results
- Use descriptive, keyword-rich titles
- Include `featured_image` for social media sharing

### 2. Content Organization
- Assign appropriate `categories` for filtering and organization
- Use consistent `tags` across related content
- Set appropriate `weight` values for menu ordering

### 3. Accessibility
- Provide alt text for all images
- Use descriptive link text
- Structure content with proper headings
- Include contact information where relevant

### 4. Content Quality
- Complete all required fields before publishing
- Use the validation checklist to ensure completeness
- Review content for accuracy and clarity
- Include relevant cross-references to related content

## Troubleshooting

### Common Issues

1. **Missing Required Fields**: Check the validation checklist and ensure all required fields are completed
2. **SEO Problems**: Verify keywords, meta descriptions, and featured images are set
3. **Navigation Issues**: Check menu configuration and weight values
4. **Image Problems**: Ensure image paths are correct and images exist in the static folder

### Getting Help

If you encounter issues with the archetypes or need assistance with content creation:

1. Review this guide and the archetype comments
2. Check existing content for examples
3. Contact the website administrator
4. Refer to Hugo documentation for advanced features

## Content Workflow

### Recommended Process

1. **Create New Content**: Use `hugo new` with appropriate archetype
2. **Fill Required Fields**: Complete all fields marked as required
3. **Add Content**: Write the main content sections
4. **Review Checklist**: Use validation checklist shortcode to verify completion
5. **Test Locally**: Preview content with `hugo server`
6. **Set Draft Status**: Change `draft: false` when ready to publish
7. **Submit for Review**: Follow your content review process

### Content Review

Before publishing, ensure:
- All required fields are completed
- Content is accurate and up-to-date
- Images are optimized and properly attributed
- Links work correctly
- Content follows club guidelines and tone

This archetype system ensures consistent, complete, and well-organized content across the Spanish Water Dog Club website.