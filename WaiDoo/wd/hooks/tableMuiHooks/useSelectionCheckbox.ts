import { useEffect, useState } from 'react';

interface Data {
  id?: number | string;
  [key: string]: any;
}

interface UseSelectionProps {
  initialSelected?: (number | string)[];
  rows: Data[];
  handleCheckboxChange?: (selectedItems: Data[]) => void;
}

/**
 * Custom hook for managing table row selection with checkbox functionality.
 * Handles individual selection, select all, and efficient array manipulation
 * for maintaining selection state.
 */
export function useSelection({ initialSelected = [], rows, handleCheckboxChange }: UseSelectionProps) {
  const [selected, setSelected] = useState<(string | number)[]>(initialSelected);

  const handleSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelected = rows.map(n => n.id);
      setSelected(newSelected as (number | string)[]);
      return;
    }
    setSelected([]);
  };

  /**
   * Handles individual row selection with optimized array operations.
   * Uses different strategies based on selection position for performance.
   */
  const handleClick = (event: React.MouseEvent<unknown>, id: number | string) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected: (number | string)[] = [];

    if (selectedIndex === -1) {
      // Add to selection
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      // Remove first item
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      // Remove last item
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      // Remove middle item - split and rejoin
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1),
      );
    }
    setSelected(newSelected);
  };

  const isSelected = (id: number | string) => selected.indexOf(id) !== -1;

  useEffect(() => {
    if (handleCheckboxChange) {
      const selectedItems = selected
        ?.map(id => rows.find(row => row.id === id))
        .filter((item): item is Data => item !== undefined) as Data[];
      handleCheckboxChange(selectedItems);
    }
  }, [selected, rows, handleCheckboxChange]);

  return { selected, handleSelectAllClick, handleClick, isSelected };
}

