// example usage of ExcelUploadBtn in modal window
// user uploads file, it's parsed and table is shown

import { ExcelUploadBtn } from './03-excel-upload-parser';
import { useState } from 'react';
import { Modal } from './components/Modal';
import { CustomCard } from './components/CustomCard';

export const ItemAddModal = ({ isModalOpen, closeModal }: any) => {
  const [items, setItems] = useState<any[]>([]);
  const [showTable, setShowTable] = useState(false);

  // when file uploaded and parsed - get array of users
  const handleDataParsed = (data: any[]) => {
    // transform to needed format for items
    const formattedItems = data.map((user) => ({
      item_code: user.user_phone, // example mapping
      user_name: `${user.user_surname} ${user.user_name}`,
      // ... other fields
    }));
    
    setItems(formattedItems);
    setShowTable(true);
  };

  return (
    <Modal isOpen={isModalOpen} onClose={closeModal} title="Add Items">
      <CustomCard>
        {!showTable ? (
          <>
            <p>Download template and fill it with data</p>
            <ExcelUploadBtn
              onDataParsed={handleDataParsed}
            />
          </>
        ) : (
          <div>
            <p>Loaded items: {items.length}</p>
            {/* data table */}
          </div>
        )}
      </CustomCard>
    </Modal>
  );
};
