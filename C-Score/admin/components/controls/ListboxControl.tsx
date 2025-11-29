import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckIcon, ChevronUpDownIcon } from '@heroicons/react/24/outline';
import classNames from 'classnames';
import { Control, useController } from 'react-hook-form';
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
  ListboxProps,
} from '@headlessui/react';

export interface Option {
  value: string;
  label: string | React.ReactNode;
}

export interface ListboxControlProps extends ListboxProps, ControlProps {
  name: string;
  options: Option[];
  placeholder?: string;
  control: Control<any, any>;
  className?: string;
  leadingIcon?: React.ComponentType;
  style?: React.CSSProperties;
  themeModeOff?: boolean;
  searchPlaceholder?: string;
  setSearch?: (value: string) => void;
  search?: string;
  hasSearch?: boolean;
}

interface ControlProps {
  label?: string;
  append?: React.ReactNode;
  disabled?: boolean;
  multiple?: boolean;
}

/**
 * Advanced multi-select listbox component with search functionality.
 * 
 * Features:
 * - Real-time search filtering
 * - Multiple selection support
 * - Dynamic width matching
 * - Scroll-to-top on search
 * - Custom option rendering
 * - React Hook Form integration
 * 
 * This component handles complex form scenarios where users need to
 * select from large lists of options with search capabilities.
 */
const ListboxControl = (props: ListboxControlProps) => {
  const {
    name,
    label,
    placeholder,
    leadingIcon,
    className,
    style,
    options = [],
    append,
    disabled,
    multiple,
    themeModeOff,
    searchPlaceholder,
    setSearch,
    search,
    hasSearch = false,
  } = props;

  const {
    field: { value = [], onChange },
  } = useController(props);

  const [filteredOptions, setFilteredOptions] = useState<Option[]>(options);
  const [buttonRef, setButtonRef] = useState<HTMLButtonElement | null>(null);
  const [optionsWidth, setOptionsWidth] = useState<number>(0);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const listContainerRef = useRef<HTMLDivElement | null>(null);

  // Match dropdown width to button width
  useEffect(() => {
    if (buttonRef) {
      setOptionsWidth(buttonRef.offsetWidth);
    }
  }, [buttonRef]);

  // Filter options based on search input
  useEffect(() => {
    if (search !== undefined) {
      const lowerCaseSearch = search.toLowerCase();
      const filtered = options.filter((option) =>
        (option.label?.toString().toLowerCase() || '').includes(
          lowerCaseSearch,
        ),
      );
      setFilteredOptions(filtered);

      // Scroll to top when search changes
      if (listContainerRef.current) {
        listContainerRef.current.scrollTop = 0;
      }
    } else {
      setFilteredOptions(options);
    }
  }, [search, options]);

  // Memoize selected options to prevent unnecessary re-renders
  const selectedOptions = useMemo(() => {
    const valueArray = (Array.isArray(value) ? value : [value]).filter(Boolean);
    return valueArray
      .map(
        (val: string) =>
          options.find((option) => option.value === val) || {
            value: val,
            label: val,
          },
      )
      .filter(Boolean) as Option[];
  }, [value, options]);

  const handleSearchChange = (newValue: string) => {
    if (setSearch) {
      setSearch(newValue);

      // Maintain focus on search input
      if (searchInputRef.current) {
        setTimeout(() => {
          if (searchInputRef.current) {
            searchInputRef.current.focus();
          }
        }, 0);
      }
    }
  };

  return (
    <Listbox
      value={selectedOptions?.map((option) => option.value)}
      onChange={onChange}
      multiple={multiple}
      disabled={disabled}
    >
      {({ open }) => (
        <div className="relative">
          {label && (
            <label className="block text-sm font-medium mb-1">{label}</label>
          )}
          <div className="relative rounded-md shadow-sm">
            {leadingIcon && (
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <leadingIcon className="h-5 w-5" />
              </div>
            )}

            <ListboxButton
              style={style}
              ref={setButtonRef}
              className={classNames(
                'block w-full rounded-md border-0 ring-1 placeholder:text-gray-400 sm:text-sm sm:leading-6',
                className,
                'ring-gray-300 focus:ring-blue-500',
                !themeModeOff && 'bg-white text-gray-900',
                !themeModeOff && 'dark:bg-gray-800 text-gray-100',
                !!append ? 'pr-20' : 'pr-10',
                leadingIcon ? 'pl-12' : 'pl-3.5',
                'py-3',
              )}
            >
              <span
                className={classNames(
                  'flex flex-wrap items-center gap-4',
                  selectedOptions?.length > 0
                    ? 'text-gray-900 dark:text-gray-100'
                    : 'text-gray-400',
                )}
              >
                {selectedOptions?.length > 0
                  ? selectedOptions.map((option) => (
                      <span key={option.value}>{option.label}</span>
                    ))
                  : placeholder}
              </span>
              <span
                className={classNames(
                  'pointer-events-none absolute inset-y-0 right-0 flex items-center',
                  !!append ? 'pr-12' : 'pr-2',
                )}
              >
                <ChevronUpDownIcon
                  aria-hidden="true"
                  className="h-5 w-5 text-gray-400"
                />
              </span>
            </ListboxButton>

            {open && (
              <ListboxOptions
                style={{ minWidth: `${optionsWidth}px` }}
                className={classNames(
                  'absolute z-20 mt-1 max-h-60 overflow-auto rounded-md w-fit',
                  !themeModeOff && 'bg-white text-gray-900',
                  'dark:bg-gray-800 dark:text-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm',
                )}
              >
                {hasSearch && (
                  <div className="sticky top-0 p-2 z-10 bg-white dark:bg-gray-800" style={style}>
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={search ?? ''}
                      onChange={(e) => handleSearchChange(e.target.value)}
                      placeholder={searchPlaceholder}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )}

                <div
                  ref={listContainerRef}
                  className="max-h-48 overflow-y-auto"
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                >
                  {filteredOptions.length > 0 ? (
                    filteredOptions.map((option) => (
                      <ListboxOption
                        key={option.value}
                        value={option.value}
                        className={classNames(
                          'group relative cursor-default select-none py-2 pl-3 pr-9',
                          'text-gray-900 dark:text-white',
                          'data-[focus]:bg-blue-100 data-[focus]:text-blue-900',
                        )}
                        style={style}
                      >
                        <span className="block truncate font-normal group-data-[selected]:font-semibold">
                          {option.label}
                        </span>

                        <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-blue-600 group-data-[focus]:text-blue-900 [.group:not([data-selected])_&]:hidden">
                          <CheckIcon aria-hidden="true" className="h-5 w-5" />
                        </span>
                      </ListboxOption>
                    ))
                  ) : (
                    <div className="text-center py-2 text-gray-500">
                      No results found
                    </div>
                  )}
                </div>
              </ListboxOptions>
            )}

            {append && (
              <div className="z-10 absolute inset-y-0 right-0 flex items-center pr-3">
                {append}
              </div>
            )}
          </div>
        </div>
      )}
    </Listbox>
  );
};

export default ListboxControl;

