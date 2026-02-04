# ArtWhisper Design System

## Overview

This document describes the comprehensive design system implemented for ArtWhisper, ensuring consistent visual design, typography, spacing, and responsive behavior across all components.

## Color Palette

### Primary Colors
- **Dark Background**: `#1a1a1a` (Charcoal Black)
- **Dark Secondary**: `#2d2d2d` (Dark Gray)
- **Dark Tertiary**: `#3a3a3a` (Lighter Gray)

### Accent Colors
- **Gold**: `#d4af37` (Primary accent for interactive elements)
- **Ivory**: `#f5f5f0` (Secondary accent, hover states)

### Text Colors
- **Text Light**: `#e8e8e8` (Primary text)
- **Text Medium**: `#b0b0b0` (Secondary text)
- **Text Muted**: `#808080` (Tertiary text)

### Semantic Colors
- **Error**: `#ff6b6b` (Error states)
- **Error Light**: `#ff6b6b20` (Error backgrounds)
- **Success**: `#51cf66` (Success states)
- **Warning**: `#ffd43b` (Warning states)

## Typography System

### Font Family
System font stack: `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif`

### Font Sizes and Styles

| Class | Size | Line Height | Weight | Usage |
|-------|------|-------------|--------|-------|
| `text-heading-1` | 32px | 1.2 | 700 | Page titles, main headings |
| `text-heading-2` | 24px | 1.3 | 700 | Section headings |
| `text-heading-3` | 20px | 1.4 | 600 | Subsection headings |
| `text-body` | 16px | 1.5 | 400 | Body text, default |
| `text-body-sm` | 14px | 1.5 | 400 | Secondary body text |
| `text-caption` | 12px | 1.4 | 400 | Captions, labels |

## Spacing System

Consistent spacing scale based on 8px units:

| Token | Value | Usage |
|-------|-------|-------|
| `xs` | 4px | Minimal spacing |
| `sm` | 8px | Small gaps |
| `md` | 16px | Default padding/margin |
| `lg` | 24px | Large sections |
| `xl` | 32px | Extra large sections |
| `xxl` | 48px | Maximum spacing |

### Responsive Spacing
- Mobile: `px-md` (16px)
- Tablet/Desktop: `sm:px-lg` (24px)

## Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `sm` | 4px | Small elements |
| `md` | 8px | Default radius |
| `lg` | 12px | Larger elements |
| `xl` | 16px | Large containers |
| `full` | 9999px | Circular elements |

## Touch Targets

All interactive elements maintain minimum touch target sizes for accessibility:
- **Minimum Height**: 44px
- **Minimum Width**: 44px
- **Mobile**: 48px (increased for better usability)

## Button Variants

### Primary Button (`.btn-primary`)
- Background: Gold (`#d4af37`)
- Text: Dark Background (`#1a1a1a`)
- Hover: Ivory (`#f5f5f0`)
- Usage: Main CTAs, confirmations

### Secondary Button (`.btn-secondary`)
- Background: Dark Secondary (`#2d2d2d`)
- Text: Text Light (`#e8e8e8`)
- Border: Text Medium (`#b0b0b0`)
- Hover: Darker background
- Usage: Alternative actions

### Tertiary Button (`.btn-tertiary`)
- Background: Dark Background (`#1a1a1a`)
- Text: Text Light (`#e8e8e8`)
- Border: Text Medium (`#b0b0b0`)
- Hover: Darker background
- Usage: Secondary/cancel actions

## Responsive Design

### Breakpoints
- **Mobile**: Default (< 640px)
- **Tablet**: `sm:` (640px+)
- **Desktop**: `md:` (768px+)
- **Large**: `lg:` (1024px+)

### Mobile-First Approach
All styles are mobile-first, with responsive modifiers for larger screens:
- `sm:` for tablet and up
- `md:` for desktop and up
- `lg:` for large screens and up

