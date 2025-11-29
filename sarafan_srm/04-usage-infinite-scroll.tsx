// example usage of useInfiniteScroll in items list
// automatically loads next page when scrolled to end

// example hook for getting data - in real project this would be separate file
function useGetItemsListData(params: any) {
  // real logic with useInfiniteQuery would be here
  return {
    data: [],
    isLoading: false,
    hasNextPage: false,
    lastElementRef: () => {},
    isFetching: false,
  };
}

export function ItemsList({ transaction_id, partner_id }: any) {
  const {
    data: items = [],
    isLoading,
    hasNextPage,
    lastElementRef,
    isFetching,
  } = useGetItemsListData({
    transaction: transaction_id,
    partnerId: partner_id || null,
    enabled: !!transaction_id,
  });

  return (
    <div style={{ padding: '20px' }}>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {items.map((item: any, idx: number) => {
          const isLast = idx === items.length - 1;
          
          return (
            <li
              key={item.item_id}
              // attach ref to last element for infinite scroll
              ref={isLast && hasNextPage ? lastElementRef : undefined}
              style={{
                padding: '12px',
                borderBottom: '1px solid #e0e0e0',
                marginBottom: '8px',
              }}
            >
              <div style={{ fontWeight: 500, marginBottom: '4px' }}>{item.item_name}</div>
              <div style={{ color: '#666', fontSize: '14px' }}>{item.item_value}</div>
            </li>
          );
        })}
      </ul>
      
      {/* show loader while next page is loading */}
      {isFetching && items.length > 0 && (
        <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
          Loading...
        </div>
      )}
    </div>
  );
}
