# Code Samples Portfolio

This folder contains carefully selected code samples from a production React/Next.js application, demonstrating advanced patterns, complex state management, and sophisticated UI components.

## Overview

These samples showcase:
- **Complex data visualization** with custom Chart.js plugins
- **Advanced state management** with URL synchronization and session persistence
- **Performance optimizations** with memoization and debouncing
- **Sophisticated form controls** with search and filtering
- **Custom React hooks** for reusable business logic
- **Type-safe API abstractions** with React Query

## Project Structure

```
C-Score/
├── admin/
│   ├── components/
│   │   ├── charts/          # Advanced chart components
│   │   ├── controls/        # Complex form controls
│   │   └── filters/        # Date range filters
│   ├── hooks/               # Custom React hooks
│   ├── lib/                 # Utility functions
│   └── views/               # Complex view components
└── README.md
```

## Samples

### 1. Chart Components (`admin/components/charts/`)

#### ChartLine.tsx
A sophisticated line chart component with:
- **Custom Chart.js plugin** for vertical value indicators on hover
- **Automatic period detection** (days/months/quarters) based on date range
- **Responsive label rendering** that adapts to container width
- **Dark/light theme support** with automatic detection
- **Missing date filling** for continuous visualization
- **Debounced resize handling** for performance

**Key Features:**
- Custom `VerticalValuesPlugin` that handles overlap detection and dynamic positioning
- Smart label visibility calculation based on available space
- Timeline data processing with aggregation for months/quarters
- Deep merge of chart options for extensibility

#### ChartMap.tsx
Interactive world map component with:
- **Responsive scaling** based on viewport width
- **O(1) country data lookup** using memoized maps
- **Tooltip integration** for country statistics
- **Performance optimization** with React.memo

#### utils.tsx
Chart utility functions for:
- Date range filling and gap interpolation
- Time period grouping (days/months/quarters)
- Timeline data processing with aggregation
- Y-axis tick generation with smart rounding

### 2. Custom Hooks (`admin/hooks/`)

#### useFetch.ts
Type-safe React Query wrapper with:
- **Automatic token injection** via Axios interceptors
- **401/403 error handling** with automatic redirect
- **Query key generation** from endpoint and params
- **Mutation cache invalidation** on success
- **Array parameter handling** in query strings

#### useResetPageOnFilterChange.ts
Smart pagination reset hook:
- **Deep equality checking** to detect actual filter changes
- **Automatic page reset** when filters change
- **Reusable across components** with configurable filter keys

### 3. Form Controls (`admin/components/controls/`)

#### ListboxControl.tsx
Advanced multi-select with:
- **Real-time search filtering**
- **Dynamic width matching** between button and dropdown
- **Scroll-to-top on search** for better UX
- **React Hook Form integration**
- **Custom option rendering** support

### 4. Filters (`admin/components/filters/`)

#### PeriodFilter.tsx
Date range filter with:
- **localStorage persistence** per filter instance
- **Preset shortcuts** (today, yesterday, last week, etc.)
- **Localized date formatting**
- **Custom control and footer** components
- **Multiple filter instances** with independent state

### 5. Complex Views (`admin/views/`)

#### ItemDetails.tsx (formerly AffiliateDetails.tsx)
Demonstrates advanced state management:
- **URL synchronization** - Filters and pagination synced with URL
- **Session storage persistence** - Selected items persist across navigation
- **Browser history handling** - Custom popstate for back/forward
- **Shallow routing** - URL updates without page reloads
- **Filter state management** - Complex filter state with URL updates

### 6. Utilities (`admin/lib/`)

#### helpers.ts
Collection of utility functions:
- **parseSearchParams** - Handles complex URL parameter parsing (arrays, objects)
- **JWT parsing** - Base64url decoding and payload extraction
- **Cookie management** - Server/client-side cookie handling
- **Date/email validation** - Format validation utilities

## Folder Contents

### `admin/components/charts/`

Contains advanced chart visualization components:

