/**
 * deepEqual - Deep Equality Comparison
 * 
 * Demonstrates deep equality comparison for complex objects
 */

import { deepEqual } from '../deepEqual';

// Example 1: Primitive comparison
console.log(deepEqual(5, 5)); // true
console.log(deepEqual('hello', 'world')); // false

// Example 2: NaN handling
console.log(deepEqual(NaN, NaN)); // true

// Example 3: Array comparison
const arr1 = [1, 2, { a: 3 }];
const arr2 = [1, 2, { a: 3 }];
const arr3 = [1, 2, { a: 4 }];
console.log(deepEqual(arr1, arr2)); // true
console.log(deepEqual(arr1, arr3)); // false

// Example 4: Nested object comparison
const obj1 = {
  user: {
    name: 'John',
    age: 30,
    preferences: {
      theme: 'dark',
      notifications: true,
    },
  },
  tags: ['admin', 'user'],
};

const obj2 = {
  user: {
    name: 'John',
    age: 30,
    preferences: {
      theme: 'dark',
      notifications: true,
    },
  },
  tags: ['admin', 'user'],
};

const obj3 = {
  user: {
    name: 'John',
    age: 31, // Different age
    preferences: {
      theme: 'dark',
      notifications: true,
    },
  },
  tags: ['admin', 'user'],
};

console.log(deepEqual(obj1, obj2)); // true
console.log(deepEqual(obj1, obj3)); // false

// Example 5: Date comparison
const date1 = new Date('2023-01-01');
const date2 = new Date('2023-01-01');
const date3 = new Date('2023-01-02');
console.log(deepEqual(date1, date2)); // true
console.log(deepEqual(date1, date3)); // false

// Example 6: Use in React component for memoization
import React, { useMemo } from 'react';

function MyComponent({ data }: { data: any }) {
  const processedData = useMemo(() => {
    // Expensive computation
    return processData(data);
  }, [data]); // This won't work properly without deep equality

  // Better approach with deep equality
  const processedDataWithDeepEqual = useMemo(() => {
    return processData(data);
  }, [JSON.stringify(data)]); // Or use a custom hook with deepEqual

  return <div>{/* Render component */}</div>;
}

function processData(data: any) {
  // Some processing
  return data;
}

