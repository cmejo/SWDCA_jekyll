---
title: "{{ replace .File.ContentBaseName "-" " | title }}"
description: "{{ .Site.Params.description }}"
date: {{ .Date }}
draft: true
type: "health"
layout: "health"

# Required health-specific fields
health_topic: "" # REQUIRED: Main health topic or condition name
condition_type: "" # REQUIRED: Type of condition (e.g., "Genetic", "Environmental", "Infectious")
severity: "" # REQUIRED: Severity level (e.g., "Mild", "Moderate", "Severe", "Variable")
affected_breeds: [] # REQUIRED: List of breeds affected (include "Spanish Water Dog")

# Optional health fields
age_of_onset: "" # When condition typically appears
inheritance_pattern: "" # Genetic inheritance pattern
testing_available: false
test_type: ""
testing_labs: []
recommended_frequency: ""
prevalence: "" # How common the condition is

# Medical information
symptoms: [] # List of symptoms
diagnosis_methods: [] # How condition is diagnosed
treatment_options: [] # Available treatments
prevention_measures: [] # Prevention strategies
prognosis: "" # Expected outcome

# Research and resources
research_status: "" # Current research status
related_conditions: [] # Related health conditions
external_resources: [] # Links to additional resources
veterinary_specialists: [] # Types of specialists who treat this

# Content validation flags
_medical_info_complete: false # Set to true when medical information is complete
_testing_info_complete: false # Set to true when testing information is complete
_resources_complete: false # Set to true when resources and references are complete

# Content categorization (required for organization)
categories: [] # REQUIRED: Health categories for filtering
tags: []
health_categories: [] # Specific health topic tags
body_systems: [] # Affected body systems

# SEO and social (required for discoverability)
keywords: [] # REQUIRED: SEO keywords related to health topic
featured_image: "" # Health-related image (diagrams, etc.)
og_image: "" # Social media sharing image
meta_description: "" # Custom meta description for SEO

# Navigation
menu:
  health:
    name: "{{ replace .File.ContentBaseName "-" " | title }}"
    weight: 10

weight: 10
---

## Overview

Brief overview of the health topic or condition.

**Validation Checklist:**
- [ ] Health topic is clearly defined
- [ ] Condition type is specified
- [ ] Severity level is indicated
- [ ] Affected breeds are listed
- [ ] Symptoms are documented
- [ ] Testing information is provided (if available)
- [ ] Categories are assigned
- [ ] Keywords are added

## Description

Detailed description of the condition, its causes, and how it affects Spanish Water Dogs.

### Prevalence
{{ if .Params.prevalence }}
This condition occurs in {{ .Params.prevalence }} of Spanish Water Dogs.
{{ else }}
Prevalence information to be added.
{{ end }}

### Affected Breeds
{{ range .Params.affected_breeds }}
- {{ . }}
{{ end }}

{{ if .Params.inheritance_pattern }}
### Inheritance Pattern
{{ .Params.inheritance_pattern }}
{{ end }}

## Symptoms and Signs

### Early Signs
{{ if .Params.symptoms }}
{{ range .Params.symptoms }}
- {{ . }}
{{ end }}
{{ else }}
- List early warning signs
{{ end }}

### Progressive Symptoms
- List symptoms as condition progresses

### When to Seek Veterinary Care
- Guidelines for when to contact a veterinarian

## Diagnosis

### Diagnostic Methods
{{ if .Params.diagnosis_methods }}
{{ range .Params.diagnosis_methods }}
- {{ . }}
{{ end }}
{{ else }}
Description of how this condition is diagnosed.
{{ end }}

{{ if .Params.testing_available }}
### Testing Information
- **Test type:** {{ .Params.test_type }}
- **Testing labs:** {{ delimit .Params.testing_labs ", " }}
- **Recommended frequency:** {{ .Params.recommended_frequency }}
{{ else }}
### Testing Information
No specific tests currently available for this condition.
{{ end }}

## Treatment and Management

### Treatment Options
{{ if .Params.treatment_options }}
{{ range .Params.treatment_options }}
- {{ . }}
{{ end }}
{{ else }}
Available treatment approaches and their effectiveness.
{{ end }}

### Management Strategies
Long-term management and care strategies.

### Prognosis
{{ if .Params.prognosis }}
{{ .Params.prognosis }}
{{ else }}
Expected outcome and long-term prognosis information.
{{ end }}

## Prevention

### Breeding Considerations
{{ if .Params.prevention_measures }}
{{ range .Params.prevention_measures }}
- {{ . }}
{{ end }}
{{ else }}
Information for breeders about preventing this condition.
{{ end }}

### General Prevention
Steps owners can take to reduce risk.

## Research and Current Status

{{ if .Params.research_status }}
### Research Status
{{ .Params.research_status }}
{{ end }}

{{ if .Params.related_conditions }}
### Related Conditions
{{ range .Params.related_conditions }}
- {{ . }}
{{ end }}
{{ end }}

## Resources and Support

### Additional Information
{{ if .Params.external_resources }}
{{ range .Params.external_resources }}
- [{{ .title }}]({{ .url }})
{{ end }}
{{ else }}
Links to research, support groups, and additional resources.
{{ end }}

### Veterinary Specialists
{{ if .Params.veterinary_specialists }}
{{ range .Params.veterinary_specialists }}
- {{ . }}
{{ end }}
{{ else }}
Information about specialists who treat this condition.
{{ end }}

## References

Scientific references and veterinary literature related to this condition.