### Responsive Examples
```html
<!-- Text sizing -->
<h1 class="text-heading-2 sm:text-heading-1">Title</h1>

<!-- Padding -->
<div class="px-md sm:px-lg md:px-xl">Content</div>

<!-- Button sizing -->
<button class="text-body sm:text-heading-3">Button</button>

<!-- Layout -->
<div class="flex flex-col sm:flex-row gap-md sm:gap-lg">
  <button class="flex-1">Button 1</button>
  <button class="flex-1">Button 2</button>
</div>
```

## Transitions and Animations

### Duration Tokens
- `duration-fast`: 150ms (quick interactions)
- `duration-base`: 200ms (default transitions)
- `duration-slow`: 300ms (deliberate animations)

### Built-in Animations
- `animate-spin-slow`: 1.5s rotation (loading indicators)
- `animate-fade-in`: 300ms fade in
- `animate-slide-in-from-bottom`: 300ms slide from bottom (modals)

## Accessibility Features

### Focus States
All interactive elements have visible focus indicators:
```css
outline: 2px solid #d4af37;
outline-offset: 2px;
```

### High Contrast Mode
Enhanced focus indicators in high contrast mode:
```css
@media (prefers-contrast: more) {
  outline-width: 3px;
}
```

### Reduced Motion
Respects user's motion preferences:
```css
@media (prefers-reduced-motion: reduce) {
  animation-duration: 0.01ms !important;
  transition-duration: 0.01ms !important;
}
```

### Keyboard Navigation
- All buttons and interactive elements are keyboard accessible
- Logical tab order maintained
- Focus indicators clearly visible

### Screen Reader Support
- Semantic HTML structure
- ARIA labels on interactive elements
- Proper heading hierarchy

## Component Styling

### Cards (`.card`)
- Background: Dark Secondary
- Border: Dark Tertiary
- Padding: 24px
- Border Radius: 8px

### Cards with Hover (`.card-hover`)
- Extends `.card`
- Border color changes to Gold on hover
- Smooth transition

## Dark Mode

The application uses dark mode by default with the `dark` class on the HTML element. All colors are optimized for dark mode viewing:
- High contrast text on dark backgrounds
- Reduced eye strain in low-light environments
- Consistent with gallery/museum environments

## Implementation Guidelines

### Using the Design System

1. **Always use design tokens** instead of hardcoded values:
   ```tsx
   // ✅ Good
   <button className="btn-primary text-body">Click me</button>
   
   // ❌ Avoid
   <button className="bg-yellow-500 text-black text-base">Click me</button>
   ```

2. **Use responsive modifiers** for mobile-first design:
   ```tsx
   // ✅ Good
   <div className="px-md sm:px-lg md:px-xl">Content</div>
   
   // ❌ Avoid
   <div className="px-6">Content</div>
   ```

3. **Maintain consistent spacing**:
   ```tsx
   // ✅ Good
   <div className="mb-lg sm:mb-xl">
     <h2 className="text-heading-2">Title</h2>
     <p className="text-body text-text-medium">Description</p>
   </div>
   
   // ❌ Avoid
   <div className="mb-8">
     <h2 className="text-2xl font-bold">Title</h2>
     <p className="text-gray-400">Description</p>
   </div>
   ```

4. **Use semantic color tokens**:
   ```tsx
   // ✅ Good
   <p className="text-error">Error message</p>
   
   // ❌ Avoid
   <p className="text-red-500">Error message</p>
   ```

## Tailwind Configuration

The design system is implemented through Tailwind CSS configuration in `tailwind.config.ts`:
- Custom color palette
- Typography system
- Spacing scale
- Border radius tokens
- Touch target sizes
- Transition durations
- Box shadows

## CSS Utilities

Global CSS utilities are defined in `app/globals.css`:
- Base styles and resets
- Typography system
- Interactive element styling
- Focus and accessibility styles
- Responsive design utilities
- Component utilities (buttons, cards)
- Animation keyframes
- Layout utilities
- Dark mode specific styles

## Browser Support

The design system supports:
- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile browsers (iOS Safari, Chrome Mobile)
- Devices with notches (safe-area-inset support)
- High contrast mode
- Reduced motion preferences

## Future Enhancements

Potential improvements to the design system:
- Light mode variant
- Additional color themes
- Custom font loading
- Advanced animation library
- Component storybook
- Design tokens documentation site
