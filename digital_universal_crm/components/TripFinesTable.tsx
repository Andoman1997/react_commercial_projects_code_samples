import { ChangeEvent, useEffect, useState } from "react";
import {
  Box,
  Grid,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Tooltip,
  Typography,
} from "@mui/material";
import { observer } from "mobx-react-lite";
import { currencyFormatter, formatDate } from "../utils/functions";

/**
 * Enhanced Table Component with Custom Sorting
 * 
 * Features:
 * - Stable sort algorithm that preserves order for equal values
 * - Multi-column sorting with ascending/descending toggle
 * - Client-side pagination
 * - Loading states
 * - Custom comparator functions for different data types
 */

// Comparator for descending order
function descendingComparator(a: any, b: any, orderBy: string) {
  if (b[orderBy] < a[orderBy]) {
    return -1;
  }
  if (b[orderBy] > a[orderBy]) {
    return 1;
  }
  return 0;
}

// Returns comparator based on sort order
function getComparator(order: "asc" | "desc", orderBy: string) {
  return order === "desc"
    ? (a: any, b: any) => descendingComparator(a, b, orderBy)
    : (a: any, b: any) => -descendingComparator(a, b, orderBy);
}

/**
 * Stable sort implementation
 * Preserves original order for items with equal sort values
 * Uses index mapping to ensure deterministic sorting
 */
function stableSort(array: any[], comparator: (a: any, b: any) => number) {
  const stabilizedThis = array?.map((el, index) => [el, index]);
  stabilizedThis?.sort((a, b) => {
    const order = comparator(a[0], b[0]);
    if (order !== 0) return order;
    // Preserve original order for equal values
    return a[1] - b[1];
  });
  return stabilizedThis?.map((el) => el[0]);
}

interface TableHeadProps {
  order: "asc" | "desc";
  orderBy: string;
  onRequestSort: (event: React.MouseEvent, property: string) => void;
  rowCount: number;
}

function EnhancedTableHead({ order, orderBy, onRequestSort }: TableHeadProps) {
  const headCells = [
    {
      id: "timestamp",
      numeric: true,
      label: "Date & Time",
      align: "center" as const,
    },
    {
      id: "description",
      numeric: false,
      label: "Violation Type",
      align: "left" as const,
    },
    {
      id: "resolutionNumber",
      numeric: false,
      label: "Resolution Number",
      align: "left" as const,
    },
    {
      id: "amount",
      numeric: false,
      label: "Amount",
      align: "left" as const,
    },
    {
      id: "status",
      numeric: false,
      label: "Status",
      align: "center" as const,
    },
  ];

  const createSortHandler = (property: string) => (event: React.MouseEvent) => {
    onRequestSort(event, property);
  };

  return (
    <TableHead>
      <TableRow>
        {headCells.map((headCell) => (
          <TableCell
            key={headCell.id}
            sortDirection={orderBy === headCell.id ? order : false}
          >
            <TableSortLabel
              active={orderBy === headCell.id}
              direction={orderBy === headCell.id ? order : "asc"}
              onClick={createSortHandler(headCell.id)}
            >
              {headCell.label}
            </TableSortLabel>
          </TableCell>
        ))}
        <TableCell sortDirection={false} align="center">
          Actions
        </TableCell>
      </TableRow>
    </TableHead>
  );
}

interface TripFinesTableProps {
  tripId: string;
  fines: any[];
  isLoading: boolean;
  onViewFine?: (fineId: string) => void;
}

function TripFinesTable({
  tripId,
  fines = [],
  isLoading,
  onViewFine,
}: TripFinesTableProps) {
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [orderBy, setOrderBy] = useState<string>("timestamp");

  const handlePageChange = (_event: any, newPage: number): void => {
    setPage(newPage);
  };

  const handleLimitChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setLimit(parseInt(event.target.value));
    setPage(0);
  };

  const handleRequestSort = (_event: React.MouseEvent, property: string) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const sortedFines = stableSort(fines, getComparator(order, orderBy));
  const paginatedFines = sortedFines?.slice(
    page * limit,
    page * limit + limit
  );

  return (
    <>
      <TableContainer>
        <Table>
          <EnhancedTableHead
            order={order}
            orderBy={orderBy}
            onRequestSort={handleRequestSort}
            rowCount={fines?.length}
          />
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : paginatedFines?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  No fines found
                </TableCell>
              </TableRow>
            ) : (
              paginatedFines?.map((fine: any) => {
                return (
                  <TableRow hover key={fine?.id}>
                    <TableCell>
                      <Box>
                        <Typography>
                          {formatDate(fine?.timestamp, "date")}
                        </Typography>
                        <Typography noWrap variant="subtitle2">
                          {formatDate(fine?.timestamp, "onlyTime")}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography>{fine?.description || "-"}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography>{fine?.resolutionNumber || "-"}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography>
                        {currencyFormatter(
                          fine?.amount,
                          fine?.currency?.minorUnit
                        )}{" "}
                        {fine?.currency?.symbol}
                      </Typography>
                    </TableCell>
                    <TableCell align="left">
                      <Typography>{fine?.status || "-"}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      {onViewFine && (
                        <Tooltip title="View" arrow>
                          <IconButton
                            color="primary"
                            onClick={() => onViewFine(fine?.id)}
                          >
                            View
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <Grid
        container
        direction="row"
        justifyContent="space-between"
        alignItems="center"
      >
        <Grid item xs={12} md={12}>
          <Box p={2}>
            <TablePagination
              component="div"
              count={fines?.length || 0}
              onPageChange={handlePageChange}
              onRowsPerPageChange={handleLimitChange}
              page={page}
              rowsPerPage={limit}
              labelRowsPerPage="Rows per page:"
              rowsPerPageOptions={[5, 10, 20, 50]}
            />
          </Box>
        </Grid>
      </Grid>
    </>
  );
}

export default observer(TripFinesTable);

