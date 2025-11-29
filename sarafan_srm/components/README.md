# Components

This folder contains custom components used in code examples.

## Components

### Modal
Modal window with animations and Portal support.

**Features:**
- Open/close animation (scale transform)
- Close on Escape
- Close on overlay click
- Lazy loading
- Back button support
- Uses Portal for rendering outside main DOM

**Files:**
- `Modal.tsx` - component
- `Modal.module.css` - styles with animations

### CustomCard
Card with hover effects support.

**Features:**
- Hover effect with border change
- Flexible styling via props
- Event support (onClick, onMouseEnter, onMouseLeave)

**Files:**
- `CustomCard.tsx` - component
- `CustomCard.module.css` - styles

### CustomButton
Button with various style variants.

**Features:**
- Variants: contained, outlined, text
- Icon support (startIcon, endIcon)
- Loading state with animation
- Custom colors for outlined variant
- Full width (fullWidth)

**Files:**
- `CustomButton.tsx` - component
- `CustomButton.module.css` - styles with animations

### Tabs
Tab component with URL synchronization.

**Features:**
- Uses `useTabs` hook for state management
- Synchronization with URL parameters
- Switch animations
- Alignment support (leftSided)

**Files:**
- `Tabs.tsx` - component
- `Tabs.module.css` - styles

### SpriteIcon
Component for working with SVG sprites.

**Features:**
- Load sprite once (singleton pattern)
- Hover color support
- Custom size via fontSize
- Error handling for loading

**Files:**
- `SpriteIcon.tsx` - component

## Utilities

### Portal
Utility for rendering components in portal (outside main DOM tree).

**Files:**
- `utils/Portal.tsx`

### classNames
Utility for combining CSS classes with modifiers.

**Files:**
- `utils/classNames.ts`

### clsx
Simplified version of clsx library for combining classes.

**Files:**
- `utils/clsx.ts`

## Usage

All components are exported from `index.ts`:

```typescript
import { Modal, CustomCard, CustomButton, Tabs } from './components';
```

## Styles

All components use CSS modules for style isolation. Animations are implemented via CSS transitions and transforms.
