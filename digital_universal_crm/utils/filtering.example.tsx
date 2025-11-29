import React, { useState } from 'react';
import { applyFilters, applyPagination } from './filtering';

/**
 * Example: Using advanced filtering utilities
 * 
 * Demonstrates:
 * - Multi-property search
 * - Nested object filtering
 * - Combined search and filter
 * - Pagination
 */
interface Car {
  id: string;
  car_model_full: string;
  car_license_plate: string;
  car_status: string;
  car: {
    licensePlate: string;
    model: string;
  };
}

function FilteredTable({ cars }: { cars: Car[] }) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({ status: null });
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(10);

  const searchProperties = [
    'car_model_full',
    'car_license_plate',
    'car.licensePlate',  // nested property
    'car.model'
  ];

  const filtered = applyFilters(cars, query, filters, searchProperties);
  const paginated = applyPagination(filtered, page, limit);

  return (
    <div>
      <input
        type="text"
        placeholder="Search..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      
      <select
        value={filters.status || ''}
        onChange={(e) => setFilters({ ...filters, status: e.target.value || null })}
      >
        <option value="">All Statuses</option>
        <option value="Available">Available</option>
        <option value="InRent">In Rent</option>
      </select>

      <div>
        Showing {paginated.length} of {filtered.length} results
      </div>

      {paginated.map((car) => (
        <div key={car.id}>
          {car.car_model_full} - {car.car_license_plate}
        </div>
      ))}
    </div>
  );
}

export default FilteredTable;

