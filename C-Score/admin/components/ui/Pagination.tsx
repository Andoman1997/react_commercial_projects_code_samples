import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import classNames from 'classnames';
import { useEffect, useState } from 'react';
import Loader from '@/components/common/Loader';
import { useLocale } from '@/config/LocaleContext';

interface PaginationProps {
  className?: string;
  currentPage: number;
  totalPages?: number;
  perPage?: number;
  onChange?: (page: number) => void;
  onPerPageChange?: (perPage: number) => void;
  isLoading?: boolean;
}

/**
 * Advanced pagination component with:
 * - Direct page number input with validation
 * - Bounds checking (min: 1, max: totalPages)
 * - Per-page selection with automatic page reset
 * - Keyboard navigation (Enter to submit)
 * - Loading state support
 * - Accessible ARIA labels
 */
export default function Pagination({
  className,
  currentPage,
  totalPages = 1,
  perPage,
  onChange,
  onPerPageChange,
  isLoading,
}: PaginationProps) {
  const { tTableColumn } = useLocale();
  const [inputValue, setInputValue] = useState<string>(currentPage.toString());
  const [userChangedPerPage, setUserChangedPerPage] = useState(false);

  // Sync input value with current page
  useEffect(() => {
    setInputValue(currentPage.toString());
  }, [currentPage]);

  // Reset to page 1 when per-page changes
  useEffect(() => {
    if (userChangedPerPage) {
      onChange?.(1);
      setUserChangedPerPage(false);
    }
  }, [perPage, onChange, userChangedPerPage]);

  /**
   * Handles input changes, allowing only numeric input.
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow empty string or digits only
    if (value === '' || /^\d+$/.test(value)) {
      setInputValue(value);
    }
  };

  /**
   * Validates and applies page number on blur.
   * Handles bounds checking and invalid input.
   */
  const handleInputBlur = () => {
    let newPage: number | undefined = parseInt(inputValue);

    // Reset to current page if invalid
    if (isNaN(newPage) || newPage < 1) {
      setInputValue(currentPage.toString());
      return;
    }

    // Clamp to maximum page
    if (newPage > totalPages) {
      newPage = totalPages;
      if (totalPages != null) {
        setInputValue(totalPages.toString());
      }
    }

    // Only trigger change if page actually changed
    if (newPage !== currentPage) {
      onChange?.(newPage);
    }
  };

  /**
   * Handles Enter key to submit page number.
   */
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
    }
  };

  return (
    <nav
      className={classNames(
        'flex flex-col sm:flex-row items-center justify-between px-2.5 py-1 text-sm text-primary-600 gap-y-4',
        className,
      )}
      aria-label="Pagination"
    >
      <div className="inline-flex items-center gap-x-4 mb-2 sm:mb-0">
        <button
          disabled={currentPage === 1}
          onClick={() => onChange?.(currentPage - 1)}
          className="p-1"
          title="Previous page"
          aria-label="Previous page"
        >
          <ChevronLeftIcon className="w-3 h-3" />
        </button>

        <div className="inline-flex items-center gap-x-2.5 -mb-0.5">
          <span>{tTableColumn('table_pagination_page')}</span>
          <input
            type="text"
            className="w-10 h-10 text-center ring-1 border-0 ring-primary-400/20 dark:ring-primary-400/15 bg-transparent rounded-md"
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            onKeyDown={handleKeyDown}
            aria-label="Page number"
          />
          <span>{tTableColumn('table_pagination_of')}</span>
          {isLoading ? (
            <Loader size="sm" />
          ) : (
            <span className="font-medium">{totalPages}</span>
          )}
        </div>

        <button
          disabled={currentPage === totalPages}
          onClick={() => onChange?.(currentPage + 1)}
          className="p-1"
          title="Next page"
          aria-label="Next page"
        >
          <ChevronRightIcon className="w-3 h-3" />
        </button>
      </div>

      {perPage && onPerPageChange && (
        <div className="flex items-center gap-x-2.5 flex-1 justify-between sm:justify-end">
          <span>{tTableColumn('table_pagination_rowsOnPage')}</span>
          <select
            title="Rows per page"
            className={classNames(
              'pr-8 h-10 ring-1 border-0 ring-primary-400/20 dark:ring-primary-400/15 bg-transparent rounded-md dark:bg-primary-500',
              'text-black dark:text-white',
            )}
            value={perPage}
            onChange={(e) => {
              onPerPageChange(parseInt(e.target.value));
              setUserChangedPerPage(true);
            }}
            aria-label="Rows per page"
          >
            <option value="8">8</option>
            <option value="16">16</option>
            <option value="32">32</option>
          </select>
        </div>
      )}
    </nav>
  );
}

