/**
 * debounce - Performance Optimization Utility
 * 
 * Demonstrates debouncing async and sync functions to reduce
 * unnecessary API calls and improve performance.
 */

import { debounce } from './debounce';

// Example 1: Debouncing search input
const searchApi = async (query: string) => {
  const response = await fetch(`endpoint/search?q=${query}`);
  return response.json();
};

const debouncedSearch = debounce(searchApi, 300);

// Usage in component
function SearchComponent() {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    debouncedSearch(query).then(results => {
      console.log('Search results:', results);
    });
  };

  return <input type='text' onChange={handleInputChange} />;
}

// Example 2: Debouncing form validation
const validateForm = (formData: any) => {
  // Expensive validation logic
  return { isValid: true, errors: [] };
};

const debouncedValidation = debounce(validateForm, 500);

// Example 3: Debouncing resize handler
const handleResize = () => {
  console.log('Window resized');
  // Expensive layout calculations
};

const debouncedResize = debounce(handleResize, 250);

window.addEventListener('resize', () => {
  debouncedResize();
});

// Example 4: With useMemo in React component
import { useMemo } from 'react';

function SearchInput() {
  const debouncedSearchHandler = useMemo(() => {
    return debounce((text: string) => {
      console.log('Searching for:', text);
    }, 800);
  }, []);

  return (
    <input
      onChange={e => debouncedSearchHandler(e.target.value)}
      placeholder='Search...'
    />
  );
}

