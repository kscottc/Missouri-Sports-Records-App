# MSHSAA School Standings Application - Design Guidelines

## Design Approach
**System Selected:** Material Design
**Rationale:** Information-dense utility application requiring efficient data visualization, clear hierarchy, and established patterns for forms, tables, and search interfaces.

## Typography System
**Font Family:** Roboto (via Google Fonts CDN)
- Display/Headers: Roboto Medium (500) - 24px, 20px, 18px
- Body Text: Roboto Regular (400) - 16px, 14px
- Data Tables: Roboto Mono (400) - 14px for numerical data
- Labels/Captions: Roboto Regular (400) - 12px

## Layout System
**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, and 12
- Component padding: p-4, p-6
- Section margins: mb-6, mb-8
- Card spacing: p-6
- Input fields: p-3
- Table cells: px-4, py-3

**Container Structure:**
- Max width: max-w-6xl for main content
- Full-width tables with horizontal scroll on mobile
- Sidebar width: w-64 (when collapsed: w-16)

## Core Components

### Navigation & Layout
**Top Bar:** Fixed header with app title, saved lists dropdown, settings icon
- Height: h-16
- Persistent across all views

**Main Content Area:** Two-column layout (desktop), stacked (mobile)
- Left: Search/filter panel (w-80 desktop, full-width mobile)
- Right: Results/standings display (flex-1)

### Search Interface
**Search Panel Components:**
- Large search input with icon prefix
- School type filter (High School, Middle School, etc.)
- Sport selector dropdown
- Algorithm/Season selector
- "Add to List" button (primary action)
- Active list indicator

### Data Display
**School Results Table:**
- Sticky header row
- Alternating row backgrounds for readability
- Columns: School Name, City, W-L Record, PF, PA, Win %
- Right-aligned numerical data
- Sortable column headers with icons
- Hover state for rows

**Standings Table:**
- Rank column (bold, larger)
- School name (left-aligned, primary text)
- Stats columns (right-aligned, tabular numerals)
- Divider lines between rank groups (every 4 teams)

### List Management
**Saved Lists Panel:**
- Card-based layout for each saved list
- List name (editable inline)
- School count badge
- Quick actions: View, Edit, Delete, Export
- "Create New List" prominent button

**Active List Display:**
- Chip-based school tags (removable)
- Drag-to-reorder functionality indicated
- Clear visual separation from search results

### Forms & Inputs
**Input Fields:**
- Filled variant (Material Design style)
- Label floats on focus
- Helper text below for guidance
- Error states with red accent

**Buttons:**
- Primary: Elevated with shadow
- Secondary: Outlined style
- Text buttons for tertiary actions
- Icon buttons for compact actions

**Dropdowns/Selects:**
- Native select styling enhanced
- Clear visual hierarchy
- Icons for expand/collapse

### Feedback Elements
**Loading States:**
- Linear progress bar below header
- Skeleton screens for table content
- Subtle pulse animation

**Empty States:**
- Centered icon + message
- Suggested action button
- Helpful context text

**Error Messages:**
- Toast notifications (top-right)
- Inline validation messages
- Clear error recovery instructions

## Component Interactions
**Search Flow:**
1. Type in search → Live suggestions appear
2. Select school → Preview card shows
3. Add to list → Confirmation animation
4. View standings → Smooth scroll to results

**Table Interactions:**
- Click row to expand details
- Sort by clicking column headers
- Export button generates CSV

## Animation Strategy
Minimal, purposeful animations only:
- Smooth transitions for panel expand/collapse (200ms)
- Fade-in for new data (150ms)
- Button ripple effect (Material Design standard)
- No scroll-triggered animations
- No decorative animations

## Responsive Behavior
**Desktop (≥1024px):** Side-by-side search + results
**Tablet (768-1023px):** Collapsible search panel
**Mobile (<768px):** Stacked layout, bottom sheet for filters

## Accessibility
- High contrast between text and backgrounds
- Focus indicators on all interactive elements
- ARIA labels for icon-only buttons
- Keyboard navigation for all functions
- Screen reader announcements for dynamic content updates

## Images
**No hero image required.** This is a utility application focused on data display and functionality. The interface should be clean and unobstructed, prioritizing efficient access to information over visual marketing elements.