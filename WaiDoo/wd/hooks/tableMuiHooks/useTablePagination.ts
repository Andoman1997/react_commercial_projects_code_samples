import { useState } from 'react';

/**
 * Custom hook for managing table pagination state.
 * Handles page navigation, rows per page changes, and dense mode.
 */
export function useTablePagination(initialRowsPerPage: number, initialPage: number, initialDense: boolean) {
  const [page, setPage] = useState(initialPage);
  const [rowsPerPage, setRowsPerPage] = useState(initialRowsPerPage);
  const [dense, setDense] = useState(initialDense);

  const handleChangePage = (newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleChangeDense = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDense(event.target.checked);
  };

  return {
    page,
    rowsPerPage,
    dense,
    handleChangePage,
    handleChangeRowsPerPage,
    handleChangeDense,
  };
}

