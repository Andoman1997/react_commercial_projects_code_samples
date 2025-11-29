// example usage of useTabs in component with tabs
// tabs are synchronized with URL parameters

import { Tabs } from './components/Tabs';

const buttonTypes = [
  { type: 'Basic Information' },
  { type: 'Details' },
  { type: 'Bank Details' },
];

const contentTypes = [
  <div key="info">Basic information form</div>,
  <div key="details">Details form</div>,
  <div key="bank">Bank details form</div>,
];

export function DetailForm() {
  return (
    <Tabs
      buttonTypes={buttonTypes}
      contentTypes={contentTypes}
    />
  );
}
