import React, { Suspense } from 'react';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import {
  ChevronDownIcon,
  PlusIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import classNames from 'classnames';
import PrimaryButton from '../buttons/PrimaryButton';
import IconButton from '../buttons/IconButton';
import { FilterProps } from './types';

interface FilterGroupProps {
  filters: FilterProps[];
  appliedFilters: (string | number)[];
  setAppliedFilters: React.Dispatch<React.SetStateAction<(string | number)[]>>;
  resetFilterValue: (filterName: string) => void;
}

interface FilterWrapperProps {
  name: string;
  label: string;
  value: string;
  open?: boolean;
  setOpen?: (value: boolean) => void;
  children: React.ReactNode;
}

interface FilterLabelProps {
  name: string;
  open: boolean;
  children: React.ReactNode;
  onClick: (event: React.MouseEvent) => void;
}

/**
 * Base Filter component using compound component pattern.
 * 
 * This pattern allows flexible composition:
 * - Filter - Main wrapper component
 * - Filter.Item - Individual filter item with cancel button
 * - Filter.Group - Container for multiple filters with add/remove functionality
 * - Filter.Label - Reusable label component
 * 
 * Benefits:
 * - Clean API with intuitive component composition
 * - Shared state management through context
 * - Reusable sub-components
 */
export function Filter({
  name,
  label,
  value,
  open,
  setOpen,
  children,
}: FilterWrapperProps) {
  return (
    <div className="flex justify-start items-center gap-x-2.5 text-sm">
      <span className="text-primary-600">{label}:</span>
      {children}
    </div>
  );
}

/**
 * Filter.Item - Renders an applied filter with cancel button.
 * Uses React.cloneElement to inject cancel button into filter component.
 */
Filter.Item = function (
  filter: FilterProps,
  cancelFilter: (filter: FilterProps) => void,
) {
  const { component, label, ...props } = filter;

  return React.cloneElement(component, {
    ...props,
    key: filter.name,
    append: (
      <IconButton
        icon={XMarkIcon}
        onClick={() => cancelFilter(filter)}
        className="z-10 border-l border-primary-600 text-primary-600 rounded-none pl-2.5"
      />
    ),
  } as React.HTMLAttributes<HTMLElement>);
};

/**
 * Filter.Group - Manages multiple filters with add/remove functionality.
 * 
 * Features:
 * - Tracks applied vs available filters
 * - Dropdown menu for adding new filters
 * - Automatic filter state management
 * - Suspense boundary for code splitting
 */
Filter.Group = function ({
  filters,
  appliedFilters,
  setAppliedFilters,
  resetFilterValue,
}: FilterGroupProps) {
  const [availableFilters, setAvailableFilters] = React.useState<FilterProps[]>(
    [],
  );

  // Calculate available filters (not yet applied)
  React.useEffect(() => {
    setAvailableFilters(
      filters.filter((f) => !appliedFilters?.includes(f.name)),
    );
  }, [filters, appliedFilters]);

  const applyFilter = (filter: FilterProps) => {
    setAppliedFilters((a) => [...a, filter.name]);
  };

  const cancelFilter = (filter: FilterProps) => {
    filter.onCancel?.();
    setAppliedFilters((a) => a.filter((f) => f !== filter.name));
    resetFilterValue(filter.name);
  };

  return (
    <Suspense>
      <div className="flex flex-wrap gap-4 z-0">
        {/* Render applied filters */}
        {filters
          .filter((f) => appliedFilters?.includes(f.name))
          .map((filter) => Filter.Item(filter, cancelFilter))}

        {/* Add filter dropdown */}
        {availableFilters.length > 0 && (
          <Menu>
            <MenuButton as="div">
              <PrimaryButton centerIcon={PlusIcon} />
            </MenuButton>
            <MenuItems
              anchor="bottom start"
              className="absolute right-0 z-10 mt-2 w-56 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 transition focus:outline-none data-[closed]:scale-95 data-[closed]:transform data-[closed]:opacity-0 data-[enter]:duration-100 data-[leave]:duration-75 data-[enter]:ease-out data-[leave]:ease-in"
            >
              {availableFilters.map((filter: FilterProps) => (
                <MenuItem key={filter.name}>
                  <div
                    className={classNames(
                      'block p-4 text-sm text-primary-600 dark:text-white dark:bg-primary-500 dark:hover:bg-accent-900 cursor-pointer hover:bg-primary-100 hover:cursor-pointer transition',
                    )}
                    onClick={() => applyFilter(filter)}
                  >
                    {filter.label}
                  </div>
                </MenuItem>
              ))}
            </MenuItems>
          </Menu>
        )}
      </div>
    </Suspense>
  );
};

/**
 * Filter.Label - Reusable label component with chevron indicator.
 */
Filter.Label = function ({ name, open, children, onClick }: FilterLabelProps) {
  return (
    <label
      htmlFor={name}
      className="flex justify-start items-center gap-2 text-black dark:text-white cursor-pointer"
      onClick={onClick}
    >
      <div>{children}</div>
      <ChevronDownIcon
        className={`w-3 h-3 transition-transform ${open ? 'transform rotate-180' : ''}`}
      />
    </label>
  );
};

export default Filter;

