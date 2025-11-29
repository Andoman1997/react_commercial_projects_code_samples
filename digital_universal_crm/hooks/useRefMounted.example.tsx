import React, { useState } from 'react';
import { useRefMounted } from './useRefMounted';

/**
 * Example: Using useRefMounted to prevent state updates on unmounted components
 * 
 * Demonstrates:
 * - Safe async operations
 * - Preventing memory leaks
 * - Avoiding React warnings
 */
function AsyncDataComponent() {
  const [data, setData] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const isMountedRef = useRefMounted();

  const fetchData = async () => {
    setLoading(true);
    
    try {
      // Simulate API call
      const response = await fetch('endpoint/data');
      const result = await response.json();
      
      // Only update state if component is still mounted
      if (isMountedRef()) {
        setData(result.data);
        setLoading(false);
      }
    } catch (error) {
      // Only update state if component is still mounted
      if (isMountedRef()) {
        setLoading(false);
        console.error('Error:', error);
      }
    }
  };

  return (
    <div>
      <button onClick={fetchData}>Fetch Data</button>
      {loading && <p>Loading...</p>}
      {data && <p>Data: {data}</p>}
    </div>
  );
}

export default AsyncDataComponent;

