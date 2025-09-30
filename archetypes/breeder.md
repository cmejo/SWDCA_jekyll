---
title: "{{ replace .File.ContentBaseName "-" " | title }}"
description: "{{ .Site.Params.description }}"
date: {{ .Date }}
draft: true
type: "breeder"
layout: "breeder"

# Required breeder information
breeder_name: "" # REQUIRED: Breeder's full name
location: "" # REQUIRED: City, State format
contact_email: "" # REQUIRED: Primary contact email
breeding_philosophy: "" # REQUIRED: Brief description of breeding approach

# Optional contact information
kennel_name: ""
city: ""
state: ""
country: "USA"
contact_phone: ""
website: ""
facebook: ""
instagram: ""
preferred_contact: "email" # Options: email, phone, website

# Breeding program information
years_breeding: ""
akc_member: false
club_member: false # Spanish Water Dog Club member
health_testing: [] # List of health tests performed
titles_earned: [] # Titles earned by breeding dogs
specialties: [] # Areas of specialization

# Current status
accepting_inquiries: true
current_litters: false
planned_litters: false
waiting_list: false
puppy_price_range: ""
next_litter_expected: ""

# Breeding practices
health_guarantees: true
contracts_required: true
breeding_rights: "" # Policy on breeding rights
co_ownership_available: false
shipping_available: false
pickup_required: true
home_visits_required: false

# References and credentials
references_available: true
veterinarian_reference: ""
previous_puppy_buyers: []
awards_recognition: []
certifications: []

# Content validation flags
_contact_info_complete: false # Set to true when contact information is complete
_breeding_program_complete: false # Set to true when breeding program info is complete
_health_testing_complete: false # Set to true when health testing information is complete

# Content categorization (required for directory organization)
categories: [] # REQUIRED: Breeder categories
tags: []
regions: [] # REQUIRED: Geographic regions for filtering
specializations: [] # Breeding specializations

# SEO and social (required for discoverability)
keywords: [] # REQUIRED: SEO keywords related to breeder
featured_image: "" # REQUIRED: Breeder or kennel photo
og_image: "" # Social media sharing image
meta_description: "" # Custom meta description for SEO

# Navigation weight
weight: 10
---

## About {{ .Params.breeder_name }}

Brief introduction to the breeder and their breeding program.

**Validation Checklist:**
- [ ] Breeder name is provided
- [ ] Location is specified
- [ ] Contact email is provided
- [ ] Breeding philosophy is described
- [ ] Health testing information is complete
- [ ] Current status is updated
- [ ] Categories and regions are assigned
- [ ] Featured image is added

## Contact Information

### Primary Contact
- **Name:** {{ .Params.breeder_name }}
{{ if .Params.kennel_name }}- **Kennel:** {{ .Params.kennel_name }}{{ end }}
- **Location:** {{ .Params.location }}
- **Email:** {{ .Params.contact_email }}
{{ if .Params.contact_phone }}- **Phone:** {{ .Params.contact_phone }}{{ end }}
{{ if .Params.website }}- **Website:** [{{ .Params.website }}]({{ .Params.website }}){{ end }}

### Preferred Contact Method
{{ .Params.preferred_contact }}

### Social Media
{{ if .Params.facebook }}- **Facebook:** [{{ .Params.facebook }}]({{ .Params.facebook }}){{ end }}
{{ if .Params.instagram }}- **Instagram:** [{{ .Params.instagram }}]({{ .Params.instagram }}){{ end }}

## Breeding Program

### Experience and Background
{{ if .Params.years_breeding }}- **Years breeding Spanish Water Dogs:** {{ .Params.years_breeding }}{{ end }}
- **AKC Member:** {{ if .Params.akc_member }}Yes{{ else }}No{{ end }}
- **Club Member:** {{ if .Params.club_member }}Yes{{ else }}No{{ end }}

### Breeding Philosophy
{{ .Params.breeding_philosophy }}

### Specializations
{{ if .Params.specialties }}
{{ range .Params.specialties }}
- {{ . }}
{{ end }}
{{ else }}
Areas of breeding focus and specialization.
{{ end }}

## Health Testing and Screening

### Required Health Tests
{{ if .Params.health_testing }}
{{ range .Params.health_testing }}
- {{ . }}
{{ end }}
{{ else }}
List of health tests performed on all breeding dogs.
{{ end }}

### Additional Screening
Any additional health or temperament screening performed beyond standard requirements.

## Our Dogs

### Current Breeding Dogs
Information about current breeding dogs, their titles, and achievements.

{{ if .Params.titles_earned }}
### Titles and Achievements
{{ range .Params.titles_earned }}
- {{ . }}
{{ end }}
{{ end }}

### Retired Dogs
Information about retired breeding dogs and their contributions to the program.

## Puppy Information

### Current Availability
{{ if .Params.current_litters }}
**Current litters available**
Information about current litters and available puppies.
{{ else }}
**No current litters available**
{{ end }}

### Planned Breedings
{{ if .Params.planned_litters }}
**Planned litters:** {{ .Params.next_litter_expected }}
Information about planned future litters.
{{ else }}
**No planned litters at this time**
{{ end }}

### Waiting List
{{ if .Params.waiting_list }}
**Waiting list:** Currently accepting applications for future litters.
{{ else }}
**Waiting list:** Not currently maintaining a waiting list.
{{ end }}

### Pricing
{{ if .Params.puppy_price_range }}
**Price range:** {{ .Params.puppy_price_range }}
{{ else }}
Contact breeder for pricing information.
{{ end }}

## Puppy Placement Process

### Application Process
1. Initial inquiry and application
2. Interview process (phone/video call)
3. {{ if .Params.home_visits_required }}Home visit required{{ else }}Home visit may be requested{{ end }}
4. Puppy selection and placement
5. Contract signing and health guarantee

### Policies
- **Health guarantee:** {{ if .Params.health_guarantees }}Yes{{ else }}No{{ end }}
- **Contracts required:** {{ if .Params.contracts_required }}Yes{{ else }}No{{ end }}
- **Breeding rights:** {{ .Params.breeding_rights }}
- **Co-ownership available:** {{ if .Params.co_ownership_available }}Yes{{ else }}No{{ end }}
- **Shipping available:** {{ if .Params.shipping_available }}Yes{{ else }}No{{ end }}
- **Pickup required:** {{ if .Params.pickup_required }}Yes{{ else }}No{{ end }}

## References and Credentials

{{ if .Params.references_available }}
### References Available
References from veterinarians and previous puppy buyers are available upon request.
{{ end }}

{{ if .Params.veterinarian_reference }}
### Veterinary Reference
{{ .Params.veterinarian_reference }}
{{ end }}

{{ if .Params.awards_recognition }}
### Awards and Recognition
{{ range .Params.awards_recognition }}
- {{ . }}
{{ end }}
{{ end }}

{{ if .Params.certifications }}
### Certifications
{{ range .Params.certifications }}
- {{ . }}
{{ end }}
{{ end }}

## Inquiry Status

**Currently accepting inquiries:** {{ if .Params.accepting_inquiries }}Yes{{ else }}No{{ end }}

{{ if .Params.accepting_inquiries }}
To inquire about puppies or our breeding program, please contact us using the information above. We welcome questions about Spanish Water Dogs and our breeding practices.
{{ else }}
We are not currently accepting new inquiries. Please check back in the future.
{{ end }}

## Additional Information

Any additional information about the breeding program, facilities, or special considerations.