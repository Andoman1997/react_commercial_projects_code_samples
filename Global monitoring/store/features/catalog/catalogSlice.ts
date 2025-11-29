import { createSlice } from '@reduxjs/toolkit';
import { catalogApi } from './catalog.api';

interface CatalogState {
  categories: null;
  subcategories: null;
  variants: null;
  searchItems: [];
  searchNewItems: [];
  isLoading: boolean;
  isNewItemsLoading: boolean;
}

const initialState: CatalogState = {
  categories: null,
  subcategories: null,
  variants: null,
  searchItems: [],
  searchNewItems: [],
  isLoading: false,
  isNewItemsLoading: false,
};

/**
 * Redux slice using RTK Query matchers for automatic state updates.
 * Demonstrates:
 * - Handling pending/fulfilled/rejected states for multiple endpoints
 * - Conditional state updates based on existing data
 * - Accumulating paginated results
 */
export const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {},
  extraReducers: builder => {
    // Category endpoints
    builder.addMatcher(catalogApi.endpoints.getCategories.matchFulfilled, (state, action) => {
      state.categories = action.payload;
    });

    builder.addMatcher(catalogApi.endpoints.getSubcategories.matchFulfilled, (state, action) => {
      state.subcategories = action.payload;
    });

    builder.addMatcher(
      catalogApi.endpoints.getVariants.matchFulfilled,
      (state, action) => {
        state.variants = action.payload;
      },
    );

    // Initial search query lifecycle
    builder.addMatcher(catalogApi.endpoints.getItems.matchPending, state => {
      state.isLoading = true;
    });

    builder.addMatcher(catalogApi.endpoints.getItems.matchFulfilled, (state, action) => {
      state.isLoading = false;
      const { searchItems } = action.payload;
      state.searchItems = searchItems;

      // Clear paginated results when new search is performed
      if (state.searchNewItems.length) {
        state.searchNewItems = [];
      }
    });

    builder.addMatcher(catalogApi.endpoints.getItems.matchRejected, state => {
      state.isLoading = false;
    });

    // Pagination query lifecycle
    builder.addMatcher(catalogApi.endpoints.getMoreItems.matchPending, state => {
      state.isNewItemsLoading = true;
    });

    builder.addMatcher(catalogApi.endpoints.getMoreItems.matchFulfilled, (state, action) => {
      state.isNewItemsLoading = false;
      const { searchItems } = action.payload;
      // Accumulate paginated results
      state.searchNewItems = [...state.searchNewItems, searchItems].flat() as any;
    });

    builder.addMatcher(catalogApi.endpoints.getMoreItems.matchRejected, state => {
      state.isNewItemsLoading = false;
    });
  },
});

export const catalogActions = catalogSlice.actions;
export const catalogReducer = catalogSlice.reducer;

