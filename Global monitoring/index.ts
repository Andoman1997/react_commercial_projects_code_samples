/**
 * Portfolio Code Samples - Index
 * 
 * Exports all sample modules for easy importing
 */

// Hooks
export { useMediaQuery } from './hooks/useMediaQuery';
export { default as useOnClickOutside } from './hooks/useOutsideClick';

// Store
export { store, persistor } from './store/store';
export type { RootState, AppStore, AppDispatch } from './store/store';
export { api } from './store/api';
export { catalogReducer, catalogActions } from './store/features/catalog/catalogSlice';
export { bidReducer, bidActions } from './store/features/bid/bidSlice';

// Utils
export { crossBrowserListener } from './utils/reduxpersist-listener';

// Components
export { default as Select } from './components/Select/Select';
export type { Option, SelectProps } from './components/Select/Select';
export { default as FilterSearch } from './components/FilterSearch/FilterSearch';
export { Timer, zeroPad } from './components/Timer/Timer';
export * from './components/OrderCard/utils';

