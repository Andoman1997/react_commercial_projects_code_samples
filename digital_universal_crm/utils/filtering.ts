/**
 * Advanced Filtering Utilities
 * 
 * Complex multi-property search with nested object support
 * Handles filtering across multiple fields with case-insensitive matching
 */

interface FilterOptions {
  [key: string]: any;
}

/**
 * Applies complex filtering to data array
 * 
 * Features:
 * - Multi-property search (searches across multiple fields)
 * - Nested object property access
 * - Case-insensitive matching
 * - Multiple filter conditions (AND logic)
 * - Type-safe filtering
 * 
 * @param data - Array of items to filter
 * @param query - Search query string
 * @param filters - Object with filter conditions
 * @param searchProperties - Array of property names to search in
 * @returns Filtered array
 */
export function applyFilters<T extends Record<string, any>>(
  data: T[],
  query: string,
  filters: FilterOptions,
  searchProperties: string[]
): T[] {
  if (!data || data.length === 0) return [];

  return data.filter((item) => {
    let matches = true;

    // Text search across multiple properties
    if (query) {
      let containsQuery = false;

      searchProperties.forEach((property) => {
        // Handle nested properties (e.g., "car.model")
        const value = getNestedProperty(item, property);
        
        if (value?.toString().toLowerCase().includes(query.toLowerCase())) {
          containsQuery = true;
        }
      });

      if (!containsQuery) {
        matches = false;
      }
    }

    // Apply additional filters (AND logic)
    Object.keys(filters).forEach((key) => {
      const filterValue = filters[key];
      
      // Skip null/undefined filters
      if (filterValue == null || filterValue === 'ALL' || filterValue === 'all') {
        return;
      }

      const itemValue = getNestedProperty(item, key);
      
      if (itemValue !== filterValue) {
        matches = false;
      }
    });

    return matches;
  });
}

/**
 * Gets nested property value using dot notation
 * Handles both flat and nested object properties
 * 
 * @param obj - Object to get property from
 * @param path - Property path (supports dot notation)
 * @returns Property value or undefined
 */
function getNestedProperty(obj: any, path: string): any {
  const keys = path.split('.');
  let current = obj;

  for (const key of keys) {
    if (current == null) return undefined;
    current = current[key];
  }

  return current;
}

/**
 * Applies pagination to filtered data
 * 
 * @param data - Array to paginate
 * @param page - Current page (0-indexed)
 * @param limit - Items per page
 * @returns Paginated array slice
 */
export function applyPagination<T>(
  data: T[],
  page: number,
  limit: number
): T[] {
  if (!data || data.length === 0) return [];
  
  const startIndex = page * limit;
  const endIndex = startIndex + limit;
  
  return data.slice(startIndex, endIndex);
}

/**
 * Example usage:
 * 
 * const searchProperties = [
 *   'car_model_full',
 *   'car_license_plate',
 *   'car.licensePlate',  // nested property
 *   'client.name'
 * ];
 * 
 * const filters = {
 *   status: 'active',
 *   category: 'premium'
 * };
 * 
 * const filtered = applyFilters(cars, 'toyota', filters, searchProperties);
 * const paginated = applyPagination(filtered, 0, 10);
 */

