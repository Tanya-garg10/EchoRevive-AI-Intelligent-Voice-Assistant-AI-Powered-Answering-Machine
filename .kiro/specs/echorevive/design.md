# EchoRevive AI - Design Specification

## 1. Visual Design Identity

### Color Palette
- **Primary Colors:**
  - Midnight Purple: `#2E1B47` (Deep, mysterious base)
  - Halloween Orange: `#FF6B35` (Warm, energetic accent)
  - Soft Cream: `#FFF9F0` (Clean background)
  - Electric Violet: `#8A2BE2` (AI/tech accent)
  - Subtle Cyan: `#00D4FF` (Interactive elements)

- **Gradients:**
  - Primary Gradient: `#2E1B47` → `#8A2BE2` (45°)
  - Accent Gradient: `#FF6B35` → `#FF9E6D`
  - Glass Effect: `rgba(255, 255, 255, 0.1)` → `rgba(255, 255, 255, 0.05)`

### Typography
- **Headings:** Inter (Sans-serif) - Bold weights
- **Body:** Inter (Sans-serif) - Regular weights
- **Code:** JetBrains Mono (Monospace)
- **Scale:** Modular scale with base 1.25

### Design Elements
- **Glass Morphism:** Frosted glass effects with backdrop blur
- **Neon Glows:** Subtle neon effects on interactive elements
- **Retro Telephone Elements:** Vintage telephone dials, receiver shapes
- **Audio Waveforms:** Animated, stylized waveforms
- **Skeuomorphic Cards:** Depth and shadow for premium feel

## 2. Layout Design

### Landing Page Structure
```
┌─────────────────────────────────────┐
│           Navigation Bar            │
├─────────────────────────────────────┤
│          Hero Section               │
│  "Your Old Answering Machine..."    │
├─────────────────────────────────────┤
│      How EchoRevive Works           │
│      [Visual Flow Diagram]          │
├─────────────────────────────────────┤
│      Core AI Capabilities           │
│      [Feature Cards Grid]           │
├─────────────────────────────────────┤
│      Interactive Demo Preview       │
│      [Live Demo Component]          │
├─────────────────────────────────────┤
│      Technology Stack               │
│      [Tech Icons with Descriptions] │
├─────────────────────────────────────┤
│            Footer                   │
└─────────────────────────────────────┘
```

### Dashboard Layout
```
┌─────────────────────────────────────┐
│  Sidebar Navigation │ Main Content  │
│  • Dashboard        │ ┌──────────┐ │
│  • Voicemail        │ │ Stats    │ │
│  • Recording Studio │ │ Cards    │ │
│  • Task Center      │ └──────────┘ │
│  • Conversation Mem │               │
│  • Settings         │ ┌──────────┐ │
│                     │ │ Activity │ │
│                     │ │ Chart    │ │
│                     │ └──────────┘ │
│                     │               │
│                     │ ┌──────────┐ │
│                     │ │ Recent   │ │
│                     │ │ Messages │ │
│                     │ └──────────┘ │
└─────────────────────────────────────┘
```

## 3. Component Design System

### Button Styles
- **Primary Button:** Purple gradient with white text, rounded corners, hover glow
- **Secondary Button:** Transparent with purple border, subtle hover effect
- **Danger Button:** Orange gradient for destructive actions
- **Icon Button:** Circular with icon only, glass morphism effect

### Card Design
- **Elevation Levels:**
  - Level 1: Subtle shadow for content cards
  - Level 2: Medium shadow for interactive cards
  - Level 3: Deep shadow for modal overlays
- **Corner Radius:** 12px (consistent across components)
- **Padding:** 24px outer, 16px inner

### Form Elements
- **Input Fields:** Glass background, purple focus ring
- **Select Dropdowns:** Custom styled with chevron icon
- **Checkboxes/Radio:** Custom purple styling
- **File Upload:** Drag-and-drop zone with visual feedback

## 4. Interaction Design

### Animations
- **Page Transitions:** Fade in/out (300ms)
- **Card Hover:** Scale up 1.02, shadow elevation
- **Button Press:** Scale down 0.98
- **Loading States:** Pulsing gradient, spinner animations
- **Success/Error:** Slide-in notifications

### Micro-interactions
- **Recording Indicator:** Pulsing red dot with wave animation
- **Audio Playback:** Animated waveform during playback
- **Priority Badges:** Color-coded with subtle animation
- **Task Completion:** Checkmark animation with confetti

