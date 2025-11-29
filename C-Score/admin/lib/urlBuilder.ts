/**
 * Complex URL building utility with filter handling and parameter normalization.
 * Handles array serialization, "no_data" value filtering, and parameter merging.
 */

/**
 * Checks if a value represents "no data" (either string or array containing only "no_data").
 */
const isNoDataValue = (value: any): boolean => {
  if (value === 'no_data') return true;

  if (Array.isArray(value)) {
    return value.length === 1 && value[0] === 'no_data';
  }

  return false;
};

/**
 * Builds a URL with complex filter parameters.
 * 
 * Features:
 * - Filters out "no_data" values
 * - Handles array parameters (joins with commas)
 * - Normalizes parameter names (e.g., brand -> brands)
 * - Excludes specific parameters from URL
 * - Properly encodes query string
 * 
 * @param itemId - Primary identifier for the resource
 * @param queryParams - Object containing filter parameters
 * @param excludedKeys - Keys to exclude from URL (e.g., ['score', 'rate'])
 * @param basePath - Base path for the URL (default: '/items')
 * @returns Complete URL with query string
 */
export const createUrlWithFilters = (
  itemId: number | string | undefined,
  queryParams?: Record<string, any>,
  excludedKeys: string[] = ['score', 'rate'],
  basePath: string = '/items',
): string => {
  if (!itemId) {
    return basePath;
  }

  if (!queryParams) return `${basePath}?item_id=${itemId}`;

  // Build parameters object
  const params: Record<string, string> = {
    item_id: String(itemId),
  };

  // Add filters, excluding specified keys and "no_data" values
  Object.keys(queryParams).forEach((key) => {
    // Skip excluded parameters
    if (excludedKeys.includes(key)) {
      return;
    }

    const value = queryParams[key];

    // Skip null, undefined, empty strings, and "no_data" values
    if (
      value !== undefined &&
      value !== null &&
      value !== '' &&
      !isNoDataValue(value)
    ) {
      if (Array.isArray(value) && value.length > 0) {
        params[key] = value.join(',');
      } else if (typeof value === 'string') {
        params[key] = value;
      }
    }
  });

  // Handle parameter name normalization (e.g., category -> categories)
  let categoryValue = null;

  // Try primary key first
  if (queryParams.category && !isNoDataValue(queryParams.category)) {
    categoryValue = queryParams.category;
  }
  // Fallback to plural key
  else if (queryParams.categories && !isNoDataValue(queryParams.categories)) {
    categoryValue = queryParams.categories;
  }

  // Add normalized value as plural key
  if (categoryValue !== null) {
    if (Array.isArray(categoryValue) && categoryValue.length > 0) {
      params.categories = categoryValue.join(',');
    } else if (typeof categoryValue === 'string' && categoryValue !== '') {
      params.categories = categoryValue;
    }
  }

  // Build query string
  const queryString = Object.entries(params)
    .map(
      ([key, value]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(value)}`,
    )
    .join('&');

  return `${basePath}?${queryString}`;
};

/**
 * Creates navigation handler with state preservation.
 * Saves current state to history before navigation for back button support.
 * 
 * @param itemId - Resource identifier
 * @param itemData - Current item data to preserve
 * @param queryParams - Current query parameters
 * @param router - Next.js router instance (optional)
 * @returns Generated URL
 */
export const navigateWithState = (
  itemId: number | string,
  itemData: any,
  queryParams?: Record<string, any>,
  router?: any,
): string => {
  const filterParams: Record<string, any> = {};

  // Preserve date range if present
  if (queryParams?.period_start && queryParams?.period_end) {
    filterParams.period_start = queryParams.period_start;
    filterParams.period_end = queryParams.period_end;
  }

  // Handle category parameter normalization
  let categoryValue = null;

  if (itemData?.category && itemData.category !== 'no_data') {
    categoryValue = itemData.category;
  } else if (queryParams?.category && !isNoDataValue(queryParams.category)) {
    categoryValue = queryParams.category;
  } else if (
    queryParams?.categories &&
    !isNoDataValue(queryParams.categories) &&
    ((Array.isArray(queryParams.categories) && queryParams.categories.length > 0) ||
      (typeof queryParams.categories === 'string' && queryParams.categories !== ''))
  ) {
    categoryValue = queryParams.categories;
  }

  if (categoryValue !== null) {
    filterParams.categories = categoryValue;
  }

  // Handle location parameter
  if (itemData?.location && itemData.location !== 'no_data') {
    filterParams.location = itemData.location;
  } else if (
    queryParams?.location &&
    !isNoDataValue(queryParams.location) &&
    ((Array.isArray(queryParams.location) && queryParams.location.length > 0) ||
      (typeof queryParams.location === 'string' && queryParams.location !== ''))
  ) {
    filterParams.location = queryParams.location;
  }

  const url = createUrlWithFilters(itemId, filterParams);

  // Save state to history for back button support
  window.history.pushState(
    {
      type: 'item-card',
      cardData: itemData,
      returnUrl: window.location.href,
      queryParams: queryParams,
    },
    '',
    window.location.href,
  );

  if (router) {
    router.push(url);
  } else {
    window.location.href = url;
  }

  return url;
};

