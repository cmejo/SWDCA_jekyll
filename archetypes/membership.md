---
title: "{{ replace .File.ContentBaseName "-" " | title }}"
description: "{{ .Site.Params.description }}"
date: {{ .Date }}
draft: true
type: "membership"
layout: "membership"

# Required membership-specific fields
membership_type: "" # REQUIRED: Type of membership (e.g., "Regular", "Associate", "Junior")
annual_dues: "" # REQUIRED: Annual membership cost
eligibility_requirements: [] # REQUIRED: List of requirements to join
benefits: [] # REQUIRED: List of membership benefits

# Optional membership fields
responsibilities: []
application_process: []
renewal_date: "" # When dues are due
payment_methods: []
membership_chair: ""
contact_email: ""
contact_phone: ""

# Requirements and qualifications
sponsor_required: false
sponsors_needed: 2
probationary_period: ""
voting_rights: true
committee_participation: true
meeting_attendance_required: false

# Application details
application_fee: ""
application_deadline: ""
approval_process: ""
waiting_period: ""

# Content validation flags
_eligibility_complete: false # Set to true when eligibility requirements are complete
_benefits_complete: false # Set to true when benefits are fully documented
_application_process_complete: false # Set to true when application process is detailed

# Content categorization (required for organization)
categories: [] # REQUIRED: Membership categories
tags: []
membership_level: [] # Membership level tags

# SEO and social (required for discoverability)
keywords: [] # REQUIRED: SEO keywords related to membership
featured_image: "" # REQUIRED: Membership-related image
og_image: "" # Social media sharing image
meta_description: "" # Custom meta description for SEO

# Navigation
menu:
  membership:
    name: "{{ replace .File.ContentBaseName "-" " | title }}"
    weight: 10

weight: 10
---

## Membership Overview

Description of this membership type and what it includes.

**Validation Checklist:**
- [ ] Membership type is clearly defined
- [ ] Annual dues are specified
- [ ] Eligibility requirements are listed
- [ ] Benefits are documented
- [ ] Application process is detailed
- [ ] Contact information is provided
- [ ] Categories are assigned

## Membership Details

### Type
**{{ .Params.membership_type }} Membership**

### Annual Investment
**Dues:** {{ .Params.annual_dues }}
{{ if .Params.application_fee }}- **Application fee:** {{ .Params.application_fee }}{{ end }}
{{ if .Params.renewal_date }}- **Due date:** {{ .Params.renewal_date }}{{ end }}

### Payment Options
{{ if .Params.payment_methods }}
{{ range .Params.payment_methods }}
- {{ . }}
{{ end }}
{{ else }}
- Check payable to Spanish Water Dog Club of America
- PayPal (if available)
- Credit card (if available)
{{ end }}

## Eligibility Requirements

### Basic Requirements
{{ if .Params.eligibility_requirements }}
{{ range .Params.eligibility_requirements }}
- {{ . }}
{{ end }}
{{ else }}
- Must be 18 years of age or older
- Interest in Spanish Water Dogs
- Agreement to abide by club code of ethics
{{ end }}

{{ if .Params.sponsor_required }}
### Sponsor Requirements
This membership type requires {{ .Params.sponsors_needed }} sponsors who are current members in good standing.

#### Sponsor Responsibilities
- Vouch for applicant's character and commitment
- Provide written recommendation
- Be available for questions during application review
{{ end }}

## Membership Benefits

### Club Benefits
{{ if .Params.benefits }}
{{ range .Params.benefits }}
- {{ . }}
{{ end }}
{{ else }}
- Access to club events and activities
- Voting rights in club elections
- Eligibility to hold office and serve on committees
- Access to member directory
- Club newsletter and communications
- Educational resources and materials
{{ end }}

### Member Resources
- Access to member-only sections of website
- Breeder directory and referral services
- Training and educational resources
- Networking opportunities with other Spanish Water Dog enthusiasts

### Privileges
- **Voting rights:** {{ if .Params.voting_rights }}Yes{{ else }}No{{ end }}
- **Committee participation:** {{ if .Params.committee_participation }}Yes{{ else }}No{{ end }}
- **Meeting attendance:** {{ if .Params.meeting_attendance_required }}Required{{ else }}Encouraged{{ end }}

## Member Responsibilities

### Code of Ethics
All members must agree to abide by the club's code of ethics, which includes:
- Promoting the welfare of Spanish Water Dogs
- Supporting responsible breeding practices
- Maintaining high standards of sportsmanship
- Representing the club positively in the community

### Obligations
{{ if .Params.responsibilities }}
{{ range .Params.responsibilities }}
- {{ . }}
{{ end }}
{{ else }}
- Pay annual dues on time
- Participate in club activities when possible
- Support club mission and objectives
- Maintain good standing in the dog community
{{ end }}

## Application Process

### How to Apply
{{ if .Params.application_process }}
{{ range $index, $step := .Params.application_process }}
{{ add $index 1 }}. {{ $step }}
{{ end }}
{{ else }}
1. Complete membership application form
2. Submit application with required fees
3. Obtain sponsor signatures (if required)
4. Submit to membership committee for review
5. Attend club meeting or interview (if requested)
6. Receive notification of approval
{{ end }}

### Timeline
{{ if .Params.approval_process }}
**Approval process:** {{ .Params.approval_process }}
{{ end }}
{{ if .Params.waiting_period }}
**Processing time:** {{ .Params.waiting_period }}
{{ end }}
{{ if .Params.application_deadline }}
**Application deadline:** {{ .Params.application_deadline }}
{{ end }}

{{ if .Params.probationary_period }}
### Probationary Period
New members serve a {{ .Params.probationary_period }} probationary period during which they have limited voting rights but full access to club benefits and activities.
{{ end }}

## Contact Information

### Membership Questions
For membership questions and applications, contact:

{{ if .Params.membership_chair }}
**Membership Chair:** {{ .Params.membership_chair }}
{{ end }}
{{ if .Params.contact_email }}
**Email:** {{ .Params.contact_email }}
{{ end }}
{{ if .Params.contact_phone }}
**Phone:** {{ .Params.contact_phone }}
{{ end }}

### General Information
For general club information, visit our contact page or attend a club meeting.

## Renewal Information

### Annual Renewal
Membership must be renewed annually by {{ if .Params.renewal_date }}{{ .Params.renewal_date }}{{ else }}December 31st{{ end }}.

### Renewal Process
1. Receive renewal notice via email or mail
2. Submit payment using preferred method
3. Update any contact information changes
4. Receive confirmation of renewed membership

### Late Renewal
Members who do not renew by the deadline may be subject to late fees or loss of membership privileges.

## Additional Information

### Member Directory
Members may be included in the club directory (with permission) to facilitate networking and communication within the Spanish Water Dog community.

### Privacy Policy
The club respects member privacy and does not share contact information with third parties without permission.

### Questions or Concerns
If you have questions about membership or need assistance with the application process, please don't hesitate to contact us.