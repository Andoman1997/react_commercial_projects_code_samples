/**
 * useStepper - Multi-Step Form Navigation
 * 
 * Demonstrates multi-step form navigation with:
 * - Sequential and non-sequential steps
 * - Step completion tracking
 * - Conditional step visibility
 */

import React, { useState } from 'react';
import useStepper from '../useStepper';

const steps = [
  { label: 'Personal Information' },
  { label: 'Company Details' },
  { label: 'Verification' },
  { label: 'Review' },
];

function MultiStepForm() {
  const {
    activeStep,
    handleBack,
    handleNextMultiStep,
    isLastStep,
    allStepsCompleted,
  } = useStepper(0, steps);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    companyName: '',
  });

  return (
    <div style={{ padding: '24px', maxWidth: '600px' }}>
      {/* Step indicator */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '32px' }}>
        {steps.map((step, index) => (
          <div
            key={index}
            style={{
              flex: 1,
              height: '4px',
              backgroundColor: index <= activeStep ? '#50528C' : '#EAEAEF',
              borderRadius: '2px',
            }}
          />
        ))}
      </div>

      {/* Step content */}
      <div style={{ minHeight: '300px', marginBottom: '24px' }}>
        {activeStep === 0 && (
          <div>
            <h2>Personal Information</h2>
            <input
              type='text'
              placeholder='Name'
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
        )}
        {activeStep === 1 && (
          <div>
            <h2>Company Details</h2>
            <input
              type='text'
              placeholder='Company Name'
              value={formData.companyName}
              onChange={e => setFormData({ ...formData, companyName: e.target.value })}
            />
          </div>
        )}
        {activeStep === 2 && <div>Verification step</div>}
        {activeStep === 3 && <div>Review step</div>}
      </div>

      {/* Navigation buttons */}
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
        <button onClick={handleBack} disabled={activeStep === 0}>
          Back
        </button>
        {!isLastStep ? (
          <button onClick={handleNextMultiStep}>Next</button>
        ) : (
          <button disabled={!allStepsCompleted()}>Submit</button>
        )}
      </div>
    </div>
  );
}

export default MultiStepForm;

