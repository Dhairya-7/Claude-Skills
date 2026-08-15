# Phase 3: UI Design — Visual Mockups & Component Specs

Generate 2-3 visual mockup variants and let the user select one.

## Objectives
1. Create 2-3 HTML mockup variants that match project aesthetics
2. Show component hierarchy and props
3. Generate component specifications document

## Output Files
- `variant-1-{name}.html` — First design option
- `variant-2-{name}.html` — Second design option
- `variant-3-{name}.html` — Optional third option
- `selected-design.html` — User's chosen variant
- `component-specs.md` — Detailed component specs

## Component Specifications Template

```markdown
# Component Specifications

## PaymentForm Component

### Purpose
Allows users to add a new payment method during onboarding.

### Props
- `onSubmit: (data) => Promise<void>` — Called when form is submitted
- `isLoading?: boolean` — Show loading state
- `initialValues?: PaymentFormData` — Pre-populate form

### State
- `formData: PaymentFormData`
- `errors: Record<string, string>`
- `isValidating: boolean`

### Behavior
1. User enters payment details
2. Form validates on blur
3. Submit button shows loading spinner while processing
4. On success, close modal and show success toast
5. On error, display error message in form

### Styling
- Use project's primary brand color for CTA button
- Match existing form styling (spacing, fonts, etc.)
- Mobile-responsive: full-width on small screens
