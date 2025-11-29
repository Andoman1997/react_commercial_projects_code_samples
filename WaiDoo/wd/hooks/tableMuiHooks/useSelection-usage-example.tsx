/**
 * useSelection - Table Row Selection Management
 * 
 * Demonstrates efficient row selection management in tables
 */

import React from 'react';
import { useSelection } from './useSelectionCheckbox';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

function UserTable() {
  const users: User[] = [
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'User' },
  ];

  const { selected, handleSelectAllClick, handleClick, isSelected } = useSelection({
    initialSelected: [],
    rows: users,
    handleCheckboxChange: (selectedItems) => {
      console.log('Selected users:', selectedItems);
      // Perform bulk actions on selected items
    },
  });

  return (
    <table>
      <thead>
        <tr>
          <th>
            <input
              type='checkbox'
              checked={users.length > 0 && selected.length === users.length}
              onChange={handleSelectAllClick}
            />
          </th>
          <th>Name</th>
          <th>Email</th>
          <th>Role</th>
        </tr>
      </thead>
      <tbody>
        {users.map(user => (
          <tr key={user.id}>
            <td>
              <input
                type='checkbox'
                checked={isSelected(user.id)}
                onChange={e => handleClick(e, user.id)}
              />
            </td>
            <td>{user.name}</td>
            <td>{user.email}</td>
            <td>{user.role}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default UserTable;

