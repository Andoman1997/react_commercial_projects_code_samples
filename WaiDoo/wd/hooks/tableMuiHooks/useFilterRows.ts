import { useState } from 'react';

interface Data {
  [key: string]: string | number | undefined;
}

interface IFilters {
  [key: string]: string | undefined;
}

/**
 * Custom hook for filtering table rows based on multiple column filters.
 * Performs case-insensitive substring matching.
 */
export function useFilterRows<T extends IFilters>(initialFilters: T, rows: Data[]) {
  const [filters, setFilters] = useState(initialFilters);

  const handleFilterChange = (column: keyof T, value: string) => {
    setFilters(prevFilters => ({
      ...prevFilters,
      [column]: value.toLowerCase(),
    }));
  };

  const filteredRows = rows?.filter(row => {
    if (!filters) {
      return true;
    }

    return Object.entries(filters).every(([column, filterValue]) => {
      if (!filterValue) {
        return true;
      }

      const value = (row[column] ?? '').toString().toLowerCase();
      return value.includes(filterValue.toString().toLowerCase());
    });
  });

  return {
    filters,
    handleFilterChange,
    filteredRows,
  };
}

