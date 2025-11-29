# Code Samples Portfolio

This folder contains selected code samples from a production React/Next.js application, demonstrating complex technical implementations and architectural patterns.

## Overview

These samples showcase:
- Advanced state management with Redux Toolkit and RTK Query
- SSR-aware hooks and components
- Complex business logic and state machines
- Performance optimizations with memoization
- Cross-browser synchronization
- Infinite scroll pagination
- Real-time countdown timers
- Advanced filtering and search

## Samples

### Hooks

#### `hooks/useMediaQuery.ts`
SSR-aware media query hook with proper cleanup and browser compatibility. Handles server-side rendering, window.matchMedia availability, and prevents memory leaks.

**Key features:**
- SSR-safe initialization
- Automatic cleanup on unmount
- Support for custom SSR matchMedia functions
- Browser compatibility checks

#### `hooks/useOutsideClick.ts`
Hook to detect clicks outside a referenced element. Useful for closing dropdowns, modals, or popovers. Handles both mouse and touch events for mobile support.

### Store

#### `store/store.ts`
Multi-layer Redux persistence configuration with cross-browser tab synchronization. Demonstrates:
- Selective state persistence (whitelisting)
- Multiple persist configurations for different state slices
- Cross-browser tab synchronization via storage events
- Proper middleware configuration for RTK Query

#### `store/api.ts`
RTK Query API configuration with OIDC token injection. Automatically attaches authentication tokens to all requests and handles token refresh via OIDC client.

**Key features:**
- Automatic token injection from localStorage
- Error handling for token parsing
- CORS headers configuration
- Aggressive cache invalidation for real-time data

#### `store/features/catalog/catalogSlice.ts`
Redux slice using RTK Query matchers for automatic state updates. Demonstrates handling pending/fulfilled/rejected states for multiple endpoints, conditional state updates, and accumulating paginated results.

#### `store/features/bid/bidSlice.ts`
Shopping cart/bid management slice with business logic including quantity accumulation, max limit enforcement, and item editing.

### Components

#### `components/FilterSearch/FilterSearch.tsx`
Advanced search component with cascading dependent selects, infinite scroll pagination, conditional query skipping, and URL state synchronization.

**Key features:**
- Cascading queries (category → subcategory → variant)
- Infinite scroll with automatic pagination
- Debounced search with skip flags
- URL state synchronization

#### `components/Select/Select.tsx`
Advanced select component with searchable dropdown, transliteration support for internationalization, click-outside detection, and optimized re-renders.

**Key features:**
- Memoized filtering for performance
- Support for transliteration search
- Click-outside detection
- Optimized re-renders with useMemo

#### `components/Timer/Timer.tsx`
Real-time countdown timer component with precise time calculations, automatic updates every second, and memoized countdown calculations.

**Key features:**
- Precise time calculations using date-fns
- Automatic updates every second
- Memoized calculations
- Zero-padding for display

#### `components/OrderCard/utils.tsx`
Order status state machine utilities managing complex order lifecycle states with visual indicators. Each status can optionally include document download links.

**Key features:**
- State machine pattern for order lifecycle
- Conditional rendering based on status
- Document download link integration
- Visual status indicators

### Utils

#### `utils/reduxpersist-listener.ts`
Cross-browser tab synchronization listener for redux-persist. When localStorage changes in one tab (via storage event), this function rehydrates the Redux store in other tabs.

## Technical Highlights

1. **State Management**: Multi-layer Redux persistence with selective whitelisting and cross-browser synchronization
2. **Performance**: Extensive use of memoization (useMemo) to prevent unnecessary recalculations
3. **SSR Compatibility**: Hooks and components designed to work seamlessly with Next.js server-side rendering
4. **Type Safety**: Full TypeScript implementation with proper type inference
5. **Error Handling**: Graceful error handling in API configuration and token parsing
6. **Memory Management**: Proper cleanup in useEffect hooks to prevent memory leaks
7. **Real-time Updates**: Polling intervals and automatic refetching for live data

## Usage

Each sample includes:
- The main implementation file
- An example file demonstrating usage (`.example.tsx`)
- Comments explaining complex logic and edge cases

## Notes

- All sensitive data (API URLs, tokens, domain-specific names) has been sanitized
- Domain-specific field names have been renamed to neutral synonyms
- Code maintains natural, human-written style
- Comments focus on intention, reasoning, and edge cases

