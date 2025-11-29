import { api } from '../../api';

/**
 * RTK Query endpoints for catalog/search functionality.
 * Demonstrates:
 * - Cascading queries (categories depend on parent selections)
 * - Pagination with skip/take parameters
 * - Conditional query parameters
 */
export const catalogApi = api.injectEndpoints({
  endpoints: build => ({
    getCategories: build.query({
      query: () => `catalog/category`,
      providesTags: ['Catalog'],
    }),
    getSubcategories: build.query({
      query: categoryId => `catalog/category/${categoryId || ''}/subcategory`,
      providesTags: ['Catalog'],
    }),
    getVariants: build.query({
      query: ({ categoryId, subcategoryId }) =>
        `catalog/category/${categoryId || ''}/subcategory/${subcategoryId || ''}/variant`,
      providesTags: ['Catalog'],
    }),
    getItems: build.query({
      query: ({ code, variantId, searchName }) =>
        `catalog/search?code=${code || ''}&variantId=${variantId || ''}&searchName=${
          searchName || ''
        }&take=20&skip=0`,
      providesTags: ['Catalog'],
    }),
    getMoreItems: build.query({
      query: ({ code, variantId, searchName, skip }) =>
        `catalog/search?code=${code || ''}&variantId=${variantId || ''}&searchName=${
          searchName || ''
        }&take=20&skip=${skip}`,
      providesTags: ['Catalog'],
    }),
    getItemById: build.query({
      query: ({ categoryId, itemCode }) =>
        `catalog/category/${categoryId}/item/${itemCode}`,
      providesTags: ['Catalog'],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetSubcategoriesQuery,
  useGetVariantsQuery,
  useGetItemsQuery,
  useGetMoreItemsQuery,
  useGetItemByIdQuery,
} = catalogApi;

