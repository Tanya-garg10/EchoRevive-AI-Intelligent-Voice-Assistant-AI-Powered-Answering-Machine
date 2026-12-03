---
inclusion: always
name: EchoRevive UI Design
description: User interface design guidelines and standards
---

# EchoRevive AI - UI Design Standards

## Design Philosophy

### Retro-Futuristic Aesthetic
Blend nostalgic telephone elements with modern AI interface design. Create a sense of "the future as imagined in the past" - think classic answering machines reimagined with AI capabilities.

### Premium SaaS Feel
The interface should feel polished, professional, and worth paying for. Avoid generic dashboard designs.

### AI Transparency
Make AI operations visible and understandable. Show what the system is doing and why.

## Color System

### Primary Palette
- **Midnight Purple:** `#2E1B47` - Primary background, headers
- **Halloween Orange:** `#FF6B35` - Primary CTAs, important actions
- **Soft Cream:** `#FFF9F0` - Light backgrounds, cards
- **Electric Violet:** `#8A2BE2` - AI elements, accents
- **Subtle Cyan:** `#00D4FF` - Interactive elements, links

### Secondary Palette
- **Dark Slate:** `#1A1A2E` - Dark mode backgrounds
- **Warm Gray:** `#E5E5E5` - Borders, dividers
- **Success Green:** `#10B981` - Success states
- **Warning Amber:** `#F59E0B` - Warnings
- **Error Red:** `#EF4444` - Errors, destructive actions

### Gradient Definitions
```css
/* Primary gradient - used for hero sections, important cards */
.primary-gradient {
  background: linear-gradient(135deg, #2E1B47 0%, #8A2BE2 100%);
}

/* Accent gradient - used for buttons, highlights */
.accent-gradient {
  background: linear-gradient(135deg, #FF6B35 0%, #FF9E6D 100%);
}

/* Glass effect - used for modals, floating elements */
.glass-effect {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}
```

## Typography

### Font Stack
- **Primary:** Inter (Sans-serif)
  - Regular: 400
  - Medium: 500
  - Semibold: 600
  - Bold: 700
- **Monospace:** JetBrains Mono (for code, technical details)

### Type Scale
```css
/* Modular scale with base 1.25 */
.text-xs    { font-size: 0.75rem; }    /* 12px */
.text-sm    { font-size: 0.875rem; }   /* 14px */
.text-base  { font-size: 1rem; }       /* 16px */
.text-lg    { font-size: 1.25rem; }    /* 20px */
.text-xl    { font-size: 1.563rem; }   /* 25px */
.text-2xl   { font-size: 1.953rem; }   /* 31px */
.text-3xl   { font-size: 2.441rem; }   /* 39px */
.text-4xl   { font-size: 3.052rem; }   /* 49px */
```

### Usage Guidelines
- **Headings:** Use bold weights, generous spacing
- **Body Text:** Use regular weight, line-height 1.6
- **Labels:** Use medium weight for emphasis
- **Technical Text:** Use monospace for code, timestamps

## Layout System

### Spacing Scale
```css
/* 4px base unit */
.space-1 { margin/padding: 0.25rem; }  /* 4px */
.space-2 { margin/padding: 0.5rem; }   /* 8px */
.space-3 { margin/padding: 0.75rem; }  /* 12px */
.space-4 { margin/padding: 1rem; }     /* 16px */
.space-6 { margin/padding: 1.5rem; }   /* 24px */
.space-8 { margin/padding: 2rem; }     /* 32px */
.space-12 { margin/padding: 3rem; }    /* 48px */
.space-16 { margin/padding: 4rem; }    /* 64px */
```

### Grid System
- **Base Grid:** 12-column responsive grid
- **Gutters:** 24px on desktop, 16px on mobile
- **Breakpoints:**
  - Mobile: < 640px (single column)
  - Tablet: 640px - 1024px (two columns)
  - Desktop: > 1024px (multi-column)

### Container Sizes
```css
.container-sm { max-width: 640px; }
.container-md { max-width: 768px; }
.container-lg { max-width: 1024px; }
.container-xl { max-width: 1280px; }
.container-2xl { max-width: 1536px; }
```

## Component Design System

### Buttons
```css
/* Primary Button */
.btn-primary {
  background: linear-gradient(135deg, #FF6B35 0%, #FF9E6D 100%);
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 12px;
  font-weight: 600;
  transition: all 0.2s;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(255, 107, 53, 0.3);
}

/* Secondary Button */
.btn-secondary {
  background: transparent;
  color: #8A2BE2;
  border: 2px solid #8A2BE2;
  padding: 0.75rem 1.5rem;
  border-radius: 12px;
  font-weight: 600;
}

/* Icon Button */
.btn-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
}
```

### Cards
```css
/* Basic Card */
.card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

/* Glass Card */
.card-glass {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

/* Interactive Card */
.card-interactive {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

.card-interactive:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
}
```

### Form Elements
```css
/* Input Field */
.input-field {
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  padding: 12px 16px;
  color: white;
  font-size: 1rem;
}

.input-field:focus {
  outline: none;
  border-color: #8A2BE2;
  box-shadow: 0 0 0 3px rgba(138, 43, 226, 0.1);
}

/* Select Dropdown */
.select-dropdown {
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  padding: 12px 16px;
  color: white;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg...");
  background-position: right 16px center;
}
```

## Interactive Elements

