# Accessibility — ParkEase AMEF Reference Implementation

## Principles

1. **Status is never color-only** — every status badge includes a text label and an icon
2. **Keyboard navigation** — all interactive elements are focusable and operable via keyboard
3. **Semantic HTML** — proper heading hierarchy, landmark roles, table headers
4. **Screen reader support** — ARIA labels on status badges, dialogs, and navigation

## Implementation

### Focus Management

- Visible focus ring on all interactive elements (2px ring, 2px offset)
- Focus is not removed or hidden
- Dialogs use `role="dialog"` and `aria-modal="true"`

### ARIA Usage

| Component     | ARIA                                                  |
| ------------- | ----------------------------------------------------- |
| Status badges | `role="status"`, `aria-label`                         |
| Navigation    | `aria-label="Main navigation"`, `aria-current="page"` |
| Breadcrumbs   | `aria-label="Breadcrumb"`, `aria-current="page"`      |
| Loading       | `role="status"`, `aria-live="polite"`                 |
| Errors        | `role="alert"`                                        |
| Dialog        | `role="dialog"`, `aria-modal`, `aria-labelledby`      |
| Form fields   | `aria-invalid`, `aria-describedby` for errors         |

### Color Contrast

- All text meets WCAG AA contrast ratios (4.5:1 for body text, 3:1 for large text)
- Status badges use paired foreground/background colors with sufficient contrast
- Focus ring is visible against all backgrounds

### Reduced Motion

- `prefers-reduced-motion: reduce` media query disables animations and transitions
- No auto-playing content

### Tables

- `scope="col"` on header cells
- Semantic `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>` structure

### Mobile

- Safe area insets respected (`env(safe-area-inset-*)`)
- Touch targets meet minimum 44px size
- Mobile navigation uses hamburger menu with `aria-expanded` state

## Prompt 18 Public Monitor

Public filters have visible labels, status is expressed using text and icons rather than color alone, geometry has an accessible list fallback, headings are semantic, timestamps are localized, and polling does not require animation. The map/diagram supports keyboard-accessible links to each Zone. Safety notices are visible on Facility and Zone journeys.
