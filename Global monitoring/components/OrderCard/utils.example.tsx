import React from 'react';
import {
  invoiceCreatedCurrent,
  invoiceCreatedActive,
  invoiceCreatedInactive,
  invoiceCreatedCurrentDocDownLoadLink,
  shippedCurrent,
  shippedActive,
  finishedActive,
} from './utils';

/**
 * Example usage of order status utilities
 */
const OrderStatusExample: React.FC<{ status: string; invoiceLink?: string }> = ({
  status,
  invoiceLink,
}) => {
  return (
    <div>
      {/* Invoice Created Status */}
      {status === 'InvoiceCreated' || status === 'InvoicePaid' ? (
        invoiceLink ? (
          invoiceCreatedCurrentDocDownLoadLink(invoiceLink)
        ) : (
          invoiceCreatedCurrent
        )
      ) : status === 'InvoiceConfirmed' || status === 'Shipped' ? (
        invoiceCreatedActive
      ) : (
        invoiceCreatedInactive
      )}

      {/* Shipped Status */}
      {status === 'Shipped' ? shippedCurrent : status === 'Received' ? shippedActive : null}

      {/* Finished Status */}
      {status === 'Finished' && finishedActive}
    </div>
  );
};

export default OrderStatusExample;

