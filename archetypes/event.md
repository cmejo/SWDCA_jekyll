---
title: "{{ replace .File.ContentBaseName "-" " | title }}"
description: "{{ .Site.Params.description }}"
date: {{ .Date }}
draft: true
type: "event"
layout: "event"

# Required event fields
event_date: "" # REQUIRED: Event start date (YYYY-MM-DD format)
location: "" # REQUIRED: City, State or general location
venue: "" # REQUIRED: Specific venue name
event_type: "" # REQUIRED: Type of event (e.g., "Show", "Training", "Meeting", "Social")
contact_email: "" # REQUIRED: Contact email for event inquiries

# Optional event fields
event_end_date: "" # End date if multi-day event
event_time: "" # Start time
end_time: "" # End time
registration_required: false
registration_deadline: ""
registration_url: ""
contact_phone: ""
cost: ""
max_participants: ""
age_restrictions: ""
equipment_needed: []
prerequisites: []
organizer: ""
website: ""
facebook_event: ""

# Event details
address: "" # Full street address
parking_info: ""
accessibility_info: ""
weather_considerations: ""
cancellation_policy: ""

# Content validation flags
_event_details_complete: false # Set to true when all event details are provided
_registration_info_complete: false # Set to true when registration information is complete
_location_details_complete: false # Set to true when location and directions are complete

# Content categorization (required for organization)
categories: [] # REQUIRED: Event categories for filtering
tags: []
event_categories: [] # Specific event type tags
regions: [] # Geographic regions for filtering

# SEO and social (required for discoverability)
keywords: [] # REQUIRED: SEO keywords related to event
featured_image: "" # REQUIRED: Event promotional image
og_image: "" # Social media sharing image
meta_description: "" # Custom meta description for SEO

# Navigation weight
weight: 10
---

## Event Description

Detailed description of the event, what participants can expect, and any special information.

**Validation Checklist:**
- [ ] Event date is specified
- [ ] Location and venue are provided
- [ ] Event type is defined
- [ ] Contact email is provided
- [ ] Event description is complete
- [ ] Registration information is provided (if applicable)
- [ ] Featured image is added
- [ ] Categories are assigned

## Event Details

### Date and Time
- **Date:** {{ .Params.event_date }}{{ if .Params.event_end_date }} to {{ .Params.event_end_date }}{{ end }}
- **Time:** {{ .Params.event_time }}{{ if .Params.end_time }} - {{ .Params.end_time }}{{ end }}

### Location and Venue
- **Venue:** {{ .Params.venue }}
- **Location:** {{ .Params.location }}
{{ if .Params.address }}- **Address:** {{ .Params.address }}{{ end }}

### Directions
Specific directions or landmarks to help attendees find the venue.

{{ if .Params.parking_info }}
### Parking Information
{{ .Params.parking_info }}
{{ end }}

{{ if .Params.accessibility_info }}
### Accessibility
{{ .Params.accessibility_info }}
{{ end }}

## Registration Information

{{ if .Params.registration_required }}
### Registration Required
- **Deadline:** {{ .Params.registration_deadline }}
{{ if .Params.registration_url }}- **Register at:** [{{ .Params.registration_url }}]({{ .Params.registration_url }}){{ end }}
{{ if .Params.cost }}- **Cost:** {{ .Params.cost }}{{ end }}
{{ if .Params.max_participants }}- **Maximum participants:** {{ .Params.max_participants }}{{ end }}
{{ else }}
### No Registration Required
This is a drop-in event - no advance registration needed.
{{ end }}

### What to Bring
{{ if .Params.equipment_needed }}
{{ range .Params.equipment_needed }}
- {{ . }}
{{ end }}
{{ else }}
List of items participants should bring.
{{ end }}

{{ if .Params.prerequisites }}
### Prerequisites
{{ range .Params.prerequisites }}
- {{ . }}
{{ end }}
{{ end }}

{{ if .Params.age_restrictions }}
### Age Restrictions
{{ .Params.age_restrictions }}
{{ end }}

## Contact Information
For questions about this event, contact:
- **Email:** {{ .Params.contact_email }}
{{ if .Params.contact_phone }}- **Phone:** {{ .Params.contact_phone }}{{ end }}
{{ if .Params.organizer }}- **Organizer:** {{ .Params.organizer }}{{ end }}

{{ if .Params.weather_considerations }}
## Weather Considerations
{{ .Params.weather_considerations }}
{{ end }}

{{ if .Params.cancellation_policy }}
## Cancellation Policy
{{ .Params.cancellation_policy }}
{{ end }}

## Additional Information

Any other relevant details about the event.