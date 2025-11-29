// example usage of processValidationErrors in organization edit form
// backend errors are mapped to form fields and tab with error is switched

import { processValidationErrors } from './07-validation-error-processor';
import { useState } from 'react';
import { useTabs } from './08-tabs-hook';

// example hook for updating data
function useUpdateOrganizationData(options: any) {
  return {
    mutate: (data: any) => {},
    isLoading: false,
  };
}

// these constants should be imported or defined
const fieldToTabMap: Record<string, string> = {
  taxId: 'Details',
  legalName: 'Details',
  // ... other fields
};

const buttonTypes = [
  { type: 'Basic Information' },
  { type: 'Details' },
];

export function OrganizationDetailForm() {
  const [apiErrors, setApiErrors] = useState<Record<string, string>>({});
  const { buttons, navigateWithType, currentType } = useTabs(buttonTypes);

  // on validation error process and show on correct tab
  const updateOrganizationMutation = useUpdateOrganizationData({
    onError: (error: any) => {
      // process errors - backend fields mapped to form fields
      const newErrors = processValidationErrors(error, apiErrors, 'organization_');
      setApiErrors(newErrors);
      
      // switch to tab with first error
      switchToTabWithError(newErrors);
    },
  });

  // determine which tab has error and switch
  const switchToTabWithError = (errors: Record<string, string>) => {
    if (Object.keys(errors).length === 0) return;

    // check if there are errors on current tab
    const currentTabErrors = Object.keys(errors).filter((fieldName) => {
      const tabType = fieldToTabMap[fieldName];
      return tabType === currentType;
    });

    if (currentTabErrors.length > 0) {
      return; // errors already on current tab
    }

    // find first error on another tab
    for (const fieldName of Object.keys(errors)) {
      const tabType = fieldToTabMap[fieldName];
      if (tabType && tabType !== currentType) {
        const targetTabExists = buttons.some((btn) => btn.type === tabType);
        if (targetTabExists) {
          navigateWithType(tabType);
          return;
        }
      }
    }
  };

  return (
    <form style={{ padding: '20px', maxWidth: '600px' }}>
      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>
          Tax ID:
        </label>
        <input
          name="taxId"
          style={{
            width: '100%',
            padding: '8px 12px',
            border: apiErrors.taxId ? '1px solid #d32f2f' : '1px solid #ccc',
            borderRadius: '4px',
            fontSize: '14px',
          }}
        />
        {apiErrors.taxId && (
          <span style={{ color: '#d32f2f', fontSize: '12px', marginTop: '4px', display: 'block' }}>
            {apiErrors.taxId}
          </span>
        )}
      </div>
      {/* other fields */}
    </form>
  );
}
