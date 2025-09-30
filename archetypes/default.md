---
title: "{{ replace .File.ContentBaseName "-" " | title }}"
description: "{{ .Site.Params.description }}"
date: {{ .Date }}
draft: true
type: "page"
layout: "default"

# Content validation flags
_content_complete: false # Set to true when main content is complete
_seo_complete: false # Set to true when SEO elements are complete

# Content categorization (recommended for organization)
categories: [] # Page categories for filtering
tags: [] # Content tags

# SEO and social (required for discoverability)
keywords: [] # REQUIRED: SEO keywords related to page content
featured_image: "" # Featured image for the page
og_image: "" # Social media sharing image
meta_description: "" # Custom meta description for SEO

# Navigation
weight: 10 # Order in navigation menus
---

## Content

Add your content here.

**Validation Checklist:**
- [ ] Page title is descriptive and clear
- [ ] Content is complete and informative
- [ ] Categories are assigned (if applicable)
- [ ] SEO keywords are added
- [ ] Meta description is written
- [ ] Featured image is provided (if applicable)

## Additional Sections

Add additional content sections as needed for your page.