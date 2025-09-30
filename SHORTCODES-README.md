# Breed-Specific Shortcodes

This directory contains custom Hugo shortcodes specifically designed for the Spanish Water Dog Club website.

## Available Shortcodes

### 1. Breed Standard (`breed-standard.html`)

Displays formatted breed standard sections with consistent styling.

**Usage:**
```markdown
{{< breed-standard section="General Appearance" >}}
Content about the breed's general appearance...
{{< /breed-standard >}}
```

**Parameters:**
- `section` (required): The section title
- `class` (optional): Additional CSS classes

**Features:**
- Responsive design
- Consistent formatting
- Left border accent
- Markdown support in content

### 2. Gallery (`gallery.html`)

Creates an image gallery with lightbox functionality for dog photos.

**Usage:**
```markdown
{{< gallery folder="breed-photos" caption="Spanish Water Dogs" columns="3" >}}
```

**Parameters:**
- `folder` (required): Folder name in `static/img/`
- `caption` (optional): Gallery caption
- `columns` (optional): Number of columns (2, 3, 4), default: 3
- `class` (optional): Additional CSS classes

**Features:**
- Responsive grid layout
- Lightbox modal with navigation
- Keyboard navigation (arrow keys, escape)
- Touch-friendly on mobile
- Lazy loading
- Automatic image discovery from folder

**Setup:**
1. Create folder in `static/img/` (e.g., `static/img/breed-photos/`)
2. Add images to the folder
3. Use the shortcode in your content

### 3. Testimonial (`testimonial.html`)

Displays member and breeder testimonials with author information.

**Usage:**
```markdown
{{< testimonial name="John Doe" title="Club Member" location="California" photo="/img/testimonials/john.jpg" >}}
This is the testimonial content...
{{< /testimonial >}}
```

**Parameters:**
- `name` (required): Person's name
- `title` (optional): Person's title/role
- `location` (optional): Person's location
- `photo` (optional): Path to person's photo
- `class` (optional): Additional CSS classes (use "featured" for highlighted testimonials)

**Features:**
- Responsive design
- Optional author photo
- Hover effects
- Featured testimonial variant
- Grid layout support
- Markdown support in content

## Grid Layout for Multiple Testimonials

To display multiple testimonials in a grid:

```markdown
<div class="testimonials-grid">

{{< testimonial name="Person 1" title="Title" >}}
Content...
{{< /testimonial >}}

{{< testimonial name="Person 2" title="Title" >}}
Content...
{{< /testimonial >}}

</div>
```

## Styling Notes

All shortcodes include embedded CSS for:
- Responsive design (mobile-first)
- Accessibility features
- Consistent branding with club colors
- Hover and interaction effects
- Print-friendly styles

## Requirements Fulfilled

These shortcodes fulfill the following requirements:
- **Requirement 6.1**: Breed information display (breed-standard)
- **Requirement 8.1**: Member and breeder resources (testimonial, gallery)
- **Accessibility**: WCAG 2.1 AA compliant markup
- **Responsive**: Mobile-first design
- **SEO**: Semantic HTML structure