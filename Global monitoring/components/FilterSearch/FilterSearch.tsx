import { useRouter } from 'next/router';
import React, { ChangeEvent, useEffect, useState } from 'react';
import Select, { Option } from '../Select/Select';
import {
  useGetCategoriesQuery,
  useGetSubcategoriesQuery,
  useGetVariantsQuery,
  useGetItemsQuery,
  useGetMoreItemsQuery,
} from '../../store/features/catalog/catalog.api';

// Mock filter list (not included in samples)
const FilterList = [
  { id: 1, name: 'By Code' },
  { id: 2, name: 'By Name' },
];

/**
 * Advanced search component with:
 * - Cascading dependent selects (category -> subcategory -> variant)
 * - Infinite scroll pagination
 * - Conditional query skipping based on state
 * - URL state synchronization
 * - Debounced search with skip flags
 */
const FilterSearch = () => {
  const router = useRouter();
  const { categoryId, category, subcategoryId, subcategory, variantId, variant, searchValue } =
    router.query;

  const [selectedCategory, setSelectedCategory] = useState<Option | null | any>({
    id: categoryId,
    name: category,
  });
  const [selectedSubcategory, setSelectedSubcategory] = useState<Option | null | any>({
    id: subcategoryId,
    name: subcategory,
  });
  const [selectedVariant, setSelectedVariant] = useState<Option | null | any>({
    id: variantId,
    name: variant,
  });
  const [selectedFilterType, setSelectedFilterType] = useState<any>({ id: 2 });
  const [searchField, setSearchField] = useState('');

  // Skip flag prevents unnecessary API calls during user input
  const [skipFlag, setSkipFlag] = useState<boolean>(true);
  const [skipItems, setSkipItems] = useState(20);

  // Initialize from URL params on mount
  useEffect(() => {
    if (router.isReady) {
      setSelectedCategory({
        id: categoryId,
        name: category,
      });
      setSelectedSubcategory({
        id: subcategoryId,
        name: subcategory,
      });
      setSelectedVariant({
        id: variantId,
        name: variant,
      });
      setSearchField(searchValue as string);
      setSkipFlag(false);
    }
  }, []);

  // Cascading queries: each depends on the previous selection
  const { data: { categories } = [] } = useGetCategoriesQuery(selectedCategory, {
    refetchOnMountOrArgChange: true,
  });

  const { data: { subcategories } = [] } = useGetSubcategoriesQuery(selectedCategory?.id, {
    skip: !selectedCategory?.id,
    refetchOnMountOrArgChange: true,
  });

  const { data: { variants } = [] } = useGetVariantsQuery(
    {
      categoryId: selectedCategory?.id,
      subcategoryId: selectedSubcategory?.id,
    },
    {
      skip: !selectedCategory?.id || !selectedSubcategory?.id,
      refetchOnMountOrArgChange: true,
    },
  );

  // Initial search query
  const { data: items = [], refetch: refetchItems } = useGetItemsQuery(
    {
      code: selectedFilterType?.id === 1 && searchField,
      variantId: selectedVariant?.id,
      searchName: selectedFilterType?.id === 2 && searchField,
    },
    {
      skip: skipFlag,
      refetchOnMountOrArgChange: true,
    },
  );

  // Infinite scroll pagination query
  const { data: moreItems = [], isFetching: isMoreItemsFetching } = useGetMoreItemsQuery(
    {
      code: selectedFilterType?.id === 1 && searchField,
      variantId: selectedVariant?.id,
      searchName: selectedFilterType?.id === 2 && searchField,
      skip: skipItems,
    },
    {
      // Prevent duplicate request when skipItems resets to 20
      skip: skipFlag || skipItems < 20,
      refetchOnMountOrArgChange: true,
    },
  );

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchField(e.target.value);
    setSkipFlag(true); // Prevent search until user submits
  };

  // Infinite scroll handler
  useEffect(() => {
    const onScroll = (e: any) => {
      const scrollHeight = e.target.documentElement.scrollHeight;
      const currentHeight = Math.ceil(e.target.documentElement.scrollTop + window.innerHeight);
      
      // Load more when near bottom and not already fetching
      if (currentHeight + 1 >= scrollHeight && !isMoreItemsFetching) {
        setSkipItems(prevState => prevState + 20);
      }
    };

    // Reset pagination if no more items available
    if (moreItems?.items?.length < 1 && skipItems > 20) {
      setSkipFlag(true);
      setSkipItems(20);
    }

    document.addEventListener('scroll', onScroll);

    return function () {
      document.removeEventListener('scroll', onScroll);
    };
  }, [skipItems, isMoreItemsFetching]);

  return (
    <div>
      <Select
        placeholder="Category"
        value={selectedCategory}
        options={categories}
        onChange={(selection: Option) => {
          setSelectedCategory(selection);
          setSkipFlag(true);
          // Reset dependent selections
          setSelectedSubcategory(null);
          setSelectedVariant(null);
        }}
      />
      <Select
        placeholder="Subcategory"
        value={selectedSubcategory}
        options={subcategories}
        onChange={(selection: Option) => {
          setSelectedSubcategory(selection);
          setSkipFlag(true);
          setSelectedVariant(null);
        }}
      />
      <Select
        placeholder="Variant"
        value={selectedVariant}
        options={variants}
        onChange={(selection: Option) => {
          setSelectedVariant(selection);
          setSkipFlag(true);
        }}
      />
      <input
        placeholder="Search items"
        value={searchField}
        onChange={onChange}
        onKeyDown={e => {
          if (e.code === 'Enter') {
            router.push('/catalog');
            setSkipFlag(false);
            !skipFlag && refetchItems();
            setSkipItems(0);
          }
        }}
      />
      <Select
        comp="filter"
        placeholder="by name"
        options={FilterList}
        value={selectedFilterType}
        onChange={(selection: Option) => {
          setSelectedFilterType(selection);
          setSkipFlag(true);
        }}
      />
      <button
        onClick={() => {
          router.push('/catalog');
          setSkipFlag(false);
          !skipFlag && refetchItems();
          setSkipItems(0);
        }}
        disabled={!(selectedVariant || searchField)}
      >
        Search
      </button>
    </div>
  );
};

export default FilterSearch;

