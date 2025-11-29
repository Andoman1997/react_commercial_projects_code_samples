import { useLayoutEffect, useMemo, useState } from 'react';
import { useSelection } from '../../hooks/tableMuiHooks/useSelectionCheckbox';
import { useTablePagination } from '../../hooks/tableMuiHooks/useTablePagination';
import { useFilterRows } from '../../hooks/tableMuiHooks/useFilterRows';
import { getComparator, stableSort } from '../../utils/functions';

interface Data {
  [key: string]: string | number | undefined;
  id: number | string;
}

type Order = 'asc' | 'desc';

interface HeadCell {
  id: keyof Data;
  label: string;
  isButton?: boolean;
}

interface TableExampleProps {
  rows: Data[];
  initialFilters: { [key: string]: string | undefined };
  headCells: readonly HeadCell[];
  onRowClick?: (rowData: number) => void;
  handleCheckboxChange?: (selectedItems: Data[]) => void;
}

/**
 * Advanced table component with:
 * - Multi-column sorting
 * - Real-time filtering
 * - Row selection with checkboxes
 * - Pagination
 * - Memoized performance optimizations
 */
export const TableExample = ({
  rows,
  initialFilters,
  headCells,
  onRowClick,
  handleCheckboxChange,
}: TableExampleProps) => {
  const [order, setOrder] = useState<Order>('asc');
  const [orderBy, setOrderBy] = useState<keyof Data>('id');

  const { page, rowsPerPage } = useTablePagination(10, 0, false);
  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - rows.length) : 0;

  const { filters, handleFilterChange, filteredRows } = useFilterRows(initialFilters, rows);
  const { selected, handleSelectAllClick, handleClick, isSelected } = useSelection({
    initialSelected: [],
    rows,
    handleCheckboxChange,
  });

  const handleRequestSort = (event: React.MouseEvent<unknown>, property: keyof Data) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  // Memoized sorted and paginated rows
  const visibleRows = useMemo(() => {
    return stableSort(
      filteredRows as readonly {
        [x: string]: string | number;
        [x: number]: string | number;
      }[],
      getComparator(order, orderBy),
    )?.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [order, orderBy, page, rowsPerPage, filteredRows]);

  return (
    <div style={{ width: '100%' }}>
      {/* Filters */}
      <div style={{ marginBottom: '24px', display: 'flex', gap: '12px' }}>
        {Object.keys(initialFilters).map(column => (
          <input
            key={column}
            type='text'
            placeholder={`Filter by ${column}`}
            value={filters[column] || ''}
            onChange={e => handleFilterChange(column, e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid #EAEAEF',
            }}
          />
        ))}
      </div>

      {/* Table */}
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ padding: '12px', textAlign: 'left' }}>
              <input
                type='checkbox'
                checked={rows.length > 0 && selected.length === rows.length}
                onChange={handleSelectAllClick}
                indeterminate={selected.length > 0 && selected.length < rows.length}
              />
            </th>
            {headCells.map(headCell => (
              <th
                key={headCell.id as string}
                style={{ padding: '12px', textAlign: 'left', cursor: 'pointer' }}
                onClick={e => handleRequestSort(e, headCell.id)}>
                {headCell.label}
                {orderBy === headCell.id && (
                  <span style={{ marginLeft: '8px' }}>{order === 'asc' ? '↑' : '↓'}</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visibleRows?.map((row, index) => {
            const isItemSelected = isSelected(row.id !== undefined ? row.id : -1);

            return (
              <tr
                key={row.id}
                style={{
                  backgroundColor: isItemSelected ? '#f5f5f5' : 'transparent',
                  cursor: onRowClick ? 'pointer' : 'default',
                }}
                onClick={() => onRowClick && onRowClick(row.id as number)}>
                <td style={{ padding: '12px' }}>
                  <input
                    type='checkbox'
                    checked={isItemSelected}
                    onChange={e => handleClick(e, row.id !== undefined ? row.id : -1)}
                  />
                </td>
                {headCells.map(headCell => (
                  <td key={headCell.id as string} style={{ padding: '12px' }}>
                    {row[headCell.id]?.toString() || '-'}
                  </td>
                ))}
              </tr>
            );
          })}
          {emptyRows > 0 && (
            <tr style={{ height: 48 * emptyRows }}>
              <td colSpan={headCells.length + 1} />
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

