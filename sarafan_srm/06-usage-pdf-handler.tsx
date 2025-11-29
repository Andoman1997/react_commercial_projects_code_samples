// example usage of PDF handling in items list
// each browser has its own opening logic

import { previewDocumentWithNewAPI } from './06-pdf-browser-handler';
import { CustomButton } from './components/CustomButton';

// example type - in real project this would be imported
interface ItemResponseSchema {
  item_id: string;
  item_name: string;
  item_value: string;
  transaction_id: string;
}

export function ItemCard({ item }: { item: ItemResponseSchema }) {
  // function from 06-pdf-browser-handler.ts
  const handleDownload = async () => {
    await previewDocumentWithNewAPI(item);
  };

  return (
    <div style={{ padding: '16px', border: '1px solid #e0e0e0', borderRadius: '6px', marginBottom: '12px' }}>
      <h3 style={{ margin: '0 0 8px 0' }}>{item.item_name}</h3>
      <p style={{ margin: '0 0 12px 0', color: '#666' }}>Value: {item.item_value}</p>
      <CustomButton
        text="Download document"
        variant="outlined"
        onClick={handleDownload}
        startIcon="file-download"
      />
    </div>
  );
}

// previewDocumentWithNewAPI function is defined in 06-pdf-browser-handler.ts
// it automatically detects browser and uses appropriate way to open PDF
