# Contact System Documentation

## Overview

The Spanish Water Dog Club of America website includes a comprehensive contact system with multiple pages, forms, and accessibility features.

## Contact Pages

### Main Contact Page (`/contact/`)
- **File**: `content/contact/_index.md`
- **Layout**: `layouts/contact/contact.html`
- **Features**:
  - Contact form with validation
  - Quick contact information sidebar
  - Social media links
  - Meeting information

### Officers Page (`/contact/officers/`)
- **File**: `content/contact/officers.md`
- **Layout**: `layouts/contact/officers.html`
- **Features**:
  - Complete officer directory
  - Committee chair information
  - Regional coordinators
  - Quick contact sidebar

### Meetings Page (`/contact/meetings/`)
- **File**: `content/contact/meetings.md`
- **Layout**: `layouts/_default/single.html`
- **Features**:
  - Meeting schedule and locations
  - Virtual meeting information
  - Meeting format and agenda
  - RSVP instructions

### Location Page (`/contact/location/`)
- **File**: `content/contact/location.md`
- **Layout**: `layouts/_default/single.html`
- **Features**:
  - Meeting venue information
  - Directions and parking
  - Accessibility information
  - Accommodation recommendations

### Social Media Page (`/contact/social-media/`)
- **File**: `content/contact/social-media.md`
- **Layout**: `layouts/_default/single.html`
- **Features**:
  - Social media channel information
  - Community guidelines
  - Content sharing instructions
  - Hashtag recommendations

## Contact Form System

### Form Components
- **HTML Form**: `layouts/partials/contact-form.html`
- **JavaScript Validation**: `static/js/contact-form.js`
- **Form Processor**: `static/js/contact-form-processor.js`
- **Test Suite**: `static/js/contact-form-test.js`
- **Styling**: `static/css/custom.css` (Contact section)

### Form Features
- **Validation**: Real-time client-side validation
- **Accessibility**: ARIA labels, screen reader support, keyboard navigation
- **Security**: Honeypot spam protection, rate limiting
- **Responsive**: Mobile-optimized design
- **Error Handling**: Comprehensive error messages and recovery

### Form Fields
- **Name** (required): Text input with pattern validation
- **Email** (required): Email input with format validation
- **Phone** (optional): Tel input
- **Subject** (required): Select dropdown with predefined options
- **Message** (required): Textarea with length validation
- **Privacy Agreement** (required): Checkbox for privacy policy consent

### Validation Rules
- **Name**: Minimum 2 characters, letters/spaces/hyphens/apostrophes only
- **Email**: Valid email format required
- **Subject**: Must select from predefined options
- **Message**: 10-2000 characters required
- **Privacy**: Must be checked to submit

## Accessibility Features

### WCAG 2.1 AA Compliance
- **Keyboard Navigation**: Full keyboard accessibility
- **Screen Reader Support**: Proper ARIA labels and live regions
- **Focus Indicators**: High-contrast focus outlines
- **Color Contrast**: Meets minimum contrast ratios
- **Skip Links**: Navigation skip links for screen readers

### Form Accessibility
- **Labels**: Proper form labels for all inputs
- **Error Messages**: Associated with form fields via aria-describedby
- **Required Fields**: Clearly marked with asterisks and ARIA
- **Live Regions**: Dynamic error/success announcements
- **Focus Management**: Proper focus handling on submission

## Security Features

### Spam Protection
- **Honeypot Field**: Hidden field to catch bots
- **Rate Limiting**: Maximum submissions per hour
- **Content Filtering**: Basic spam keyword detection
- **Client-side Validation**: Prevents malicious input

### Data Protection
- **Input Sanitization**: All user input is sanitized
- **Privacy Policy**: Required consent checkbox
- **Data Minimization**: Only collect necessary information
- **Secure Transmission**: Form data prepared for HTTPS

## Responsive Design

### Mobile Optimization
- **Touch-friendly**: 44px minimum touch targets
- **Mobile Forms**: Optimized form layouts for mobile
- **Responsive Images**: Properly scaled images
- **Performance**: Optimized for mobile networks

### Breakpoints
- **Mobile**: < 768px
- **Tablet**: 768px - 991px
- **Desktop**: 992px+

## Testing

### Automated Tests
- **Form Validation**: Tests all validation rules
- **Accessibility**: Tests ARIA labels and keyboard navigation
- **Responsive**: Tests mobile optimization

### Manual Testing
- **Cross-browser**: Chrome, Firefox, Safari, Edge
- **Device Testing**: Mobile, tablet, desktop
- **Accessibility**: Screen reader testing
- **Performance**: Load time and interaction testing

## Configuration

### Email Settings
Configure in `static/js/contact-form-processor.js`:
```javascript
emailSettings: {
    to: 'info@swdclub.org',
    from: 'website@swdclub.org',
    subject: 'New Contact Form Submission'
}
```

### Validation Settings
Configure validation rules in the processor:
```javascript
validation: {
    maxMessageLength: 2000,
    minMessageLength: 10,
    allowedSubjects: [...]
}
```

### Security Settings
Configure security features:
```javascript
security: {
    enableHoneypot: true,
    enableRateLimit: true,
    maxSubmissionsPerHour: 5
}
```

## Deployment Notes

### Server Requirements
- **Static Hosting**: Works with any static hosting service
- **HTTPS**: Required for secure form submission
- **Email Service**: Requires server-side email processing

### Form Processing
The current implementation includes a client-side processor for demonstration. For production:
1. Replace with server-side form processing
2. Integrate with email service (SendGrid, Mailgun, etc.)
3. Add server-side validation and security
4. Implement proper error logging

### Performance
- **CSS**: Contact styles are included in main CSS file
- **JavaScript**: Contact scripts are loaded only on contact pages
- **Images**: Optimize contact page images for web

## Maintenance

### Regular Tasks
- **Test Forms**: Monthly form submission testing
- **Update Officers**: Keep officer information current
- **Review Content**: Update meeting and location information
- **Security Updates**: Monitor for security issues

### Content Updates
- **Officers**: Update `content/contact/officers.md`
- **Meetings**: Update `content/contact/meetings.md`
- **Locations**: Update `content/contact/location.md`
- **Social Media**: Update `content/contact/social-media.md`

## Support

### Technical Issues
- **Form Problems**: Check browser console for JavaScript errors
- **Validation Issues**: Review validation rules in contact-form.js
- **Styling Problems**: Check CSS in custom.css contact section
- **Accessibility**: Test with screen readers and keyboard navigation

### Content Issues
- **Officer Updates**: Edit markdown files in content/contact/
- **Meeting Changes**: Update meetings.md with new information
- **Contact Info**: Update main contact page with current details

This contact system provides a comprehensive, accessible, and secure way for visitors to contact the Spanish Water Dog Club of America.