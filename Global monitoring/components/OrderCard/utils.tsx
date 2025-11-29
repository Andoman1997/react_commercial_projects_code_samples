import React from 'react';

/**
 * Order status state machine utilities.
 * Manages complex order lifecycle states with visual indicators:
 * - Current state (active, in progress)
 * - Active state (completed, available)
 * - Inactive state (pending, not yet reached)
 * 
 * Each status can optionally include document download links.
 */

// Status indicator components
export const StatusActive = (
  <>
    <div className="ellipse-active" />
    <p>Status Active</p>
  </>
);

export const StatusCurrent = (
  <>
    <div className="ellipse-current" />
    <p>Status Current</p>
  </>
);

export const StatusInactive = (
  <>
    <div className="ellipse-inactive" />
    <span>Status Inactive</span>
  </>
);

// Invoice created status
export const invoiceCreatedCurrent = (
  <>
    <div className="ellipse-current" />
    <p>Invoice Created</p>
  </>
);

export const invoiceCreatedActive = (
  <>
    <div className="ellipse-active" />
    <p>Invoice Created</p>
  </>
);

export const invoiceCreatedInactive = (
  <>
    <div className="ellipse-inactive" />
    <span>Invoice Created</span>
  </>
);

// Helper to conditionally add download link
export const invoiceCreatedCurrentDocDownLoadLink = (link: string) => {
  return link ? (
    <a href={link}>
      {invoiceCreatedCurrent} <span>Download</span>
    </a>
  ) : (
    invoiceCreatedCurrent
  );
};

export const invoiceCreatedActiveDocDownLoadLink = (link: string) => {
  return link ? (
    <a href={link}>
      {invoiceCreatedActive} <span>Download</span>
    </a>
  ) : (
    invoiceCreatedActive
  );
};

// Invoice paid status
export const invoicePaidCurrent = (
  <>
    <div className="ellipse-current" />
    <p>Payment Made</p>
  </>
);

export const invoicePaidActive = (
  <>
    <div className="ellipse-active" />
    <p>Payment Made</p>
  </>
);

export const invoicePaidInactive = (
  <>
    <div className="ellipse-inactive" />
    <span>Payment Made</span>
  </>
);

export const invoicePaidCurrentDocDownLoadLink = (link: string) => {
  return link ? (
    <a href={link}>
      {invoicePaidCurrent} <span>Download</span>
    </a>
  ) : (
    invoicePaidCurrent
  );
};

export const invoicePaidActiveDocDownLoadLink = (link: string) => {
  return link ? (
    <a href={link}>
      {invoicePaidActive} <span>Download</span>
    </a>
  ) : (
    invoicePaidActive
  );
};

// Shipped status
export const shippedCurrent = (
  <>
    <div className="ellipse-current" />
    <p>Order Shipped</p>
  </>
);

export const shippedActive = (
  <>
    <div className="ellipse-active" />
    <p>Order Shipped</p>
  </>
);

export const shippedInactive = (
  <>
    <div className="ellipse-inactive" />
    <span>Order Shipped</span>
  </>
);

// Received status
export const receivedCurrent = (
  <>
    <div className="ellipse-current" />
    <p>Order Received</p>
  </>
);

export const receivedActive = (
  <>
    <div className="ellipse-active" />
    <p>Order Received</p>
  </>
);

export const receivedInactive = (
  <>
    <div className="ellipse-inactive" />
    <span>Order Received</span>
  </>
);

export const receivedCurrentDocDownLoadLink = (link: string) => {
  return link ? (
    <a href={link}>
      {receivedCurrent} <span>Download</span>
    </a>
  ) : (
    receivedCurrent
  );
};

export const receivedActiveDocDownLoadLink = (link: string) => {
  return link ? (
    <a href={link}>
      {receivedActive} <span>Download</span>
    </a>
  ) : (
    receivedActive
  );
};

// Finished status
export const finishedActive = (
  <>
    <div className="ellipse-active" />
    <p>Completed</p>
  </>
);

export const finishedInactive = (
  <>
    <div className="ellipse-inactive" />
    <span>Completed</span>
  </>
);