- **ChartLine.tsx** - Line chart component with custom Chart.js plugin, responsive label rendering, automatic period detection, and theme support
- **ChartMap/ChartMap.tsx** - Interactive world map component with responsive scaling and country data visualization
- **ChartMap/Geography.tsx** - Memoized geography component for map rendering with tooltip support
- **utils.tsx** - Utility functions for date processing, timeline aggregation, period grouping, and chart configuration

### `admin/components/controls/`

Contains complex form control components:

- **ListboxControl.tsx** - Multi-select dropdown with real-time search filtering, dynamic width matching, and React Hook Form integration

### `admin/components/filters/`

Contains filter components:

- **PeriodFilter.tsx** - Date range picker with localStorage persistence, preset shortcuts, and localized formatting
- **BaseFilter.tsx** - Compound component pattern implementation for filter management with Filter.Item, Filter.Group, and Filter.Label sub-components

### `admin/hooks/`

Contains custom React hooks:

- **useFetch.ts** - React Query wrapper with Axios interceptors, automatic token injection, error handling, and type-safe API calls
- **useResetPageOnFilterChange.ts** - Hook that automatically resets pagination when specified filters change using deep equality checking

### `admin/views/`

Contains complex view components:

- **ItemDetails.tsx** - Component demonstrating advanced state management patterns including URL synchronization, session storage persistence, browser history handling, and shallow routing

### `admin/lib/`

Contains utility functions:

- **helpers.ts** - Collection of utility functions including URL parameter parsing, JWT token parsing, cookie management, date/email validation, and number formatting
- **scoringUtils.ts** - Risk assessment algorithms for calculating risk levels, social profile levels, and status categorization based on thresholds
- **urlBuilder.ts** - Complex URL building utility with filter handling, parameter normalization, array serialization, and "no_data" value filtering
- **passwordValidation.ts** - Comprehensive password validation with multiple criteria (length, uppercase, lowercase, numbers, special characters) and React Hook Form integration
- **dataTransform.ts** - Data transformation utilities for converting raw API data into chart-ready formats with customizable labels and colors

### `admin/`

Contains Next.js configuration:

- **middleware.ts** - Authentication and authorization middleware with token validation, expiration checking, role-based access control, and automatic redirects

### `admin/components/ui/`

Contains UI components:

- **Pagination.tsx** - Advanced pagination component with direct page input, validation, bounds checking, per-page selection, and keyboard navigation

### `landing/components/`

Contains landing page components:

- **EmailLookupScoring.ts** - Email lookup and scoring algorithm that calculates risk scores, social scores, incident analysis, and percentage offsets from API responses

## Technical Highlights

### Performance Optimizations
- **Memoization** - Extensive use of `useMemo` and `useCallback` to prevent unnecessary re-renders
- **Debouncing** - Window resize handlers debounced to reduce computation
- **React.memo** - Components memoized to prevent prop-based re-renders
- **Lazy evaluation** - Query hooks support conditional fetching

### Type Safety
- **Generics** - Extensive use of TypeScript generics for reusable components
- **Type inference** - Leverages TypeScript's inference for cleaner code
- **Strict typing** - All API responses and form values are typed

### State Management Patterns
- **URL as source of truth** - Filters and pagination synced with URL
- **Session persistence** - Critical state persisted across navigation
- **Optimistic updates** - Mutations invalidate cache for immediate UI updates

### Code Quality
- **Separation of concerns** - Utilities, hooks, and components clearly separated
- **Reusability** - Hooks and components designed for reuse
- **Error handling** - Comprehensive error handling in API layer
- **Accessibility** - Proper ARIA labels and keyboard navigation

## Notes

- All API endpoints have been sanitized (replaced with generic names)
- Sensitive data (tokens, IDs) has been removed or replaced
- Domain-specific field names have been generalized
- Code has been slightly refactored for clarity while maintaining original patterns

## Dependencies

Key dependencies used in these samples:
- `react` / `next` - React framework
- `@tanstack/react-query` - Data fetching and caching
- `chart.js` / `react-chartjs-2` - Chart rendering
- `react-hook-form` - Form management
- `dayjs` - Date manipulation
- `date-fns` - Date formatting
- `lodash` - Utility functions (isEqual)
- `axios` - HTTP client

