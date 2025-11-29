/**
 * TableExample - Advanced Data Table
 * 
 * Demonstrates a fully-featured data table with:
 * - Multi-column sorting
 * - Real-time filtering
 * - Row selection
 * - Pagination
 */

import { TableExample } from './TableExample';

const sampleData = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'Active' },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'User', status: 'Inactive' },
];

const headCells = [
  { id: 'name', label: 'Name' },
  { id: 'email', label: 'Email' },
  { id: 'role', label: 'Role' },
  { id: 'status', label: 'Status' },
] as const;

function DataTablePage() {
  const handleRowClick = (rowId: number) => {
    console.log('Row clicked:', rowId);
  };

  const handleSelectionChange = (selectedItems: any[]) => {
    console.log('Selected items:', selectedItems);
  };

  return (
    <div style={{ padding: '24px' }}>
      <h1>User Management</h1>
      <TableExample
        rows={sampleData}
        initialFilters={{ name: '', email: '', role: '', status: '' }}
        headCells={headCells}
        onRowClick={handleRowClick}
        handleCheckboxChange={handleSelectionChange}
      />
    </div>
  );
}

export default DataTablePage;