## 5. Responsive Design Breakpoints

- **Mobile:** < 640px (single column layout)
- **Tablet:** 640px - 1024px (two column layout)
- **Desktop:** > 1024px (full dashboard layout)
- **Widescreen:** > 1440px (expanded layout)

## 6. Iconography

- **System Icons:** Lucide React library
- **Custom Icons:** Telephone receiver, audio wave, brain (AI), task list
- **Size Scale:** 16px, 20px, 24px, 32px, 48px
- **Color States:** Default, Hover, Active, Disabled

## 7. Empty States Design

- **No Messages:** Illustration + "No voicemails yet" + CTA to record
- **No Tasks:** Illustration + "No tasks extracted" + Explanation
- **Loading:** Skeleton screens matching component structure
- **Error:** Illustration + clear error message + recovery action

## 8. Audio Interface Design

### Recording Studio Components
```
┌─────────────────────────────────────┐
│  Recording Status: [● Recording]    │
│  Timer: 00:45                       │
│  ┌─────────────────────────────┐   │
│  │      Waveform Visualization │   │
│  └─────────────────────────────┘   │
│  [● Record] [❚❚ Pause] [■ Stop]   │
│  Upload Audio: [📁 Browse...]      │
│  [Submit for Analysis]             │
└─────────────────────────────────────┘
```

### Audio Playback Controls
- **Play/Pause Button:** Toggle with waveform sync
- **Progress Bar:** Custom styled with time indicators
- **Volume Control:** Slider with mute toggle
- **Playback Speed:** 0.5x, 1x, 1.5x, 2x options

## 9. AI Intelligence Display

### Message Analysis Card
```
┌─────────────────────────────────────┐
│ 📞 Message Analysis                  │
│ From: John Doe | 2:30 PM            │
│ Priority: 🟡 High                   │
├─────────────────────────────────────┤
│ Transcription: [Full text here...]  │
│ Summary: [AI-generated summary]     │
├─────────────────────────────────────┤
│ Intent: 📅 Appointment Request      │
│ Entities: [John, tomorrow, 3 PM]    │
│ Actions: [Call back, Schedule]      │
├─────────────────────────────────────┤
│ Suggested Response: [AI-generated]  │
│ Confidence: 92%                     │
└─────────────────────────────────────┘
```

## 10. Echo Intelligence Timeline Design

### Timeline Visualization
```
┌─────────────────────────────────────┐
│  Echo Intelligence Timeline         │
│  ┌───┐    ┌───┐    ┌───┐          │
│  │ 🎤│───▶│ 📝│───▶│ 🧠│          │
│  └───┘    └───┘    └───┘          │
│  Audio    Trans-    Intent         │
│  Received cription  Identified     │
│   2:30 PM  2:31 PM   2:32 PM       │
├─────────────────────────────────────┤
│  ┌───┐    ┌───┐    ┌───┐          │
│  │ ⚡│───▶│ ✅│───▶│ 💬│          │
│  └───┘    └───┘    └───┘          │
│  Priority Actions   Response       │
│  Evaluated Extracted Suggested      │
│   2:33 PM  2:34 PM   2:35 PM       │
└─────────────────────────────────────┘
```

### Resurrection Score Component
```
┌─────────────────────────────────────┐
│  Message Resurrection Score: 87/100 │
│  ┌─────────────────────────────┐   │
│  │ ████████████████████░░░░░░ 87%│   │
│  └─────────────────────────────┘   │
│  Transcription: 95% ✓              │
│  Intent Identification: 88% ✓      │
│  Action Extraction: 82% ✓          │
│  Response Readiness: 83% ✓         │
└─────────────────────────────────────┘
```

## 11. Accessibility Considerations

- **Color Contrast:** WCAG AA compliant (4.5:1 minimum)
- **Keyboard Navigation:** Full tab navigation support
- **Screen Reader:** ARIA labels for all interactive elements
- **Focus Management:** Clear focus indicators
- **Reduced Motion:** Respect user motion preferences

## 12. Design Assets

- **Illustrations:** Custom retro-telephone themed illustrations
- **Icons:** Consistent icon set for all features
- **Backgrounds:** Subtle gradient backgrounds
- **Patterns:** Vintage telephone circuit patterns (subtle)

---
*Last Updated: December 2, 2026*
*Version: 1.0*