# Usage Examples

This document provides practical examples of how to use the code samples in your own projects.

## ChartLine

```tsx
import React, { useState } from 'react';
import ChartLine from './admin/components/charts/ChartLine';

function Dashboard() {
  const [period, setPeriod] = useState({
    startDate: '2024-01-01',
    endDate: '2024-01-31',
  });

  const datasets = [
    {
      label: 'Revenue',
      data: [
        { x: '2024-01-01', y: 1000 },
        { x: '2024-01-05', y: 1200 },
        { x: '2024-01-10', y: 1500 },
        { x: '2024-01-15', y: 1800 },
        { x: '2024-01-20', y: 2000 },
        { x: '2024-01-25', y: 2200 },
        { x: '2024-01-31', y: 2500 },
      ],
      color: '#3B82F6',
    },
    {
      label: 'Expenses',
      data: [
        { x: '2024-01-01', y: 800 },
        { x: '2024-01-05', y: 900 },
        { x: '2024-01-10', y: 1000 },
        { x: '2024-01-15', y: 1100 },
        { x: '2024-01-20', y: 1200 },
        { x: '2024-01-25', y: 1300 },
        { x: '2024-01-31', y: 1400 },
      ],
      color: '#EF4444',
    },
  ];

  return (
    <div>
      <ChartLine
        datasets={datasets}
        period={period}
        timeLine={true}
        showMinMax={true}
        showYTicks={true}
        height={400}
      />
    </div>
  );
}
```

## useFetch

```tsx
import React from 'react';
import { useCustomQuery, useCustomMutation } from './admin/hooks/useFetch';

interface Item {
  id: string;
  name: string;
  status: string;
}

function ItemsList() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ status: 'active' });

  // Query with filters and pagination
  const { data, isLoading, error, refetch } = useCustomQuery<{
    data: Item[];
    pagination: { pages: number; page: number };
  }>(
    'items',
    {
      page,
      limit: 10,
      ...filters,
    },
    {
      enabled: !!filters.status, // Conditional fetching
    }
  );

  // Mutation for creating items
  const createMutation = useCustomMutation<Item, Error, { name: string; status: string }>(
    'items',
    'POST',
    {
      onSuccess: () => {
        refetch(); // Refresh list after creation
      },
    }
  );

  const handleCreate = () => {
    createMutation.mutate({
      name: 'New Item',
      status: 'active',
    });
  };

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      <button onClick={handleCreate}>Create Item</button>
      {data?.data.map((item) => (
        <div key={item.id}>{item.name}</div>
      ))}
    </div>
  );
}
```

## ListboxControl

```tsx
import React from 'react';
import { useForm } from 'react-hook-form';
import ListboxControl from './admin/components/controls/ListboxControl';

interface FormData {
  countries: string[];
  categories: string[];
}

function FilterForm() {
  const { control, watch } = useForm<FormData>({
    defaultValues: {
      countries: [],
      categories: [],
    },
  });

  const countryOptions = [
    { value: 'US', label: 'United States' },
    { value: 'CA', label: 'Canada' },
    { value: 'UK', label: 'United Kingdom' },
    // ... more options
  ];

  const categoryOptions = [
    { value: 'tech', label: 'Technology' },
    { value: 'finance', label: 'Finance' },
    { value: 'health', label: 'Healthcare' },
    // ... more options
  ];

  const selectedCountries = watch('countries');

  return (
    <form>
      <ListboxControl
        name="countries"
        label="Select Countries"
        control={control}
        options={countryOptions}
        multiple={true}
        hasSearch={true}
        searchPlaceholder="Search countries..."
        placeholder="Choose countries"
      />

      <ListboxControl
        name="categories"
        label="Select Categories"
        control={control}
        options={categoryOptions}
        multiple={true}
        hasSearch={true}
        searchPlaceholder="Search categories..."
        placeholder="Choose categories"
      />

      {selectedCountries.length > 0 && (
        <div>Selected: {selectedCountries.join(', ')}</div>
      )}
    </form>
  );
}
```

## PeriodFilter

