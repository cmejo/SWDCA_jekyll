---
title: "{{ replace .Name "-" " " | title }}"
description: "Contact information and details for the Spanish Water Dog Club of America"
date: {{ .Date }}
draft: false
type: "page"
layout: "single"

# SEO and social media
keywords: ["spanish water dog club contact", "club information", "contact details"]
featured_image: "img/contact-hero.jpg"
og_image: "img/contact-og.jpg"

# Navigation
menu:
  main:
    parent: "Contact"
    name: "{{ replace .Name "-" " " | title }}"
    weight: 10

weight: 10

# Contact-specific parameters
contact_type: "general" # Options: general, officers, meetings, location, social
show_contact_form: false
show_sidebar: true
show_quick_contact: true

# Officer information (if contact_type is "officers")
officers:
  - name: ""
    title: ""
    email: ""
    phone: ""
    bio: ""
    term: ""

# Meeting information (if contact_type is "meetings")
meeting_info:
  regular_schedule: ""
  location: ""
  virtual_option: true
  next_meeting: ""

# Location information (if contact_type is "location")
location_info:
  address: ""
  directions: ""
  parking: ""
  accessibility: ""
  public_transport: ""

# Social media (if contact_type is "social")
social_media:
  facebook: ""
  instagram: ""
  twitter: ""
  youtube: ""
---

# {{ replace .Name "-" " " | title }}

[Add your contact content here]

## Contact Information

[Add specific contact details relevant to this page]

## Additional Information

[Add any additional information that would be helpful for visitors]

---

*For general inquiries, please contact us at [info@swdclub.org](mailto:info@swdclub.org)*