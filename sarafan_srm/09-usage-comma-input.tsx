// example usage of handleCommaInputChange for handling monetary values
// automatically normalizes input and updates nested state

import { useState } from 'react';
import { handleCommaInputChange } from './09-comma-input-handler';

interface FormData {
  pricing: {
    basePrice: string;
    discount: string;
  };
  fees: {
    serviceFee: string;
  };
}

export function PricingForm() {
  const [formData, setFormData] = useState<FormData>({
    pricing: {
      basePrice: '0',
      discount: '0',
    },
    fees: {
      serviceFee: '0',
    },
  });

  // handle input for base price
  const handleBasePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleCommaInputChange('pricing.basePrice', e.target.value, setFormData);
  };

  // handle input for discount
  const handleDiscountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleCommaInputChange('pricing.discount', e.target.value, setFormData);
  };

  // handle input for service fee
  const handleServiceFeeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleCommaInputChange('fees.serviceFee', e.target.value, setFormData);
  };

  return (
    <form style={{ padding: '20px', maxWidth: '500px' }}>
      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>
          Base price:
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            type="text"
            value={formData.pricing.basePrice}
            onChange={handleBasePriceChange}
            placeholder="0,00"
            style={{
              flex: 1,
              padding: '8px 12px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              fontSize: '14px',
            }}
          />
          <span>₽</span>
        </div>
      </div>

      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>
          Discount:
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            type="text"
            value={formData.pricing.discount}
            onChange={handleDiscountChange}
            placeholder="0,00"
            style={{
              flex: 1,
              padding: '8px 12px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              fontSize: '14px',
            }}
          />
          <span>₽</span>
        </div>
      </div>

      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>
          Service fee:
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            type="text"
            value={formData.fees.serviceFee}
            onChange={handleServiceFeeChange}
            placeholder="0,00"
            style={{
              flex: 1,
              padding: '8px 12px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              fontSize: '14px',
            }}
          />
          <span>₽</span>
        </div>
      </div>

      <div style={{ marginTop: '20px', padding: '12px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
        <pre style={{ margin: 0, fontSize: '12px', overflow: 'auto' }}>
          {JSON.stringify(formData, null, 2)}
        </pre>
      </div>
    </form>
  );
}
