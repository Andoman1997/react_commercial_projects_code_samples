# Code Examples from Project

This folder contains examples of complex and interesting code that can be demonstrated during interviews and screenings.

## List of Examples

### 1. `01-pwa-api-manager.ts`

**Singleton pattern for managing PWA API calls**

Demonstrates:

- Singleton pattern implementation
- Preventing duplicate API calls
- Debounce mechanism for request optimization
- Managing call state through Map and localStorage
- Integration with React Query via custom hook

### 2. `02-pwa-cache-manager.ts`

**Singleton pattern for managing PWA cache**

Demonstrates:

- Singleton pattern implementation
- Working with Service Worker API
- Cache management via Cache API
- Integration with React via custom hook
- Automatic initialization on page load

### 3. `03-excel-upload-parser.tsx`

**Excel file parsing with data normalization**

Demonstrates:

- Working with ExcelJS library
- Complex data normalization (phones, names)
- Searching and matching data between sheets
- Validation and error handling
- Working with FileReader API

### 4. `04-infinite-scroll-hook.ts`

**Custom hook for infinite scrolling**

Demonstrates:

- Using Intersection Observer API
- Integration with React Query infinite queries
- Proper observer lifecycle management
- TypeScript generics typing
- Performance optimization via useCallback

### 5. `05-receipt-data-hook.ts`

**Complex hook for working with infinite query and caching**

Demonstrates:

- Using React Query infinite queries
- Cache management via useQueryClient
- Cache reset when query parameters change
- Hook composition (useInfiniteScroll)
- Complex query parameter typing

### 6. `06-pdf-browser-handler.ts`

**Complex PDF handling logic for different browsers and platforms**

Demonstrates:

- Browser and platform detection via User Agent
- Handling different response formats (JSON, Blob)
- Creating dynamic HTML pages for PDF preview
- Working with PDF.js for PDF rendering
- Error handling and retry logic
- Analytics integration (Yandex Metrika)

### 7. `07-validation-error-processor.ts`

**Validation error processing and mapping from backend**

Demonstrates:

- Transforming API errors into form errors
- Mapping API fields to component fields
- Handling nested errors
- Contextual error handling (partner vs organization)
- Determining tab with error for navigation

### 8. `08-tabs-hook.ts`

**Hook for managing tabs with URL synchronization**

Demonstrates:

- Synchronizing tab state with URL parameters
- Using Next.js router for navigation
- Memoizing computations via useMemo
- State management via useState and useEffect
- Ability to share links with active tab

### 9. `09-comma-input-handler.ts`

**Complex handling of monetary value input with commas**

Demonstrates:

- Normalizing user input
- Validating comma number format
- Handling multiple commas and dots
- Updating nested state via path
- Creating nested objects when needed
- Handling edge cases (empty values, leading zeros)

## Technologies

- **TypeScript** - strict typing
- **React** - hooks, components
- **React Query** - server state management
- **ExcelJS** - Excel file parsing
- **PDF.js** - working with PDF
- **Intersection Observer API** - infinite scrolling
- **Service Worker API** - PWA functionality
- **Cache API** - cache management

## Usage Examples

For each component/hook there is a usage example file:

- `01-usage-pwa-api-manager.tsx` - usage in PWA prompt
- `02-usage-pwa-cache-manager.tsx` - displaying cache information
- `03-usage-excel-upload.tsx` - Excel upload in modal window
- `04-usage-infinite-scroll.tsx` - list with infinite scrolling
- `05-usage-receipt-data.tsx` - table with filters and infinite scroll
- `06-usage-pdf-handler.tsx` - PDF download in items list
- `07-usage-validation-errors.tsx` - error handling in form
- `08-usage-tabs.tsx` - using tabs with URL synchronization
- `09-usage-comma-input.tsx` - handling monetary values in form

## Components

The `components/` folder contains custom components used in examples. All components are self-contained and include styles (CSS modules) and animations.

### Main Components:

- **Modal** (`components/Modal.tsx`) - modal window with animations, Portal support, Escape to close
- **CustomCard** (`components/CustomCard.tsx`) - card with hover effects
- **CustomButton** (`components/CustomButton.tsx`) - button with style variants, icons, loading state
- **Tabs** (`components/Tabs.tsx`) - tab component with URL synchronization
- **SpriteIcon** (`components/SpriteIcon.tsx`) - component for working with SVG sprites

### Utilities:

- **Portal** (`components/utils/Portal.tsx`) - utility for rendering in portal
- **classNames** (`components/utils/classNames.ts`) - utility for combining CSS classes
- **clsx** (`components/utils/clsx.ts`) - simplified version of clsx library

For more details see `components/README.md`

## Patterns and Practices

- Singleton pattern
- Custom Hooks
- Debounce/Throttle
- Error handling and retry logic
- Caching and request optimization
- Data normalization
- Data mapping between layers
- Portal for modal windows
- CSS modules for styling
- Animations and transitions
