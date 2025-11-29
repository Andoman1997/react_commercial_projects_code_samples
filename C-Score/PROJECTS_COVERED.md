# Projects Covered

This document lists which projects were analyzed and which code samples were extracted from each.

## Projects Analyzed

### ✅ admin/ (Next.js Admin Panel)
**Status:** Fully covered

**Extracted Samples:**
- Chart components (ChartLine, ChartMap, utils)
- Custom hooks (useFetch, useResetPageOnFilterChange)
- Form controls (ListboxControl)
- Filters (PeriodFilter, BaseFilter)
- Complex views (ItemDetails)
- Utilities (helpers, scoringUtils, urlBuilder, passwordValidation, dataTransform)
- UI components (Pagination)
- Middleware (authentication/authorization)

**Key Technologies:**
- Next.js with TypeScript
- React Query for data fetching
- Chart.js for visualizations
- React Hook Form for forms
- Axios with interceptors

### ✅ landing/ (Nuxt.js Landing Page)
**Status:** Covered

**Extracted Samples:**
- Email lookup and scoring algorithm (EmailLookupScoring.ts)

**Key Technologies:**
- Nuxt.js (Vue.js)
- Complex scoring calculations
- Data transformation algorithms

### ⚠️ internal-admin/ (Internal Admin Panel)
**Status:** Partially covered

**Notes:**
- Similar patterns to admin/ project
- Most complex code patterns already represented in admin/ samples
- Uses similar hooks, components, and utilities

### ⚠️ Landing-RU/ (Russian Landing Page)
**Status:** Partially covered

**Notes:**
- Similar to landing/ project
- Same email lookup logic (already extracted)
- Language-specific differences only

### ⚠️ leak-check/ (Leak Check Service)
**Status:** Reviewed

**Notes:**
- Similar component patterns to landing/
- No additional unique complex algorithms found
- Patterns already represented in other samples

## Summary

**Total Files Extracted:** 21 files
- 8 chart/visualization components
- 2 custom hooks
- 3 form/filter components
- 1 complex view component
- 5 utility modules
- 1 UI component
- 1 middleware
- 1 landing page algorithm

**Projects with Unique Complex Code:**
1. **admin/** - Most complex patterns (charts, state management, middleware)
2. **landing/** - Unique scoring algorithm

**Projects with Similar Patterns:**
- internal-admin/ - Similar to admin/, no unique complex code
- Landing-RU/ - Similar to landing/, language variant only
- leak-check/ - Similar patterns, no unique algorithms

## Code Complexity Highlights

### Most Complex Samples (by category):

1. **Data Visualization:**
   - ChartLine.tsx - Custom Chart.js plugin with overlap detection
   - ChartMap.tsx - Responsive map with dynamic scaling

2. **State Management:**
   - ItemDetails.tsx - URL sync, session storage, browser history

3. **Algorithms:**
   - EmailLookupScoring.ts - Multi-factor scoring calculation
   - scoringUtils.ts - Risk assessment with tiered thresholds

4. **Architecture:**
   - BaseFilter.tsx - Compound component pattern
   - middleware.ts - Authentication/authorization flow

5. **Performance:**
   - ChartLine.tsx - Debouncing, memoization, ResizeObserver
   - ChartMap.tsx - Memoized lookups, responsive calculations