### Loading States
```css
/* Spinner */
.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: #8A2BE2;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Skeleton Loader */
.skeleton {
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.1) 25%,
    rgba(255, 255, 255, 0.2) 50%,
    rgba(255, 255, 255, 0.1) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
```

### Progress Indicators
```css
/* Progress Bar */
.progress-bar {
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #FF6B35 0%, #8A2BE2 100%);
  border-radius: 4px;
  transition: width 0.3s ease;
}
```

## Audio Interface Components

### Recording Controls
```css
/* Record Button */
.btn-record {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #FF6B35 0%, #FF6B35 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 32px rgba(255, 107, 53, 0.4);
  transition: all 0.3s;
}

.btn-record.recording {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(255, 107, 53, 0.7); }
  70% { box-shadow: 0 0 0 20px rgba(255, 107, 53, 0); }
  100% { box-shadow: 0 0 0 0 rgba(255, 107, 53, 0); }
}
```

### Waveform Visualization
```css
/* Waveform Container */
.waveform {
  height: 100px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  position: relative;
  overflow: hidden;
}

.waveform-bar {
  position: absolute;
  bottom: 0;
  width: 4px;
  background: linear-gradient(to top, #8A2BE2, #00D4FF);
  border-radius: 2px 2px 0 0;
}
```

### Playback Controls
```css
/* Playback Progress */
.playback-progress {
  height: 4px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
  position: relative;
}

.playback-progress-filled {
  height: 100%;
  background: #8A2BE2;
  border-radius: 2px;
  position: absolute;
  left: 0;
  top: 0;
}
```

## AI Intelligence Display

### Priority Badges
```css
/* Priority Badge */
.badge-priority {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.badge-critical { background: #EF4444; color: white; }
.badge-high { background: #F59E0B; color: white; }
.badge-normal { background: #10B981; color: white; }
.badge-low { background: #6B7280; color: white; }
```

### Confidence Indicators
```css
/* Confidence Circle */
.confidence-circle {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: conic-gradient(
    #10B981 0% 85%,
    rgba(255, 255, 255, 0.1) 85% 100%
  );
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  color: white;
}
```

## Iconography

### Icon Sizes
```css
.icon-xs { width: 12px; height: 12px; }
.icon-sm { width: 16px; height: 16px; }
.icon-md { width: 24px; height: 24px; }
.icon-lg { width: 32px; height: 32px; }
.icon-xl { width: 48px; height: 48px; }
```

### Custom Icons (Telephone Theme)
- **Phone Receiver:** Message recording/playback
- **Audio Wave:** Audio processing
- **Brain:** AI intelligence
- **Checklist:** Task extraction
- **Clock:** Processing timeline
- **Search:** Conversation search

## Animation Guidelines

### Duration Scale
```css
/* Fast animations for micro-interactions */
.duration-75 { transition-duration: 75ms; }
.duration-100 { transition-duration: 100ms; }
.duration-150 { transition-duration: 150ms; }

/* Medium animations for state changes */
.duration-200 { transition-duration: 200ms; }
.duration-300 { transition-duration: 300ms; }
.duration-500 { transition-duration: 500ms; }

/* Slow animations for page transitions */
.duration-700 { transition-duration: 700ms; }
.duration-1000 { transition-duration: 1000ms; }
```

### Easing Functions
```css
/* Default easing */
.ease-default { transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1); }

/* Enter animations */
.ease-in { transition-timing-function: cubic-bezier(0.4, 0, 1, 1); }

/* Exit animations */
.ease-out { transition-timing-function: cubic-bezier(0, 0, 0.2, 1); }
```

## Accessibility Guidelines

### Color Contrast
- Text must have minimum 4.5:1 contrast ratio
- Large text (18px+): 3:1 minimum ratio
- Interactive elements: Clear focus states

### Keyboard Navigation
- All interactive elements must be keyboard accessible
- Logical tab order
- Skip navigation links
- Focus traps for modals

### Screen Reader Support
- Semantic HTML structure
- ARIA labels for complex components
- Live regions for dynamic content
- Proper heading hierarchy

### Reduced Motion
- Respect `prefers-reduced-motion` media query
- Provide alternative interactions
- Avoid auto-playing animations

## Empty States Design

### Message Empty State
```css
.empty-state {
  text-align: center;
  padding: 48px 24px;
}

.empty-state-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto 24px;
  opacity: 0.5;
}

.empty-state-title {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 12px;
}

.empty-state-description {
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 24px;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
}
```

### Loading Skeletons
```css
.skeleton-card {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 24px;
}

.skeleton-line {
  height: 20px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  margin-bottom: 12px;
}

.skeleton-line.short { width: 60%; }
.skeleton-line.medium { width: 80%; }
.skeleton-line.long { width: 100%; }
```

## Dark/Light Mode Support

### Theme Variables
```css
:root {
  /* Light theme */
  --color-background: #FFF9F0;
  --color-surface: #FFFFFF;
  --color-text: #2E1B47;
  --color-border: #E5E5E5;
}

@media (prefers-color-scheme: dark) {
  :root {
    /* Dark theme */
    --color-background: #1A1A2E;
    --color-surface: #2E1B47;
    --color-text: #FFFFFF;
    --color-border: rgba(255, 255, 255, 0.2);
  }
}
```

### Implementation
- Use CSS custom properties for theming
- Support system preference detection
- Provide theme toggle in settings
- Test both themes thoroughly

---
*Version: 1.0*
*Last Updated: December 2, 2026*