---
title: "Social Media Integration Test"
description: "Test page for social media sharing, newsletter signup, and external links functionality"
date: 2024-01-15
draft: true
type: "page"
layout: "single"
---

# Social Media Integration Test Page

This page is for testing all social media and external integration features.

## Social Sharing Test

### Horizontal Layout (Default)
{{< social-sharing >}}

### Vertical Layout
{{< social-sharing style="vertical" platforms="facebook,twitter,linkedin,pinterest,email" >}}

### Custom Title and Description
{{< social-sharing title="Check out Spanish Water Dogs!" description="Learn about this amazing breed from Spain" platforms="facebook,twitter,email,copy" >}}

## Newsletter Signup Test

### Default Newsletter Signup
{{< newsletter-signup >}}

### Custom Newsletter Signup
{{< newsletter-signup title="Join Our Community" description="Get exclusive Spanish Water Dog tips and updates" button_text="Join Now" style="inline" >}}

### Box Style Newsletter
{{< newsletter-signup title="Stay Informed" description="Monthly updates about Spanish Water Dogs" style="box" >}}

## External Links Test

### AKC Resources
{{< external-links category="akc" >}}

### Health Resources
{{< external-links category="health" >}}

### Training Resources
{{< external-links category="training" >}}

### International Organizations
{{< external-links category="international" >}}

### Rescue Resources
{{< external-links category="rescue" >}}

## Partnership Links Test

### Sponsors
{{< partnership-links category="sponsors" >}}

### Affiliates
{{< partnership-links category="affiliates" >}}

### Veterinary Partners
{{< partnership-links category="veterinary" >}}

### Training Partners
{{< partnership-links category="training" >}}

### Rescue Partners
{{< partnership-links category="rescue" >}}

## Floating Social Share

The floating social share buttons should appear on the right side of the screen when scrolling down.

## JavaScript Functionality Test

### Copy Link Test
Click the "Copy Link" button in any social sharing widget to test clipboard functionality.

### Newsletter Form Test
Try submitting the newsletter form with various inputs to test validation and error handling.

### Social Share Popup Test
Click on Facebook, Twitter, or LinkedIn share buttons to test popup functionality.

---

*This is a test page and should not be published to production.*