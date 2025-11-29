// example usage of useDataList in data table
// with filters by period and year, infinite scroll

import { useState } from 'react';

// utility for working with dates
const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const subtractDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() - days);
  return result;
};

const subtractMonths = (date: Date, months: number): Date => {
  const result = new Date(date);
  result.setMonth(result.getMonth() - months);
  return result;
};

const subtractYears = (date: Date, years: number): Date => {
  const result = new Date(date);
  result.setFullYear(result.getFullYear() - years);
  return result;
};

// example hook - in real project this would be imported
function useDataList(params: any) {
  return {
    data: [],
    isLoading: false,
    hasNextPage: false,
    lastElementRef: () => {},
    isFetchingNextPage: false,
  };
}

export function DataTable() {
  const [createdAtGte, setCreatedAtGte] = useState<string | null>(null);
  const [createdAtLte, setCreatedAtLte] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);

  // query parameters - when changed, cache is automatically reset
  const queryParams = {
    limit: 20,
    createdAtGte: selectedYear ? `${selectedYear}-01-01` : createdAtGte,
    createdAtLte: selectedYear ? `${selectedYear}-12-31` : createdAtLte,
  };

  const {
    data: items,
    isLoading: isDataLoading,
    hasNextPage,
    lastElementRef,
    isFetchingNextPage,
  } = useDataList(queryParams);

  const handlePeriodChange = (period: string) => {
    setSelectedYear(null);
    
    const now = new Date();
    let startDate: string | null = null;
    let endDate: string | null = formatDate(now);

    switch (period) {
      case 'week':
        startDate = formatDate(subtractDays(now, 7));
        break;
      case 'month':
        startDate = formatDate(subtractMonths(now, 1));
        break;
      case 'year':
        startDate = formatDate(subtractYears(now, 1));
        break;
      default:
        startDate = null;
        endDate = null;
    }

    setCreatedAtGte(startDate);
    setCreatedAtLte(endDate);
  };

  if (isDataLoading && !items?.length) {
    return <div>Loading...</div>;
  }

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ marginBottom: '20px', display: 'flex', gap: '8px' }}>
        <button
          onClick={() => handlePeriodChange('week')}
          style={{
            padding: '8px 16px',
            border: '1px solid #ccc',
            borderRadius: '4px',
            cursor: 'pointer',
            backgroundColor: '#fff',
          }}
        >
          Week
        </button>
        <button
          onClick={() => handlePeriodChange('month')}
          style={{
            padding: '8px 16px',
            border: '1px solid #ccc',
            borderRadius: '4px',
            cursor: 'pointer',
            backgroundColor: '#fff',
          }}
        >
          Month
        </button>
        <button
          onClick={() => handlePeriodChange('year')}
          style={{
            padding: '8px 16px',
            border: '1px solid #ccc',
            borderRadius: '4px',
            cursor: 'pointer',
            backgroundColor: '#fff',
          }}
        >
          Year
        </button>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid #e0e0e0' }}>
            <th style={{ padding: '12px', textAlign: 'left' }}>Amount</th>
            <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
          </tr>
        </thead>
        <tbody>
          {items?.map((item: any, idx: number) => {
            const isLast = idx === items.length - 1;
            return (
              <tr
                key={item.id}
                ref={isLast && hasNextPage ? lastElementRef : undefined}
                style={{ borderBottom: '1px solid #f0f0f0' }}
              >
                <td style={{ padding: '12px' }}>{item.amount}</td>
                <td style={{ padding: '12px' }}>{item.created_at}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {isFetchingNextPage && (
        <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
          Loading more...
        </div>
      )}
    </div>
  );
}