```tsx
import React, { useState, useEffect } from 'react';
import PeriodFilter from './admin/components/filters/PeriodFilter';
import { useCustomQuery } from './admin/hooks/useFetch';

function AnalyticsDashboard() {
  const [datePeriod, setDatePeriod] = useState({
    startDate: '',
    endDate: '',
  });

  // Fetch data based on date period
  const { data, isLoading } = useCustomQuery(
    'analytics',
    {
      start_date: datePeriod.startDate,
      end_date: datePeriod.endDate,
    },
    {
      enabled: !!datePeriod.startDate && !!datePeriod.endDate,
    }
  );

  return (
    <div>
      <PeriodFilter
        setValue={setDatePeriod}
        value={datePeriod}
        filterName="analytics-dashboard"
      />

      {isLoading ? (
        <div>Loading analytics...</div>
      ) : (
        <div>
          {/* Display analytics data */}
          <div>Total: {data?.total}</div>
        </div>
      )}
    </div>
  );
}
```

## useResetPageOnFilterChange

```tsx
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useResetPageOnFilterChange } from './admin/hooks/useResetPageOnFilterChange';
import { useCustomQuery } from './admin/hooks/useFetch';

interface Filters {
  country?: string[];
  status?: string;
  score?: number;
}

function DataTable() {
  const [currentPage, setCurrentPage] = useState(1);
  const [queryParams, setQueryParams] = useState({});

  const { watch } = useForm<Filters>();
  const watchFilterQueryParams = watch();

  // Automatically reset to page 1 when filters change
  useResetPageOnFilterChange({
    watchFilterQueryParams,
    filterKeys: ['country', 'status', 'score'],
    setCurrentPage,
    setQueryParams,
  });

  // Fetch data with current filters and page
  const { data } = useCustomQuery('items', {
    ...watchFilterQueryParams,
    page: currentPage,
    limit: 10,
  });

  return (
    <div>
      {/* Filters */}
      <div>
        {/* Filter components here */}
      </div>

      {/* Table */}
      <div>
        {data?.data.map((item) => (
          <div key={item.id}>{item.name}</div>
        ))}
      </div>

      {/* Pagination */}
      <div>
        <button
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={currentPage === 1}
        >
          Previous
        </button>
        <span>Page {currentPage}</span>
        <button
          onClick={() => setCurrentPage((p) => p + 1)}
          disabled={currentPage >= (data?.pagination.pages || 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
```

## ItemDetails

```tsx
import React from 'react';
import ItemDetails from './admin/views/AffiliateDetails';
import { useRouter } from 'next/router';

function ItemPage() {
  const router = useRouter();
  const { id } = router.query;

  if (!id || typeof id !== 'string') {
    return <div>Loading...</div>;
  }

  return <ItemDetails id={id} />;
}
```

## helpers.ts

```tsx
import {
  parseSearchParams,
  isDateValid,
  isEmailValid,
  formatNumber,
  getCookie,
  setCookie,
  parseJwt,
} from './admin/lib/helpers';

// Parse complex URL parameters
const params = parseSearchParams('country[0]=US&country[1]=CA&status=active');
// Returns: { country: ['US', 'CA'], status: 'active' }

// Validate dates
const isValid = isDateValid('2024-01-15'); // true
const invalid = isDateValid('invalid'); // false

// Validate emails
const emailValid = isEmailValid('user@example.com'); // true

// Format numbers
const formatted = formatNumber(1234567); // "1,234,567"

// Cookie management
setCookie('theme', 'dark', 30); // Set cookie with 30 day expiration
const theme = getCookie('theme'); // Get cookie value
deleteCookie('theme'); // Delete cookie

// Parse JWT token
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
const payload = parseJwt(token);
// Returns: { userId: '123', exp: 1234567890, ... }
```

## Pagination

```tsx
import Pagination from './admin/components/ui/Pagination';

function DataTable() {
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(16);

  return (
    <div>
      {/* Table content */}
      <Pagination
        currentPage={currentPage}
        totalPages={10}
        perPage={perPage}
        onChange={setCurrentPage}
        onPerPageChange={setPerPage}
        isLoading={false}
      />
    </div>
  );
}
```

## Scoring Utilities

```tsx
import { getSocialLevel, getUserRiskLevel } from './admin/lib/scoringUtils';

const userData = [
  {
    accounts: {
      external_response: {
        data: {
          account_details: {
            platform1: { registered: true },
            platform2: { registered: true },
            // ... more platforms
          },
        },
      },
    },
  },
];

const socialLevel = getSocialLevel(userData); // 'high' | 'medium' | 'low' | 'no_data'
const riskLevel = getUserRiskLevel(userData); // 'high' | 'medium' | 'low' | 'no_data'
```

## URL Builder

