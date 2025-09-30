---
title: "{{ replace .File.ContentBaseName "-" " | title }}"
description: "{{ .Site.Params.description }}"
date: {{ .Date }}
draft: true
type: "breed"
layout: "breed"
weight: 10

# Required breed-specific fields
breed_name: "" # REQUIRED: Official breed name
origin_country: "" # REQUIRED: Country of origin
akc_group: "" # REQUIRED: AKC group classification (e.g., "Non-Sporting", "Working")
size_category: "" # REQUIRED: Size category (e.g., "Medium", "Large")
coat_type: "" # REQUIRED: Coat type description
colors: [] # REQUIRED: List of accepted colors
temperament: [] # REQUIRED: List of temperament traits
exercise_needs: "" # REQUIRED: Exercise requirements (e.g., "High", "Moderate", "Low")
grooming_needs: "" # REQUIRED: Grooming requirements (e.g., "High", "Moderate", "Low")

# Optional breed fields
health_considerations: []
life_expectancy: ""
height_range: ""
weight_range: ""
energy_level: ""
trainability: ""
good_with_children: ""
good_with_pets: ""
shedding_level: ""
barking_level: ""

# Content validation flags
_breed_standard_complete: false # Set to true when breed standard section is complete
_health_info_complete: false # Set to true when health information is complete
_care_requirements_complete: false # Set to true when care requirements are complete

# SEO and social (required for discoverability)
keywords: [] # REQUIRED: SEO keywords related to breed
featured_image: "" # REQUIRED: Path to breed representative image
og_image: "" # Social media sharing image
meta_description: "" # Custom meta description for SEO

# Navigation (required for site structure)
menu:
  main:
    name: "{{ replace .File.ContentBaseName "-" " | title }}"
    parent: "breed"
    weight: 10
---

## Breed Overview

Brief description of the breed characteristics and temperament.

**Validation Checklist:**
- [ ] Breed name is specified
- [ ] Origin country is provided
- [ ] AKC group classification is set
- [ ] Size category is defined
- [ ] Coat type is described
- [ ] Accepted colors are listed
- [ ] Temperament traits are documented
- [ ] Exercise needs are specified
- [ ] Grooming needs are documented
- [ ] Featured image is provided
- [ ] SEO keywords are added

## History

Information about the breed's origins and development.

## Physical Characteristics

### Size and Proportions
- Height: {{ .Params.height_range }}
- Weight: {{ .Params.weight_range }}
- Body type: 

### Coat and Colors
- Coat type: {{ .Params.coat_type }}
- Accepted colors: {{ delimit .Params.colors ", " }}
- Grooming requirements: {{ .Params.grooming_needs }}

## Temperament and Personality

{{ range .Params.temperament }}
- {{ . }}
{{ end }}

Description of typical breed temperament and personality traits.

## Care Requirements

### Exercise Needs
Exercise level: {{ .Params.exercise_needs }}

Daily exercise requirements and activity recommendations.

### Training
Training considerations specific to this breed.
- Trainability: {{ .Params.trainability }}

### Health
Common health considerations and recommended health testing.

{{ range .Params.health_considerations }}
- {{ . }}
{{ end }}

### Compatibility
- Good with children: {{ .Params.good_with_children }}
- Good with other pets: {{ .Params.good_with_pets }}

## Additional Information

- Life expectancy: {{ .Params.life_expectancy }}
- Energy level: {{ .Params.energy_level }}
- Shedding level: {{ .Params.shedding_level }}
- Barking level: {{ .Params.barking_level }}