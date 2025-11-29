import React, { useState } from 'react';
import Select, { Option } from './Select';

/**
 * Example usage of Select component
 */
const SelectExample: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<Option | null>(null);
  const [selectedItem, setSelectedItem] = useState<Option | null>(null);

  const categories = [
    { id: 1, name: 'Electronics', transliterations: ['Электроника', 'Elektronika'] },
    { id: 2, name: 'Clothing', transliterations: ['Одежда', 'Odezhda'] },
  ];

  const items = [
    { id: 1, name: 'Laptop' },
    { id: 2, name: 'Phone' },
  ];

  return (
    <div>
      <Select
        comp="category"
        placeholder="Select category"
        value={selectedCategory}
        options={categories}
        onChange={setSelectedCategory}
      />
      <Select
        placeholder="Select item"
        value={selectedItem}
        options={items}
        onChange={setSelectedItem}
      />
    </div>
  );
};

export default SelectExample;

