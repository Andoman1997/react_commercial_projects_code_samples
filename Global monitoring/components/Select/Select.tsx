import React, { useMemo, useRef, useState } from 'react';
import useOnClickOutside from '../../hooks/useOutsideClick';

export interface Option {
  id: number;
  name: string;
  value?: string;
  dimension?: string;
  transliterations?: string[];
}

export interface SelectProps {
  title?: string;
  value?: Option | null;
  placeholder?: string | boolean;
  options: Option[];
  onChange: (selection: Option) => void;
  comp?: string;
}

/**
 * Advanced select component with:
 * - Searchable dropdown with memoized filtering
 * - Support for transliteration search (for internationalization)
 * - Click-outside detection
 * - Optimized re-renders with useMemo
 */
const Select = ({ placeholder, value, options, onChange, comp }: SelectProps) => {
  const [showOptions, setShowOptions] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const [searchValue, setSearchValue] = useState('');

  const clickOutsideHandler = () => {
    setShowOptions(false);
  };

  const selectOption = (option: Option | any) => {
    if (option.id !== value?.id) onChange(option);
  };

  const isOptionSelected = (option: Option | any) => {
    return option.id === value?.id;
  };

  useOnClickOutside(ref, clickOutsideHandler);

  const isVendorCode = placeholder === 'by name' || placeholder === 'by code';

  // Memoized filter for standard name-based search
  const filteredOptions = useMemo(() => {
    return (
      options &&
      options?.filter(option => {
        return option.name.toLowerCase().includes(searchValue.toLowerCase());
      })
    );
  }, [options, searchValue]);

  // Memoized filter for transliteration search (used for category selection)
  // Supports searching in multiple language variants
  const filteredWithTransliteration = useMemo(() => {
    return (
      options &&
      options?.filter((option: any) => {
        const lowerCasedTransliterations = option?.transliterations?.map((item: any) =>
          item.toLowerCase(),
        );
        if (
          lowerCasedTransliterations &&
          lowerCasedTransliterations?.toString()?.includes(searchValue.toLowerCase())
        ) {
          return option;
        }
      })
    );
  }, [options, searchValue]);

  return (
    <div ref={ref}>
      <div
        onClick={() => {
          options ? setShowOptions(!showOptions) : setShowOptions(false);
          if (!showOptions) {
            setSearchValue('');
          }
        }}
      >
        <span>{value?.name ? value.name : placeholder}</span>
        {!isVendorCode && (showOptions ? '▲' : '▼')}
      </div>
      {showOptions && (
        <div>
          {!isVendorCode && (
            <input
              onChange={e => setSearchValue(e.target.value)}
              placeholder={`Search ${comp}`}
            />
          )}

          {/* Clear selection option */}
          {!isVendorCode && (
            <div
              onClick={() => {
                selectOption('');
                setShowOptions(false);
              }}
            >
              {isOptionSelected('') ? <span>-</span> : '-'}
            </div>
          )}

          {/* Render filtered results based on component type */}
          {comp === 'category'
            ? filteredWithTransliteration &&
              filteredWithTransliteration?.map(option => (
                <div
                  onClick={e => {
                    e.stopPropagation();
                    selectOption(option);
                    setShowOptions(false);
                  }}
                  key={option.id}
                >
                  {isOptionSelected(option) ? <span>{option.name}</span> : option.name}
                </div>
              ))
            : filteredOptions &&
              filteredOptions?.map(option => (
                <div
                  onClick={e => {
                    e.stopPropagation();
                    selectOption(option);
                    setShowOptions(false);
                  }}
                  key={option.id}
                >
                  {isOptionSelected(option) ? <span>{option.name}</span> : option.name}
                </div>
              ))}
          {!(filteredOptions?.length || filteredWithTransliteration?.length) && (
            <div>No results found</div>
          )}
        </div>
      )}
    </div>
  );
};

export default Select;