```tsx
import { createUrlWithFilters, navigateWithState } from './admin/lib/urlBuilder';

// Build URL with filters
const url = createUrlWithFilters(
  'item-123',
  {
    category: 'electronics',
    location: ['US', 'CA'],
    status: 'active',
  },
  ['score', 'rate'], // Excluded keys
  '/items'
);
// Returns: /items?item_id=item-123&category=electronics&location=US,CA&status=active

// Navigate with state preservation
navigateWithState(
  'item-123',
  { category: 'electronics', location: 'US' },
  { period_start: '2024-01-01', period_end: '2024-01-31' },
  router
);
```

## Password Validation

```tsx
import { validatePasswords, validatePasswordExtended } from './admin/lib/passwordValidation';
import { useForm } from 'react-hook-form';

function PasswordForm() {
  const { setError, clearErrors, watch } = useForm();
  const password = watch('password');
  const confirmPassword = watch('confirmPassword');

  const handleSubmit = () => {
    const hasErrors = validatePasswords({
      password,
      confirmPassword,
      setError,
      clearErrors,
      tLocale: (key) => key, // Translation function
    });

    if (!hasErrors) {
      // Submit form
    }
  };

  // Real-time validation
  const passwordError = validatePasswordExtended(password, (key) => key);
}
```

## Email Lookup Scoring

```tsx
import { processEmailLookup } from './landing/components/EmailLookupScoring';

async function lookupEmail(email: string) {
  const response = await fetch(`endpoint/email/${email}`);
  const data = await response.json();

  const processed = processEmailLookup(email, data);
  
  // processed contains:
  // - score, scoreStatus
  // - profiles, socialScore
  // - riskOffset, socialOffset
  // - numberOfIncidents, incidents
  // - domainDetails
}
```

## BaseFilter Compound Component

```tsx
import Filter from './admin/components/filters/BaseFilter';
import { useForm } from 'react-hook-form';

function FilterPanel() {
  const { control } = useForm();
  const [appliedFilters, setAppliedFilters] = useState([]);

  const filters = [
    {
      name: 'category',
      label: 'Category',
      component: <CategorySelect control={control} />,
    },
    {
      name: 'status',
      label: 'Status',
      component: <StatusSelect control={control} />,
    },
  ];

  return (
    <Filter.Group
      filters={filters}
      appliedFilters={appliedFilters}
      setAppliedFilters={setAppliedFilters}
      resetFilterValue={(name) => {
        // Reset filter logic
      }}
    />
  );
}
```

## Dashboard with Multiple Components

```tsx
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import ChartLine from './admin/components/charts/ChartLine';
import PeriodFilter from './admin/components/filters/PeriodFilter';
import ListboxControl from './admin/components/controls/ListboxControl';
import { useCustomQuery } from './admin/hooks/useFetch';
import { useResetPageOnFilterChange } from './admin/hooks/useResetPageOnFilterChange';

function ComprehensiveDashboard() {
  const [datePeriod, setDatePeriod] = useState({
    startDate: '',
    endDate: '',
  });
  const [currentPage, setCurrentPage] = useState(1);

  const { watch } = useForm();
  const watchFilterQueryParams = watch();

  // Reset page when filters change
  useResetPageOnFilterChange({
    watchFilterQueryParams,
    filterKeys: ['country', 'status'],
    setCurrentPage,
  });

  // Fetch chart data
  const { data: chartData } = useCustomQuery('analytics/chart', {
    start_date: datePeriod.startDate,
    end_date: datePeriod.endDate,
    ...watchFilterQueryParams,
  });

  // Fetch table data
  const { data: tableData } = useCustomQuery('analytics/table', {
    start_date: datePeriod.startDate,
    end_date: datePeriod.endDate,
    ...watchFilterQueryParams,
    page: currentPage,
    limit: 10,
  });

  return (
    <div>
      {/* Filters */}
      <div className="filters">
        <PeriodFilter
          setValue={setDatePeriod}
          value={datePeriod}
          filterName="dashboard"
        />
        <ListboxControl
          name="country"
          control={watch}
          options={countryOptions}
          multiple={true}
          hasSearch={true}
        />
      </div>

      {/* Chart */}
      <div className="chart">
        <ChartLine
          datasets={chartData?.datasets || []}
          period={datePeriod}
          timeLine={true}
        />
      </div>

      {/* Table */}
      <div className="table">
        {tableData?.data.map((item) => (
          <div key={item.id}>{item.name}</div>
        ))}
      </div>
    </div>
  );
}
```

